"""Self-contained unit tests for Member 1 OpenCV waste estimation & anti-fake forensics."""

import io
import sys
import unittest
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

# Allow running directly with `python -m unittest Backend/api/test_waste_cv.py`
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from api.utils import analyze_waste_image
from api.waste_cv import estimate_waste


def _make_pile_bgr(base_bgr: tuple[int, int, int], noise_std: int = 18, seed: int = 11) -> np.ndarray:
    rng = np.random.default_rng(seed)
    h, w = 520, 760
    img = np.full((h, w, 3), (205, 212, 215), dtype=np.uint8)
    img = np.clip(img.astype(np.float32) + rng.normal(0, 8, (h, w, 3)), 0, 255).astype(np.uint8)
    cx, cy, rx, ry = w // 2, int(h * 0.56), 225, 155
    angles = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    pts = [
        [
            int(cx + rx * (1.0 + 0.1 * np.sin(3 * a)) * np.cos(a)),
            int(cy + ry * (1.0 + 0.1 * np.sin(3 * a)) * np.sin(a)),
        ]
        for a in angles
    ]
    mask = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(mask, [np.array(pts, dtype=np.int32)], 255)
    pile = np.clip(np.array(base_bgr, dtype=np.float32) + rng.normal(0, noise_std, (h, w, 3)), 0, 255).astype(np.uint8)
    img[mask > 0] = pile[mask > 0]
    return cv2.GaussianBlur(img, (3, 3), 0)


def _to_jpeg_bytes(bgr: np.ndarray, with_camera_exif: bool = False) -> bytes:
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    pil_img = Image.fromarray(rgb)
    buf = io.BytesIO()
    if with_camera_exif:
        exif = pil_img.getexif()
        exif[271] = "Samsung"
        exif[272] = "Galaxy M34"
        pil_img.save(buf, format="JPEG", exif=exif.tobytes(), quality=92)
    else:
        pil_img.save(buf, format="JPEG", quality=92)
    return buf.getvalue()


class TestMember1WasteCV(unittest.TestCase):
    def test_live_camera_cow_dung_and_payout(self) -> None:
        dung = _make_pile_bgr((65, 108, 148), noise_std=22, seed=11)
        res = estimate_waste(dung, source_mode="live_camera", camera_distance_m=3.5)
        self.assertTrue(res["waste_detected"])
        self.assertEqual(res["type"], "Cow Dung")
        self.assertFalse(res["fraud_flagged"])
        self.assertTrue(res["payout_locked"])
        self.assertEqual(res["payout"], int(round(res["tonnes"] * 1000)))

    def test_uploaded_synthetic_photo_caught_openly(self) -> None:
        dung = _make_pile_bgr((65, 108, 148), noise_std=18, seed=11)
        fake_bytes = _to_jpeg_bytes(dung, with_camera_exif=False)
        res = estimate_waste(fake_bytes, source_mode="upload")
        self.assertTrue(res["fraud_flagged"])
        self.assertEqual(res["payout"], 0)
        self.assertFalse(res["payout_locked"])

    def test_uploaded_real_camera_photo_passes(self) -> None:
        dung = _make_pile_bgr((65, 108, 148), noise_std=22, seed=19)
        real_bytes = _to_jpeg_bytes(dung, with_camera_exif=True)
        res = estimate_waste(real_bytes, source_mode="upload", camera_distance_m=3.5)
        self.assertFalse(res["fraud_flagged"])
        self.assertTrue(res["payout_locked"])
        self.assertGreater(res["payout"], 0)

    def test_non_waste_room_scene_rejected(self) -> None:
        room = np.full((480, 640, 3), (210, 215, 218), dtype=np.uint8)
        cv2.rectangle(room, (60, 40), (260, 440), (140, 165, 190), -1)
        res = estimate_waste(room, source_mode="live_camera")
        self.assertFalse(res["waste_detected"])
        self.assertEqual(res["payout"], 0)
        self.assertIsNone(res["bbox"])

    def test_django_utils_wrapper(self) -> None:
        dung = _make_pile_bgr((65, 108, 148), noise_std=18, seed=11)
        buf = io.BytesIO(_to_jpeg_bytes(dung, with_camera_exif=False))
        res = analyze_waste_image(buf, source_mode="live_camera", camera_distance_m=3.5)
        self.assertTrue(res["waste_detected"])
        self.assertGreater(res["weight"], 0)
        self.assertEqual(res["moisture"], "Good")


if __name__ == "__main__":
    unittest.main()
