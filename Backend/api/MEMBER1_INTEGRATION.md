# Member 1 Integration Guide — OpenCV Waste Estimation & Anti-Fake Check

## Files Touched
- `Backend/api/waste_cv.py` — Core OpenCV + NumPy module (`estimate_waste`, `detect_generated_photo`).
- `Backend/api/utils.py` — `analyze_waste_image()` wrapper returning both legacy (`weight`, `moisture`, `payout`, `confidence`) and extended (`type`, `tonnes`, `volume_m3`, `waste_detected`, `fraud_flagged`, `authenticity`, `bbox`, `frame_size`, `annotated_image`) fields.
- `Backend/api/views.py` — `POST /api/estimate-waste` supporting both multipart `image` uploads and JSON `image_b64` live camera frames.
- `Backend/api/test_waste_cv.py` — Self-contained unit tests.
- `Frontend/src/services/api.js` & `Frontend/src/components/farmer/WasteUploadCard.jsx` — Live camera scanner, upload anti-fake alert, distance & manual weight sliders.

## Quick Python Function Contract
```python
from api.waste_cv import estimate_waste

result = estimate_waste(
    image,                    # file path, raw bytes, or BGR np.ndarray
    manual_tonnes=None,       # optional manual slider override
    source_mode="live_camera",# "live_camera" or "upload"
    camera_distance_m=2.5,    # distance from camera to pile (1.0 - 8.0 m)
)
# Returns: {type, tonnes, moisture, payout, waste_detected, fraud_flagged, ...}
```

## Run Member 1 Tests
```bash
python -m unittest Backend/api/test_waste_cv.py -v
```
