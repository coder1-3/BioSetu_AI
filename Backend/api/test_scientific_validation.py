"""Section 7 Scientific Validation Suite inside BioSetu_AI Backend/api."""

import math
import sys
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from api.measurement.physics import compute_mass_and_uncertainty
from api.measurement.pipeline import measure_video
from api.measurement.reconstruction import reconstruct_metric_volume


def _make_cow_dung_sample() -> np.ndarray:
    rng = np.random.default_rng(11)
    h, w = 520, 760
    img = np.full((h, w, 3), (205, 212, 215), dtype=np.uint8)
    img = np.clip(img.astype(np.float32) + rng.normal(0, 8, (h, w, 3)), 0, 255).astype(np.uint8)
    cx, cy, rx, ry = w // 2, int(h * 0.56), 225, 155
    angles = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    pts = [
        [int(cx + rx * (1 + 0.1 * np.sin(3 * a)) * np.cos(a)), int(cy + ry * (1 + 0.1 * np.sin(3 * a)) * np.sin(a))]
        for a in angles
    ]
    mask = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(mask, [np.array(pts, dtype=np.int32)], 255)
    pile = np.clip(np.array((65, 108, 148), dtype=np.float32) + rng.normal(0, 22, (h, w, 3)), 0, 255).astype(np.uint8)
    img[mask > 0] = pile[mask > 0]
    return cv2.GaussianBlur(img, (3, 3), 0)


def _render_solid_views(
    shape_fn,
    m_per_px: float = 0.005,
    n_views: int = 12,
    sweep_deg: float = 180.0,
    img_size: tuple[int, int] = (400, 400),
) -> tuple[list[np.ndarray], list[tuple[int, int, int, int]]]:
    h, w = img_size
    cx, y_base = w // 2, int(h * 0.82)
    masks: list[np.ndarray] = []
    bboxes: list[tuple[int, int, int, int]] = []
    pts = shape_fn()
    angles = np.linspace(-sweep_deg / 2.0, sweep_deg / 2.0, n_views)

    for theta_deg in angles:
        theta = np.radians(theta_deg)
        u_m = pts[:, 0] * np.cos(theta) + pts[:, 1] * np.sin(theta)
        v_m = pts[:, 2]
        u_px = np.clip(np.round(cx + u_m / m_per_px).astype(np.int32), 0, w - 1)
        v_px = np.clip(np.round(y_base - v_m / m_per_px).astype(np.int32), 0, h - 1)
        mask = np.zeros((h, w), dtype=np.uint8)
        mask[v_px, u_px] = 255
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
        ys, xs = np.where(mask > 0)
        x0, x1 = int(xs.min()), int(xs.max())
        y0, y1 = int(ys.min()), int(ys.max())
        masks.append(mask)
        bboxes.append((x0, y0, x1 - x0 + 1, y1 - y0 + 1))

    return masks, bboxes


