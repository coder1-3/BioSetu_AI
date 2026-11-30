"""Video input validation, frame quality assessment, duplicate rejection, and tracking."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import cv2
import numpy as np

try:
    from ..waste_cv import _resize_for_processing, _segment_waste_pile
except ImportError:
    from api.waste_cv import _resize_for_processing, _segment_waste_pile


@dataclass
class ProcessedFrame:
    """Single validated, deduplicated, segmented video frame."""

    frame_index: int
    bgr: np.ndarray
    mask: np.ndarray
    contour: np.ndarray
    centroid_px: tuple[float, float]
    bbox: tuple[int, int, int, int]
    sharpness_lap_var: float
    parallax_shift_px: float


@dataclass
class VideoProcessingResult:
    """Summary of video frame extraction, quality filtering, and tracking."""

    video_info: dict[str, Any]
    usable_frames: list[ProcessedFrame]
    rejected_blur_count: int
    rejected_duplicate_count: int
    rejected_no_dung_count: int
    rejected_outlier_count: int
    has_camera_motion: bool
    mean_parallax_px: float
    warnings: list[str]


def _compute_sharpness(gray: np.ndarray) -> float:
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def _estimate_parallax(prev_gray: np.ndarray, curr_gray: np.ndarray) -> float:
    """Estimate median horizontal/2D camera motion between consecutive frames in pixels."""
    prev_small = cv2.resize(prev_gray, (160, 120))
    curr_small = cv2.resize(curr_gray, (160, 120))
    shift, _ = cv2.phaseCorrelate(np.float32(prev_small), np.float32(curr_small))
    scale_x = prev_gray.shape[1] / 160.0
    scale_y = prev_gray.shape[0] / 120.0
    return float(np.hypot(shift[0] * scale_x, shift[1] * scale_y))


def extract_usable_frames(
    video_source: str | Path | list[np.ndarray],
    max_frames: int = 24,
    blur_threshold: float = 12.0,
    duplicate_mad_threshold: float = 2.5,
) -> VideoProcessingResult:
    """Extract, deduplicate, quality-filter, segment, and track cow dung across video frames.

    Prevents duplicate frames, rejects motion-blurred frames, tracks object centroid
    consistency, and checks whether multi-view camera parallax exists.
    """
    raw_frames: list[tuple[int, np.ndarray]] = []
    video_info: dict[str, Any] = {}

    if isinstance(video_source, list):
        for idx, f in enumerate(video_source):
            raw_frames.append((idx, _resize_for_processing(f)))
        video_info = {
            "source_type": "frame_sequence",
            "total_frames": len(video_source),
            "fps": None,
            "duration_s": None,
            "resolution": f"{raw_frames[0][1].shape[1]}x{raw_frames[0][1].shape[0]}" if raw_frames else "0x0",
        }
    else:
        cap = cv2.VideoCapture(str(video_source))
        if not cap.isOpened():
            raise FileNotFoundError(f"Unable to open video file: {video_source}")

        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        duration_s = round(total_frames / fps, 2) if fps > 0 and total_frames > 0 else None

        step = max(1, total_frames // max_frames) if total_frames > max_frames else 1
        idx = 0
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if idx % step == 0:
                raw_frames.append((idx, _resize_for_processing(frame)))
            idx += 1
            if len(raw_frames) >= max_frames * 2:
                break
        cap.release()

        video_info = {
            "source_type": "video_file",
            "total_frames": total_frames if total_frames > 0 else idx,
            "fps": round(fps, 2) if fps > 0 else None,
            "duration_s": duration_s,
            "resolution": f"{width}x{height}",
        }

    usable: list[ProcessedFrame] = []
    rejected_blur = 0
    rejected_dup = 0
    rejected_no_dung = 0
    rejected_outlier = 0
    warnings: list[str] = []

    prev_kept_gray: np.ndarray | None = None
    parallax_values: list[float] = []

    for frame_idx, bgr in raw_frames:
        gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)

        # 1. Motion blur rejection
        sharpness = _compute_sharpness(gray)
        if sharpness < blur_threshold:
            rejected_blur += 1
            continue

        # 2. Duplicate-frame prevention
        if prev_kept_gray is not None:
            mad = float(np.mean(cv2.absdiff(gray, prev_kept_gray)))
            if mad < duplicate_mad_threshold:
                rejected_dup += 1
                continue
            parallax = _estimate_parallax(prev_kept_gray, gray)
            parallax_values.append(parallax)
        else:
            parallax = 0.0

        # 3. Cow dung detection & segmentation
        contour, mask = _segment_waste_pile(bgr)
        if contour is None or mask is None:
            rejected_no_dung += 1
            continue

        x, y, bw, bh = cv2.boundingRect(contour)
        m = cv2.moments(contour)
        cx = (m["m10"] / m["m00"]) if m["m00"] > 0 else (x + bw / 2.0)
        cy = (m["m01"] / m["m00"]) if m["m00"] > 0 else (y + bh / 2.0)

        usable.append(
            ProcessedFrame(
                frame_index=frame_idx,
                bgr=bgr,
                mask=mask,
                contour=contour,
                centroid_px=(float(cx), float(cy)),
                bbox=(int(x), int(y), int(bw), int(bh)),
                sharpness_lap_var=round(sharpness, 2),
                parallax_shift_px=round(parallax, 2),
            )
        )
        prev_kept_gray = gray
        if len(usable) >= max_frames:
            break

    # 4. Object tracking outlier removal (reject sudden bounding-box area jumps > 2.2x median)
    if len(usable) >= 3:
        areas = np.array([cv2.contourArea(f.contour) for f in usable], dtype=np.float64)
        med_area = float(np.median(areas))
        filtered: list[ProcessedFrame] = []
        for f, a in zip(usable, areas):
            if 0.40 * med_area <= a <= 2.25 * med_area:
                filtered.append(f)
            else:
                rejected_outlier += 1
        usable = filtered

    mean_parallax = float(np.mean(parallax_values)) if parallax_values else 0.0
    has_camera_motion = len(usable) >= 2 and mean_parallax >= 3.0

    if len(usable) < 2:
        warnings.append("Fewer than 2 usable frames with cow dung detected; multi-view 3D reconstruction is degraded.")
    elif not has_camera_motion:
        warnings.append(
            "Minimal camera movement detected between frames (static viewpoint). Move the camera around the pile for true 3D depth."
        )

    return VideoProcessingResult(
        video_info=video_info,
        usable_frames=usable,
        rejected_blur_count=rejected_blur,
        rejected_duplicate_count=rejected_dup,
        rejected_no_dung_count=rejected_no_dung,
        rejected_outlier_count=rejected_outlier,
        has_camera_motion=has_camera_motion,
        mean_parallax_px=round(mean_parallax, 2),
        warnings=warnings,
    )
