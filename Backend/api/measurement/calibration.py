"""Camera calibration, distortion handling, and metric scale recovery (SI units: metres)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import cv2
import numpy as np


@dataclass(frozen=True)
class CameraIntrinsics:
    """Pinhole camera intrinsic parameters and radial/tangential distortion."""

    fx_px: float
    fy_px: float
    cx_px: float
    cy_px: float
    hfov_deg: float = 65.0
    dist_coeffs: tuple[float, ...] = (0.0, 0.0, 0.0, 0.0, 0.0)

    @classmethod
    def from_image_size(cls, width_px: int, height_px: int, hfov_deg: float = 65.0) -> "CameraIntrinsics":
        fx = (width_px / 2.0) / float(np.tan(np.radians(hfov_deg / 2.0)))
        return cls(
            fx_px=fx,
            fy_px=fx,
            cx_px=width_px / 2.0,
            cy_px=height_px / 2.0,
            hfov_deg=hfov_deg,
        )

    def undistort(self, img: np.ndarray) -> np.ndarray:
        if not any(abs(c) > 1e-9 for c in self.dist_coeffs):
            return img
        k = np.array(
            [[self.fx_px, 0.0, self.cx_px], [0.0, self.fy_px, self.cy_px], [0.0, 0.0, 1.0]],
            dtype=np.float64,
        )
        d = np.array(self.dist_coeffs, dtype=np.float64)
        return cv2.undistort(img, k, d)


@dataclass(frozen=True)
class CalibrationResult:
    """Metric scale recovery result for a frame or video sequence."""

    calibrated: bool
    status: str  # "REFERENCE_OBJECT" | "DISTANCE_CALIBRATED" | "UNCALIBRATED"
    meters_per_pixel: float | None
    relative_scale_uncertainty: float  # fractional sigma_scale / scale
    reference_bbox: dict[str, int] | None
    notes: list[str]


def detect_reference_object(
    bgr_img: np.ndarray,
    exclude_mask: np.ndarray | None = None,
    reference_width_m: float = 0.297,
) -> tuple[float | None, dict[str, int] | None]:
    """Detect a known-size white rectangular calibration card (default A4 = 0.297 m).

    Returns (meters_per_pixel, bbox) if a crisp rectangular reference marker is found.
    """
    if reference_width_m <= 0:
        return None, None

    h, w = bgr_img.shape[:2]
    img_area = float(h * w)
    hsv = cv2.cvtColor(cv2.GaussianBlur(bgr_img, (5, 5), 0), cv2.COLOR_BGR2HSV)
    white_mask = cv2.inRange(hsv, np.array([0, 0, 228]), np.array([180, 25, 255]))
    if exclude_mask is not None:
        white_mask[exclude_mask > 0] = 0

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
    white_mask = cv2.morphologyEx(white_mask, cv2.MORPH_CLOSE, kernel)
    contours, _ = cv2.findContours(white_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    for c in sorted(contours, key=cv2.contourArea, reverse=True):
        area = float(cv2.contourArea(c))
        if area < 0.004 * img_area or area > 0.08 * img_area:
            continue
        x, y, bw, bh = cv2.boundingRect(c)
        rect_fill = area / max(float(bw * bh), 1.0)
        aspect = max(bw, bh) / max(min(bw, bh), 1.0)
        if rect_fill >= 0.78 and 1.0 <= aspect <= 2.3:
            m_per_px = reference_width_m / float(max(bw, bh))
            return m_per_px, {"x": int(x), "y": int(y), "w": int(bw), "h": int(bh)}

    return None, None


def resolve_metric_scale(
    frames_bgr: list[np.ndarray],
    masks: list[np.ndarray],
    reference_width_m: float = 0.297,
    camera_distance_m: float | None = None,
    intrinsics: CameraIntrinsics | None = None,
) -> CalibrationResult:
    """Establish metric scale (m/px) from a reference object or explicit camera distance.

    Never invents metric scale from pixels alone: if neither a reference marker is
    detected nor an explicit `camera_distance_m` is supplied, returns `calibrated=False`.
    """
    ref_scales: list[float] = []
    first_bbox: dict[str, int] | None = None

    for img, mask in zip(frames_bgr, masks):
        m_px, bbox = detect_reference_object(img, exclude_mask=mask, reference_width_m=reference_width_m)
        if m_px is not None:
            ref_scales.append(m_px)
            if first_bbox is None:
                first_bbox = bbox

    if ref_scales:
        median_scale = float(np.median(ref_scales))
        spread = float(np.std(ref_scales) / median_scale) if len(ref_scales) > 1 else 0.04
        return CalibrationResult(
            calibrated=True,
            status="REFERENCE_OBJECT",
            meters_per_pixel=median_scale,
            relative_scale_uncertainty=max(0.03, min(0.20, spread + 0.03)),
            reference_bbox=first_bbox,
            notes=[
                f"Metric scale recovered from reference object ({reference_width_m:.3f} m) across {len(ref_scales)} frame(s)."
            ],
        )

    if camera_distance_m is not None and camera_distance_m > 0:
        h, w = frames_bgr[0].shape[:2]
        cam = intrinsics or CameraIntrinsics.from_image_size(w, h)
        # m/px at camera_distance_m: ground_width / w = (camera_distance_m / fx_px)
        m_per_px = float(camera_distance_m) / cam.fx_px
        return CalibrationResult(
            calibrated=True,
            status="DISTANCE_CALIBRATED",
            meters_per_pixel=m_per_px,
            relative_scale_uncertainty=0.14,  # unverified manual distance has higher scale uncertainty
            reference_bbox=None,
            notes=[
                f"Scale derived from user-supplied camera distance ({camera_distance_m:.2f} m) and {cam.hfov_deg:.1f}° HFoV (±14% scale uncertainty)."
            ],
        )

    return CalibrationResult(
        calibrated=False,
        status="UNCALIBRATED",
        meters_per_pixel=None,
        relative_scale_uncertainty=1.0,
        reference_bbox=None,
        notes=[
            "No reference calibration object detected and no camera distance provided. Metric 3D volume cannot be computed from pixels alone."
        ],
    )