class TestScientificValidation(unittest.TestCase):
    def test_rectangular_prism_volume(self) -> None:
        l_m, w_m, h_m = 0.80, 0.60, 0.50
        v_ref = l_m * w_m * h_m
        X, Y, Z = np.meshgrid(np.linspace(-l_m / 2, l_m / 2, 45), np.linspace(-w_m / 2, w_m / 2, 45), np.linspace(0.0, h_m, 40), indexing="ij")
        pts = np.stack([X.ravel(), Y.ravel(), Z.ravel()], axis=1)
        masks, bboxes = _render_solid_views(lambda: pts)
        res = reconstruct_metric_volume(masks, bboxes, meters_per_pixel=0.005, sweep_angle_deg=180.0, include_preview=False)
        self.assertTrue(res.is_watertight)
        self.assertLess(abs(res.mesh_volume_m3 - v_ref) / v_ref * 100.0, 12.0)

    def test_cylinder_volume(self) -> None:
        r_m, h_m = 0.35, 0.60
        v_ref = math.pi * (r_m ** 2) * h_m
        X, Y, Z = np.meshgrid(np.linspace(-r_m, r_m, 50), np.linspace(-r_m, r_m, 50), np.linspace(0.0, h_m, 45), indexing="ij")
        inside = (X ** 2 + Y ** 2) <= (r_m ** 2)
        pts = np.stack([X[inside], Y[inside], Z[inside]], axis=1)
        masks, bboxes = _render_solid_views(lambda: pts)
        res = reconstruct_metric_volume(masks, bboxes, meters_per_pixel=0.005, sweep_angle_deg=180.0, include_preview=False)
        self.assertLess(abs(res.mesh_volume_m3 - v_ref) / v_ref * 100.0, 12.0)

    def test_cone_volume(self) -> None:
        r_m, h_m = 0.45, 0.70
        v_ref = (1.0 / 3.0) * math.pi * (r_m ** 2) * h_m
        X, Y, Z = np.meshgrid(np.linspace(-r_m, r_m, 50), np.linspace(-r_m, r_m, 50), np.linspace(0.0, h_m, 50), indexing="ij")
        inside = (X ** 2 + Y ** 2) <= ((r_m * (1.0 - Z / h_m)) ** 2)
        pts = np.stack([X[inside], Y[inside], Z[inside]], axis=1)
        masks, bboxes = _render_solid_views(lambda: pts)
        res = reconstruct_metric_volume(masks, bboxes, meters_per_pixel=0.005, sweep_angle_deg=180.0, include_preview=False)
        self.assertLess(abs(res.mesh_volume_m3 - v_ref) / v_ref * 100.0, 15.0)

    def test_sphere_volume(self) -> None:
        r_m = 0.38
        v_ref = (4.0 / 3.0) * math.pi * (r_m ** 3)
        X, Y, Z = np.meshgrid(np.linspace(-r_m, r_m, 50), np.linspace(-r_m, r_m, 50), np.linspace(0.0, 2 * r_m, 50), indexing="ij")
        inside = (X ** 2 + Y ** 2 + (Z - r_m) ** 2) <= (r_m ** 2)
        pts = np.stack([X[inside], Y[inside], Z[inside]], axis=1)
        masks, bboxes = _render_solid_views(lambda: pts)
        res = reconstruct_metric_volume(masks, bboxes, meters_per_pixel=0.005, sweep_angle_deg=180.0, include_preview=False)
        self.assertLess(abs(res.mesh_volume_m3 - v_ref) / v_ref * 100.0, 15.0)

    def test_uncertainty_and_uncalibrated_guards(self) -> None:
        est = compute_mass_and_uncertainty(1.0, 0.10, density_condition="custom", custom_density_kg_m3=800.0, custom_sigma_density_kg_m3=80.0)
        self.assertAlmostEqual(est.sigma_mass_kg, 800.0 * math.sqrt(0.02), places=1)
        unavail = compute_mass_and_uncertainty(0.5, 0.10, density_condition="unavailable")
        self.assertFalse(unavail.available)
        sample = _make_cow_dung_sample()
        self.assertFalse(measure_video([sample, sample], camera_distance_m=None)["measurement_possible"])

    def test_video_file_blur_and_duplicate_filtering(self) -> None:
        sample = _make_cow_dung_sample()
        cv2.rectangle(sample, (25, 340), (115, 405), (245, 245, 245), -1)
        blurred = cv2.GaussianBlur(sample, (25, 25), 0)
        with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
            vid_path = Path(tmp.name)
        try:
            h, w = sample.shape[:2]
            writer = cv2.VideoWriter(str(vid_path), cv2.VideoWriter_fourcc(*"mp4v"), 10.0, (w, h))
            writer.write(sample)
            writer.write(sample)
            writer.write(blurred)
            for dx in (25, 50):
                writer.write(np.roll(sample, dx, axis=1))
            writer.release()
            report = measure_video(vid_path, reference_width_m=0.297, density_condition="fresh_wet")
            self.assertTrue(report["measurement_possible"])
            self.assertGreaterEqual(report["frame_stats"]["rejected_duplicate"], 1)
            self.assertGreaterEqual(report["frame_stats"]["rejected_blur"], 1)
        finally:
            vid_path.unlink(missing_ok=True)


if __name__ == "__main__":
    unittest.main()
