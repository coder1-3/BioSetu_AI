"""Scientific Computer Vision-Based Cow Dung Volume & Mass Measurement Package (SI Units)."""

from .calibration import CalibrationResult, CameraIntrinsics, resolve_metric_scale
from .physics import DENSITY_PRESETS, MassEstimate, compute_mass_and_uncertainty
from .pipeline import measure_video
from .reconstruction import ReconstructionResult, reconstruct_metric_volume
from .video_processor import ProcessedFrame, VideoProcessingResult, extract_usable_frames

__all__ = [
    "CalibrationResult",
    "CameraIntrinsics",
    "DENSITY_PRESETS",
    "MassEstimate",
    "ProcessedFrame",
    "ReconstructionResult",
    "VideoProcessingResult",
    "compute_mass_and_uncertainty",
    "extract_usable_frames",
    "measure_video",
    "reconstruct_metric_volume",
    "resolve_metric_scale",
]
