"""End-to-end scientific video measurement pipeline and structured report generator."""

from __future__ import annotations

import base64
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from .calibration import CameraIntrinsics, resolve_metric_scale
from .physics import compute_mass_and_uncertainty
from .reconstruction import reconstruct_metric_volume
from .video_processor import extract_usable_frames


def _render_segmentation_preview(frame_bgr: np.ndarray, contour: np.ndarray, ref_bbox: dict[str, int] | None) -> str | None:
    vis = frame_bgr.copy()
    overlay = vis.copy()
    cv2.drawContours(overlay, [contour], -1, (60, 185, 65), thickness=cv2.FILLED)
    cv2.addWeighted(overlay, 0.25, vis, 0.75, 0, vis)
    cv2.drawContours(vis, [contour], -1, (60, 185, 65), 2)
    x, y, bw, bh = cv2.boundingRect(contour)
    cv2.rectangle(vis, (x, y), (x + bw, y + bh), (60, 185, 65), 2)
    cv2.putText(vis, "Cow Dung Boundary", (x, max(22, y - 8)), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (60, 220, 65), 2)

    if ref_bbox is not None:
        rx, ry, rw, rh = ref_bbox["x"], ref_bbox["y"], ref_bbox["w"], ref_bbox["h"]
        cv2.rectangle(vis, (rx, ry), (rx + rw, ry + rh), (255, 190, 40), 2)
        cv2.putText(vis, "Scale Reference", (rx, max(20, ry - 6)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 190, 40), 2)

    ok, buf = cv2.imencode(".jpg", vis, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if ok:
        return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")
    return None


def measure_video(
    video_source: str | Path | list[np.ndarray],
    reference_width_m: float = 0.297,
    camera_distance_m: float | None = None,
    hfov_deg: float = 65.0,
    density_condition: str = "semi_dry",
    custom_density_kg_m3: float | None = None,
    custom_sigma_density_kg_m3: float | None = None,
    sample_mass_kg: float | None = None,
    sample_volume_m3: float | None = None,
    sweep_angle_deg: float = 120.0,
    max_frames: int = 20,
) -> dict[str, Any]:
    """Process a video of cow dung and return a scientifically defensible measurement report."""
    vp = extract_usable_frames(video_source, max_frames=max_frames)
    warnings = list(vp.warnings)
    limitations: list[str] = [
        "Monocular 2D video cannot directly observe occluded undersides or internal voids/porosity.",
        "Estimates are not experimentally verified unless compared against an independently weighed sample.",
    ]

    if not vp.usable_frames:
        return {
            "measurement_possible": False,
            "reason": "No sharp, usable frames containing cow dung were found in the video.",
            "video_info": vp.video_info,
            "frame_stats": {
                "usable": 0,
                "rejected_blur": vp.rejected_blur_count,
                "rejected_duplicate": vp.rejected_duplicate_count,
                "rejected_no_dung": vp.rejected_no_dung_count,
                "rejected_outlier": vp.rejected_outlier_count,
            },
            "warnings": warnings,
            "limitations": limitations,
        }

    h0, w0 = vp.usable_frames[0].bgr.shape[:2]
    intrinsics = CameraIntrinsics.from_image_size(w0, h0, hfov_deg=hfov_deg)

    calib = resolve_metric_scale(
        [f.bgr for f in vp.usable_frames],
        [f.mask for f in vp.usable_frames],
        reference_width_m=reference_width_m,
        camera_distance_m=camera_distance_m,
        intrinsics=intrinsics,
    )

    if not calib.calibrated or calib.meters_per_pixel is None:
        return {
            "measurement_possible": False,
            "reason": "Metric scale could not be established. Place a calibration marker (e.g. A4 sheet) beside the pile or supply measured camera distance.",
            "video_info": vp.video_info,
            "frame_stats": {
                "usable": len(vp.usable_frames),
                "rejected_blur": vp.rejected_blur_count,
                "rejected_duplicate": vp.rejected_duplicate_count,
                "rejected_no_dung": vp.rejected_no_dung_count,
                "rejected_outlier": vp.rejected_outlier_count,
            },
            "calibration": {
                "calibrated": False,
                "status": calib.status,
                "notes": calib.notes,
            },
            "warnings": warnings + calib.notes,
            "limitations": limitations,
        }

    recon = reconstruct_metric_volume(
        masks=[f.mask for f in vp.usable_frames],
        bboxes=[f.bbox for f in vp.usable_frames],
        meters_per_pixel=calib.meters_per_pixel,
        sweep_angle_deg=sweep_angle_deg if vp.has_camera_motion else 0.0,
        relative_scale_uncertainty=calib.relative_scale_uncertainty,
        include_preview=True,
    )

    if not recon.is_watertight or recon.occupied_voxels == 0:
        return {
            "measurement_possible": False,
            "reason": "3D reconstruction failed to produce a closed, watertight solid.",
            "video_info": vp.video_info,
            "warnings": warnings,
            "limitations": limitations,
        }

    # Combine calibrated volume with condition/measured density and propagate uncertainty
    mass_est = compute_mass_and_uncertainty(
        volume_m3=recon.mesh_volume_m3,
        relative_volume_uncertainty=recon.relative_volume_uncertainty,
        density_condition=density_condition,
        custom_density_kg_m3=custom_density_kg_m3,
        custom_sigma_density_kg_m3=custom_sigma_density_kg_m3,
        sample_mass_kg=sample_mass_kg,
        sample_volume_m3=sample_volume_m3,
    )
    warnings.extend(mass_est.notes)

    # Confidence score reflects calibration quality, usable frame count, and camera motion
    conf = 85.0 if calib.status == "REFERENCE_OBJECT" else 65.0
    if not vp.has_camera_motion:
        conf -= 18.0
    if len(vp.usable_frames) < 4:
        conf -= 10.0
    conf = round(float(np.clip(conf, 25.0, 95.0)), 1)

    best_frame = max(vp.usable_frames, key=lambda f: f.sharpness_lap_var)
    seg_preview = _render_segmentation_preview(best_frame.bgr, best_frame.contour, calib.reference_bbox)

    return {
        "measurement_possible": True,
        "video_info": vp.video_info,
        "frame_stats": {
            "usable": len(vp.usable_frames),
            "rejected_blur": vp.rejected_blur_count,
            "rejected_duplicate": vp.rejected_duplicate_count,
            "rejected_no_dung": vp.rejected_no_dung_count,
            "rejected_outlier": vp.rejected_outlier_count,
            "has_camera_motion": vp.has_camera_motion,
            "mean_parallax_px": vp.mean_parallax_px,
        },
        "calibration": {
            "calibrated": calib.calibrated,
            "status": calib.status,
            "meters_per_pixel": round(calib.meters_per_pixel, 6),
            "relative_scale_uncertainty_pct": round(calib.relative_scale_uncertainty * 100.0, 1),
            "reference_bbox": calib.reference_bbox,
            "notes": calib.notes,
        },
        "dimensions_m": recon.dimensions_m,
        "volume": {
            "mesh_m3": recon.mesh_volume_m3,
            "voxel_m3": recon.voxel_volume_m3,
            "litres": recon.volume_litres,
            "sigma_m3": mass_est.sigma_volume_m3,
            "relative_uncertainty_pct": round(recon.relative_volume_uncertainty * 100.0, 1),
            "is_watertight": recon.is_watertight,
            "mesh_faces": recon.mesh_faces,
            "mesh_vertices": recon.mesh_vertices,
            "occupied_voxels": recon.occupied_voxels,
            "boundary_voxels": recon.boundary_voxels,
            "voxel_size_m": recon.voxel_size_m,
        },
        "density": {
            "condition": density_condition,
            "kg_m3": mass_est.density_kg_m3,
            "sigma_kg_m3": mass_est.sigma_density_kg_m3,
            "source": mass_est.density_source,
        },
        "mass": {
            "available": mass_est.available,
            "kg": mass_est.mass_kg,
            "sigma_kg": mass_est.sigma_mass_kg,
            "interval_kg": list(mass_est.mass_interval_kg) if mass_est.mass_interval_kg else None,
            "tonnes": mass_est.tonnes,
            "relative_uncertainty_pct": mass_est.relative_uncertainty_pct,
        },
        "provenance": {
            "measured": ["2D cow dung silhouettes per frame", "Frame sharpness & parallax", "Reference card pixels (if present)"],
            "calculated": ["3D closed-mesh volume (V = 1/6 sum v0.(v1 x v2))", "Voxel volume (partial boundary weighted)", "Mass (m = rho * V)", "Propagated uncertainty (sigma_m)"],
            "assumed": ["Camera HFoV (65° default)" if calib.status != "REFERENCE_OBJECT" else "Reference card width (m)", "Bulk density range (if condition preset used)"],
        },
        "reconstruction_confidence_pct": conf,
        "warnings": warnings,
        "limitations": limitations,
        "mesh_preview": recon.mesh_preview_b64,
        "segmentation_preview": seg_preview,
    }
