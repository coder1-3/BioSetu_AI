# Member 1 Integration Guide — OpenCV, Anti-Fake ELA & Scientific Video 3D Measurement

## Modules & Endpoints
- `Backend/api/waste_cv.py` — OpenCV segmentation (with GrabCut dirt separation), reference-object calibration, Error Level Analysis (ELA) + heatmap, and multi-frame `reconstruct_3d_volume`.
- `Backend/api/measurement/` — Modular SI-unit scientific video pipeline (`calibration.py`, `video_processor.py`, `reconstruction.py`, `physics.py`, `pipeline.py`).
- **Django Endpoints (`Backend/api/urls.py` -> `Backend/api/views.py`)**:
  - `POST /api/estimate-waste` — Multipart image or JSON `image_b64` (`source_mode="live_camera"|"upload"`, `camera_distance_m`, `manual_tonnes`).
  - `POST /api/detect-ai` — Returns `{ label, is_fake, uncertain, confidence, reasons, ela_heatmap }`.
  - `POST /api/reconstruct-3d` — Multi-frame visual hull 3D mesh volume & mass.
  - `POST /api/measure-video` — Full `.mp4`/`.webm` scientific measurement report with blur/duplicate filtering, watertight mesh divergence volume, condition/custom density, and uncertainty propagation ($\sigma_m / m$).
- **Frontend API (`Frontend/src/services/api.js`)**: `estimateWaste`, `detectAiPhoto`, `reconstruct3D`, `measureVideo`.

## Run Scientific Validation Tests
```bash
python -m unittest discover -s Backend/api -p "test_scientific_validation.py" -v
```
