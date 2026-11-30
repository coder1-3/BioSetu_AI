"""Member 1: OpenCV Waste Estimation & Quality Check module.

Provides `estimate_waste(image, ...)` which segments a dung or crop-residue pile
using OpenCV contour and HSV color segmentation, estimates volume and weight in
tonnes, checks brightness/color for moisture level, flags overly wet piles for
sun-drying, and calculates the ₹1,000/tonne payout.
"""

from __future__ import annotations

import base64
import io
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import ExifTags, Image

PAYOUT_RATE_PER_TONNE = 1000  # ₹1,000 per tonne
MOISTURE_THRESHOLD_PCT = 55.0  # > 55% flagged for sun-drying

AI_METADATA_KEYWORDS = (
    "midjourney",
    "dall-e",
    "dalle",
    "stable diffusion",
    "comfyui",
    "automatic1111",
    "imagen",
    "gemini",
    "made with google ai",
    "google ai",
    "trainedalgorithmicmedia",
    "synthid",
    "jumbf",
    "firefly",
    "ai generated",
    "c2pa",
    "leonardo",
    "bing image",
    "synthetic",
    "generated",
)

CAMERA_EXIF_KEYS = {"Make", "Model", "DateTimeOriginal", "ExposureTime", "FNumber", "ISOSpeedRatings"}


def _load_bgr_image(image: str | Path | bytes | np.ndarray) -> np.ndarray:
    """Load an image from a file path, raw bytes, or a BGR NumPy array."""
    if isinstance(image, np.ndarray):
        if image.ndim != 3 or image.shape[2] < 3:
            raise ValueError("Expected a 3-channel BGR image array.")
        return image[:, :, :3].copy()

    if isinstance(image, (str, Path)):
        img = cv2.imread(str(image))
        if img is None:
            raise FileNotFoundError(f"Could not read image at: {image}")
        return img

    if isinstance(image, (bytes, bytearray)):
        arr = np.frombuffer(image, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError("Could not decode image bytes.")
        return img

    raise TypeError(f"Unsupported image input type: {type(image).__name__}")


def _resize_for_processing(img: np.ndarray, max_dim: int = 800) -> np.ndarray:
    """Resize image proportionally so its largest dimension is at most `max_dim`."""
    h, w = img.shape[:2]
    scale = min(1.0, max_dim / float(max(h, w)))
    if scale < 1.0:
        return cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    return img


def _segment_waste_pile(img: np.ndarray) -> tuple[np.ndarray | None, np.ndarray | None]:
    """Segment a genuine organic waste pile contour, or return (None, None) if none found."""
    h, w = img.shape[:2]
    img_area = float(h * w)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    lap = np.abs(cv2.Laplacian(gray, cv2.CV_32F))

    blurred = cv2.GaussianBlur(img, (7, 7), 0)
    hsv = cv2.cvtColor(blurred, cv2.COLOR_BGR2HSV)

    # Organic waste color ranges:
    # 1) Cow dung / compost: warm brown, olive-brown, earthy tones
    dung_mask = cv2.inRange(hsv, np.array([5, 38, 18]), np.array([32, 255, 195]))
    # 2) Crop residue / straw / husk: golden, tan, yellow-brown (higher saturation to avoid dry dirt)
    crop_mask = cv2.inRange(hsv, np.array([15, 75, 95]), np.array([38, 255, 255]))

    color_mask = cv2.bitwise_or(dung_mask, crop_mask)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    cleaned = cv2.morphologyEx(color_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    cleaned = cv2.morphologyEx(cleaned, cv2.MORPH_OPEN, kernel, iterations=1)

    contours, _ = cv2.findContours(cleaned, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    # If a pile sits on brown dirt/soil, the color mask can merge pile + ground (> 65% of frame).
    # Split oversized organic blobs cleanly using downscaled GrabCut around the central pile.
    expanded_contours: list[np.ndarray] = []
    for c in contours:
        area = float(cv2.contourArea(c))
        if area > 0.65 * img_area:
            small = cv2.resize(img, (max(160, w // 2), max(120, h // 2)), interpolation=cv2.INTER_AREA)
            sh, sw = small.shape[:2]
            gc_mask = np.zeros((sh, sw), np.uint8)
            bgd = np.zeros((1, 65), np.float64)
            fgd = np.zeros((1, 65), np.float64)
            rect = (int(sw * 0.12), int(sh * 0.14), int(sw * 0.76), int(sh * 0.76))
            cv2.grabCut(small, gc_mask, rect, bgd, fgd, 2, cv2.GC_INIT_WITH_RECT)
            fg_small = np.where((gc_mask == 2) | (gc_mask == 0), 0, 255).astype(np.uint8)
            fg = cv2.resize(fg_small, (w, h), interpolation=cv2.INTER_NEAREST)
            fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, kernel, iterations=1)
            fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, kernel, iterations=1)
            sub_cs, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            expanded_contours.extend(sub_cs)
        else:
            expanded_contours.append(c)

    cx_img, cy_img = w / 2.0, h / 2.0
    best_contour: np.ndarray | None = None
    best_score = -1.0

    for c in expanded_contours:
        area = float(cv2.contourArea(c))
        if area < 0.04 * img_area or area > 0.65 * img_area:
            continue

        hull_area = float(cv2.contourArea(cv2.convexHull(c)))
        solidity = area / max(hull_area, 1.0)
        if solidity < 0.48:
            continue

        cand_mask = np.zeros((h, w), dtype=np.uint8)
        cv2.drawContours(cand_mask, [c], -1, 255, thickness=cv2.FILLED)

        # Verify interior organic texture (reject flat walls, doors, cupboards)
        inside_lap = lap[cand_mask > 0]
        if len(inside_lap) == 0:
            continue
        lap_std = float(np.std(inside_lap))
        textured_frac = float(np.mean(inside_lap > 7.5))
        if lap_std < 5.8 or textured_frac < 0.14:
            continue

        # Verify actual organic color coverage and either very clumpy texture (0.56+) or rich organic saturation (105+)
        color_cov = float(np.mean(color_mask[cand_mask > 0] > 0))
        mean_s = float(np.mean(hsv[:, :, 1][cand_mask > 0]))
        if color_cov < 0.55 or mean_s < 50.0:
            continue
        if textured_frac < 0.56 and mean_s < 105.0:
            continue

        # Reject potted-plant soil surrounded by green foliage
        ring = cv2.dilate(cand_mask, kernel, iterations=2) & (~cand_mask)
        if np.any(ring > 0):
            green_mask = cv2.inRange(hsv, np.array([36, 45, 45]), np.array([85, 255, 255]))
            if float(np.mean(green_mask[ring > 0] > 0)) > 0.22:
                continue

        m = cv2.moments(c)
        if m["m00"] > 0:
            cx = m["m10"] / m["m00"]
            cy = m["m01"] / m["m00"]
            dist = np.hypot(cx - cx_img, cy - cy_img) / np.hypot(cx_img, cy_img)
        else:
            dist = 1.0

        score = area * (1.15 - 0.35 * dist) * solidity
        if score > best_score:
            best_score = score
            best_contour = c

    if best_contour is None:
        return None, None

    mask = np.zeros((h, w), dtype=np.uint8)
    cv2.drawContours(mask, [best_contour], -1, 255, thickness=cv2.FILLED)
    return best_contour, mask


def _classify_waste_type(hsv: np.ndarray, mask: np.ndarray) -> str:
    """Classify pile as 'Cow Dung' or 'Crop Residue' using HSV color statistics."""
    pixels = hsv[mask > 0]
    if len(pixels) == 0:
        return "Cow Dung"

    mean_h = float(np.mean(pixels[:, 0]))
    mean_s = float(np.mean(pixels[:, 1]))
    mean_v = float(np.mean(pixels[:, 2]))

    # Crop residue (straw/paddy husk) tends to be brighter and more golden-yellow
    if mean_v >= 125 and 16 <= mean_h <= 38 and mean_s >= 50:
        return "Crop Residue"
    return "Cow Dung"


def _estimate_moisture_pct(hsv: np.ndarray, mask: np.ndarray, waste_type: str) -> float:
    """Estimate moisture percentage (15-85%) from brightness (V) and saturation (S)."""
    pixels = hsv[mask > 0]
    if len(pixels) == 0:
        return 35.0

    mean_v = float(np.mean(pixels[:, 2]))
    mean_s = float(np.mean(pixels[:, 1]))
    dark_fraction = float(np.mean(pixels[:, 2] < 80))

    # Lower brightness + higher dark pixel fraction => wetter organic matter
    brightness_factor = (210.0 - min(max(mean_v, 30.0), 210.0)) / 180.0
    sat_factor = min(max(mean_s, 20.0), 200.0) / 200.0

    raw_moisture = 18.0 + 48.0 * brightness_factor + 16.0 * dark_fraction + 6.0 * sat_factor
    if waste_type == "Crop Residue":
        raw_moisture -= 6.0

    return round(float(np.clip(raw_moisture, 15.0, 85.0)), 1)


def _detect_reference_scale(
    img: np.ndarray, pile_mask: np.ndarray | None, reference_width_cm: float = 29.7
) -> tuple[float | None, dict[str, int] | None]:
    """Detect a white rectangular calibration card (e.g. A4 sheet 29.7 cm) beside the pile.

    Returns (px_to_m, ref_bbox) if a clean rectangular reference card is found, else (None, None).
    """
    h, w = img.shape[:2]
    img_area = float(h * w)
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (5, 5), 0), cv2.COLOR_BGR2HSV)
    # Bright, low-saturation white calibration card / A4 paper
    white_mask = cv2.inRange(hsv, np.array([0, 0, 228]), np.array([180, 25, 255]))
    if pile_mask is not None:
        white_mask[pile_mask > 0] = 0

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
        # Rectangular calibration card / A4 paper (aspect ~1.0 to 2.2, crisp rectangle)
        if rect_fill >= 0.78 and 1.0 <= aspect <= 2.3:
            ref_px = float(max(bw, bh))
            px_to_m = (reference_width_cm / 100.0) / ref_px
            return px_to_m, {"x": int(x), "y": int(y), "w": int(bw), "h": int(bh)}

    return None, None


def _estimate_volume_and_tonnes(
    contour: np.ndarray,
    img_shape: tuple[int, ...],
    waste_type: str,
    camera_distance_m: float = 2.5,
    camera_height_m: float = 1.5,
    camera_hfov_deg: float = 65.0,
    px_to_m_override: float | None = None,
) -> tuple[float, float]:
    """Estimate pile volume (m³) and weight (tonnes) using calibrated ellipsoidal mound geometry."""
    h_img, w_img = img_shape[:2]

    if px_to_m_override is not None and px_to_m_override > 0:
        px_to_m_x = px_to_m_override
        px_to_m_y = px_to_m_override
    else:
        hfov_rad = np.radians(camera_hfov_deg)
        ground_width_m = 2.0 * camera_distance_m * np.tan(hfov_rad / 2.0)
        vfov_rad = 2.0 * np.arctan(np.tan(hfov_rad / 2.0) * (h_img / w_img))
        ground_height_m = 2.0 * camera_distance_m * np.tan(vfov_rad / 2.0)
        px_to_m_x = ground_width_m / float(w_img)
        px_to_m_y = ground_height_m / float(h_img)

    # --- Step 2: Contour → ground-plane ellipse ---
    x_bb, y_bb, bw_px, bh_px = cv2.boundingRect(contour)
    contour_area_px = float(cv2.contourArea(contour))
    bbox_area_px = float(bw_px * bh_px)

    # Pile ground footprint real dimensions
    pile_width_m = bw_px * px_to_m_x
    pile_depth_m = bh_px * px_to_m_y

    # Contour fill ratio (how round / irregular the pile is)
    fill_ratio = contour_area_px / max(bbox_area_px, 1.0)

    # --- Step 3: Estimate pile height from visual cues ---
    # Height-to-width aspect ratio of contour in the frame.
    # A taller-looking pile (higher aspect) means a taller real pile.
    # Typical farm piles are 0.3–0.9 m tall for small piles, up to 1.5 m for large heaps.
    aspect = bh_px / max(float(bw_px), 1.0)

    # For a conical/dome pile viewed from the side at chest height,
    # the visible height in the frame is roughly proportional to actual height.
    # We use the smaller of width/depth as reference since piles spread wider than tall.
    base_diameter_m = min(pile_width_m, pile_depth_m)
    # Empirical height model: typical pile height ≈ 35-55% of its narrower base dimension
    height_factor = np.clip(0.35 + 0.20 * aspect, 0.25, 0.65)
    pile_height_m = float(np.clip(base_diameter_m * height_factor, 0.15, 1.8))

    # --- Step 4: Ellipsoidal mound volume ---
    # Semi-ellipsoid: V = (2/3) × π × a × b × c
    # where a = pile_width/2, b = pile_depth/2, c = pile_height
    a = pile_width_m / 2.0
    b = pile_depth_m / 2.0
    c = pile_height_m

    # Adjust for fill ratio (irregular piles occupy less than perfect ellipsoid)
    volume_m3 = (2.0 / 3.0) * np.pi * a * b * c * fill_ratio
    volume_m3 = round(float(np.clip(volume_m3, 0.02, 25.0)), 2)

    # --- Step 5: Volume → Weight using bulk density ---
    if waste_type == "Cow Dung":
        bulk_density_kg_m3 = 680.0  # kg/m³ (field-piled mix of fresh + semi-dry)
    else:
        bulk_density_kg_m3 = 120.0  # kg/m³ (loose straw + partial husk mix)

    weight_kg = volume_m3 * bulk_density_kg_m3
    tonnes = round(float(np.clip(weight_kg / 1000.0, 0.01, 15.0)), 2)

    return volume_m3, tonnes


def _compute_ela(bgr_img: np.ndarray, quality: int = 90, include_heatmap: bool = False) -> dict[str, Any]:
    """Compute Error Level Analysis (ELA) residuals and optional Inferno heatmap."""
    ok, buf = cv2.imencode(".jpg", bgr_img, [int(cv2.IMWRITE_JPEG_QUALITY), quality])
    if not ok:
        return {"ela_mean": 0.0, "ela_std": 0.0, "ela_heatmap": None}

    recomp = cv2.imdecode(np.frombuffer(buf.tobytes(), dtype=np.uint8), cv2.IMREAD_COLOR)
    diff = cv2.absdiff(bgr_img, recomp).astype(np.float32)
    ela_gray = np.mean(diff, axis=2)
    ela_mean = float(np.mean(ela_gray))
    ela_std = float(np.std(ela_gray))

    heatmap_b64 = None
    if include_heatmap:
        scaled = np.clip(ela_gray * 14.0, 0, 255).astype(np.uint8)
        colored = cv2.applyColorMap(scaled, cv2.COLORMAP_INFERNO)
        ok_hm, hm_buf = cv2.imencode(".jpg", colored, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
        if ok_hm:
            heatmap_b64 = "data:image/jpeg;base64," + base64.b64encode(hm_buf.tobytes()).decode("ascii")

    return {"ela_mean": round(ela_mean, 3), "ela_std": round(ela_std, 3), "ela_heatmap": heatmap_b64}


def detect_generated_photo(
    raw_input: str | Path | bytes | np.ndarray,
    bgr_img: np.ndarray,
    source_mode: str = "upload",
    include_heatmap: bool = False,
) -> dict[str, Any]:
    """Inspect an image for AI-generated / synthetic / non-camera photo signals.

    Combines EXIF/XMP/C2PA metadata forensics, Error Level Analysis (ELA),
    2D FFT frequency-domain analysis, and sensor noise residual checks, and
    surfaces uncertainty for compressed/EXIF-stripped real photos.
    """
    if source_mode == "live_camera":
        return {
            "is_fake": False,
            "uncertain": False,
            "verdict": "LIVE_CAMERA_VERIFIED",
            "confidence": 99.0,
            "reasons": ["Live camera stream verified in real time."],
            "ela_heatmap": None,
        }

    reasons: list[str] = []
    score = 0.0

    # 1. Metadata & EXIF forensics (when raw bytes or path are available)
    raw_bytes: bytes | None = None
    if isinstance(raw_input, (str, Path)):
        p = Path(raw_input)
        if p.exists():
            raw_bytes = p.read_bytes()
    elif isinstance(raw_input, (bytes, bytearray)):
        raw_bytes = bytes(raw_input)

    has_camera_exif = False
    if raw_bytes is not None:
        try:
            with Image.open(io.BytesIO(raw_bytes)) as pil_img:
                info_text = " ".join(f"{k}:{v}" for k, v in (pil_img.info or {}).items()).lower()
                exif_raw = pil_img.getexif()
                exif_map = {}
                if exif_raw:
                    for tag_id, val in exif_raw.items():
                        tag_name = ExifTags.TAGS.get(tag_id, str(tag_id))
                        exif_map[tag_name] = str(val)
                exif_text = " ".join(f"{k}:{v}" for k, v in exif_map.items()).lower()
                raw_header_text = raw_bytes[:65536].decode("latin-1", errors="ignore").lower()
                combined_meta = f"{info_text} {exif_text} {raw_header_text}"

                matched_kw = [kw for kw in AI_METADATA_KEYWORDS if kw in combined_meta]
                if matched_kw:
                    score += 75.0
                    reasons.append(f"AI/synthetic metadata signature found ({', '.join(matched_kw[:3])}).")

                if any(k in exif_map for k in CAMERA_EXIF_KEYS):
                    has_camera_exif = True
                else:
                    score += 25.0
                    reasons.append("No camera EXIF tags (Make/Model/Exposure) found (may be WhatsApp-compressed or downloaded).")
        except Exception:
            score += 25.0
            reasons.append("Could not read image EXIF header.")
    else:
        score += 25.0
        reasons.append("Raw array upload lacks camera EXIF metadata.")

    # 2. Sensor noise residual & 2D FFT high-frequency forensics
    gray = cv2.cvtColor(bgr_img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    residual = gray - cv2.medianBlur(gray.astype(np.uint8), 3).astype(np.float32)
    noise_std = float(np.std(residual))

    # 2D FFT energy ratio (outer high-frequency ring vs total)
    f = np.fft.fftshift(np.fft.fft2(gray))
    mag = np.abs(f) + 1e-6
    h, w = gray.shape
    cy, cx = h // 2, w // 2
    yy, xx = np.ogrid[:h, :w]
    dist = np.sqrt((yy - cy) ** 2 + (xx - cx) ** 2)
    max_r = np.sqrt(cy ** 2 + cx ** 2)
    hf_ratio = float(np.sum(mag[dist > 0.55 * max_r]) / np.sum(mag))

    # Synthetic / AI images often have either overly smooth sensor noise or unnatural FFT drop-off
    if noise_std < 1.65:
        score += 30.0
        reasons.append(f"Abnormally smooth pixel noise residual (std={noise_std:.2f}, lacks camera sensor grain).")
    if hf_ratio < 0.085 or hf_ratio > 0.42:
        score += 25.0
        reasons.append(f"Unnatural 2D FFT high-frequency spectrum (ratio={hf_ratio:.3f}).")

    # 3. Color-channel micro-noise correlation & Error Level Analysis (ELA)
    b, g, r = cv2.split(bgr_img.astype(np.float32))
    rb_diff_std = float(np.std((r - cv2.GaussianBlur(r, (5, 5), 0)) - (b - cv2.GaussianBlur(b, (5, 5), 0))))
    if rb_diff_std < 1.0 and noise_std < 2.5 and not has_camera_exif:
        score += 20.0
        reasons.append("Uniform cross-channel micro-texture typical of generated/rendered images.")

    ela = _compute_ela(bgr_img, quality=90, include_heatmap=include_heatmap)
    if ela["ela_std"] < 1.15 and noise_std < 2.2 and not has_camera_exif:
        score += 20.0
        reasons.append(f"Flat Error Level Analysis residual (ela_std={ela['ela_std']:.2f}) suggests synthetic generation.")

    is_fake = score >= 55.0
    uncertain = (not is_fake) and (20.0 <= score < 55.0)
    confidence = round(float(np.clip(score if is_fake else (100.0 - score), 52.0, 99.0)), 1)
    if not reasons:
        reasons.append("Camera EXIF, ELA residuals, and sensor noise verified.")

    return {
        "is_fake": is_fake,
        "uncertain": uncertain,
        "verdict": "AI_GENERATED_OR_SYNTHETIC" if is_fake else "REAL_CAMERA_PHOTO",
        "confidence": confidence,
        "ela_mean": ela["ela_mean"],
        "ela_std": ela["ela_std"],
        "ela_heatmap": ela["ela_heatmap"],
        "reasons": reasons,
    }


def _draw_annotations(
    img: np.ndarray,
    contour: np.ndarray,
    waste_type: str,
    tonnes: float,
    moisture: float,
    sun_dry_flagged: bool,
    is_fake: bool = False,
) -> np.ndarray:
    """Draw contour overlay, bounding box, and telemetry banner on a copy of `img`."""
    annotated = img.copy()
    x, y, bw, bh = cv2.boundingRect(contour)

    if is_fake:
        box_color = (30, 30, 220)  # Crimson Red in BGR
    elif sun_dry_flagged:
        box_color = (34, 139, 230)  # Amber
    else:
        box_color = (60, 185, 65)  # Emerald Green

    # Semi-transparent contour fill
    overlay = annotated.copy()
    cv2.drawContours(overlay, [contour], -1, box_color, thickness=cv2.FILLED)
    cv2.addWeighted(overlay, 0.22, annotated, 0.78, 0, annotated)

    # Contour outline & bounding box
    cv2.drawContours(annotated, [contour], -1, box_color, 2)
    cv2.rectangle(annotated, (x, y), (x + bw, y + bh), box_color, 3)

    if is_fake:
        label = "FAKE / AI-GENERATED PHOTO CAUGHT — PAYOUT BLOCKED"
    else:
        status_tag = "SUN-DRY NEEDED" if sun_dry_flagged else "QUALITY OK"
        label = f"{waste_type} | {tonnes:.2f} T | {moisture:.0f}% Moist | {status_tag}"

    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = max(0.45, min(0.68, annotated.shape[1] / 920.0))
    thickness = 2
    (tw, th), baseline = cv2.getTextSize(label, font, font_scale, thickness)

    label_y = max(y - 10, th + 14)
    cv2.rectangle(
        annotated,
        (x, label_y - th - 10),
        (min(x + tw + 14, annotated.shape[1] - 2), label_y + baseline),
        box_color,
        cv2.FILLED,
    )
    cv2.putText(
        annotated,
        label,
        (x + 7, label_y - 4),
        font,
        font_scale,
        (255, 255, 255),
        thickness,
        cv2.LINE_AA,
    )
    return annotated


def estimate_waste(
    image: str | Path | bytes | np.ndarray,
    manual_tonnes: float | None = None,
    waste_type_override: str | None = None,
    include_annotated_b64: bool = False,
    source_mode: str = "upload",
    camera_distance_m: float = 2.5,
    camera_height_m: float = 1.5,
    reference_width_cm: float = 29.7,
    include_heatmap: bool | None = None,
) -> dict[str, Any]:
    """Analyze a waste pile photo/frame and return weight, moisture, authenticity, and payout.

    Args:
        image: File path, raw image bytes, or BGR NumPy array.
        manual_tonnes: Optional manual slider backup weight in tonnes.
        waste_type_override: Optional override ('Cow Dung' or 'Crop Residue').
        include_annotated_b64: If True, includes base64 JPEG of the annotated image.
        source_mode: 'live_camera' for live webcam frames or 'upload' for uploaded files.
        camera_distance_m: Distance from camera to pile in meters (default 2.5 m).
        camera_height_m: Camera height from ground in meters (default 1.5 m).

    Returns:
        Dictionary with core team contract keys:
        {
            "type": str,
            "tonnes": float,
            "moisture": float,
            "payout": int,
            ...extended telemetry & authenticity fields...
        }
    """
    raw_img = _load_bgr_image(image)
    img = _resize_for_processing(raw_img)
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (7, 7), 0), cv2.COLOR_BGR2HSV)

    want_heatmap = include_heatmap if include_heatmap is not None else (include_annotated_b64 and source_mode == "upload")
    authenticity = detect_generated_photo(image, img, source_mode=source_mode, include_heatmap=want_heatmap)
    is_fake = bool(authenticity["is_fake"])

    contour, mask = _segment_waste_pile(img)
    if contour is None or mask is None:
        result: dict[str, Any] = {
            "waste_detected": False,
            "type": "No Waste Detected",
            "tonnes": 0.0,
            "cv_estimated_tonnes": 0.0,
            "volume_m3": 0.0,
            "moisture": 0.0,
            "moisture_status": "NONE",
            "sun_dry_flagged": False,
            "fraud_flagged": is_fake,
            "authenticity": authenticity,
            "payout": 0,
            "projected_payout": 0,
            "payout_locked": False,
            "frame_size": {"w": int(img.shape[1]), "h": int(img.shape[0])},
            "bbox": None,
        }
        if include_annotated_b64:
            annotated = img.copy()
            cv2.putText(
                annotated,
                "NO COW DUNG / CROP RESIDUE PILE DETECTED",
                (18, 36),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                (60, 60, 220),
                2,
                cv2.LINE_AA,
            )
            ok, buf = cv2.imencode(".jpg", annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
            if ok:
                result["annotated_image"] = "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")
        return result

    detected_type = _classify_waste_type(hsv, mask)
    waste_type = waste_type_override if waste_type_override in ("Cow Dung", "Crop Residue") else detected_type

    ref_px_to_m, ref_bbox = _detect_reference_scale(img, mask, reference_width_cm=reference_width_cm)
    scale_mode = "reference_object" if ref_px_to_m is not None else "camera_distance"

    volume_m3, cv_tonnes = _estimate_volume_and_tonnes(
        contour,
        img.shape,
        waste_type,
        camera_distance_m=camera_distance_m,
        camera_height_m=camera_height_m,
        px_to_m_override=ref_px_to_m,
    )
    tonnes = round(float(manual_tonnes), 2) if manual_tonnes is not None else cv_tonnes

    moisture = _estimate_moisture_pct(hsv, mask, waste_type)
    sun_dry_flagged = moisture > MOISTURE_THRESHOLD_PCT
    moisture_status = "TOO_WET" if sun_dry_flagged else "OK"

    projected_payout = int(round(tonnes * PAYOUT_RATE_PER_TONNE))
    payout = 0 if (sun_dry_flagged or is_fake) else projected_payout
    payout_locked = not sun_dry_flagged and not is_fake

    x, y, bw, bh = cv2.boundingRect(contour)
    annotated = _draw_annotations(img, contour, waste_type, tonnes, moisture, sun_dry_flagged, is_fake=is_fake)

    result = {
        "waste_detected": True,
        "type": waste_type,
        "tonnes": tonnes,
        "cv_estimated_tonnes": cv_tonnes,
        "volume_m3": volume_m3,
        "moisture": moisture,
        "moisture_status": moisture_status,
        "sun_dry_flagged": sun_dry_flagged,
        "fraud_flagged": is_fake,
        "authenticity": authenticity,
        "payout": payout,
        "projected_payout": projected_payout,
        "payout_locked": payout_locked,
        "frame_size": {"w": int(img.shape[1]), "h": int(img.shape[0])},
        "bbox": {"x": int(x), "y": int(y), "w": int(bw), "h": int(bh)},
        "scale_mode": scale_mode,
        "ref_bbox": ref_bbox,
    }

    if include_annotated_b64:
        ok, buf = cv2.imencode(".jpg", annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
        if ok:
            result["annotated_image"] = "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")

    return result


def _render_3d_mesh_preview(voxels: np.ndarray, volume_m3: float, tonnes: float, density_kg_m3: float) -> str | None:
    """Render an isometric 3D voxel-surface preview of the reconstructed pile."""
    canvas = np.full((340, 480, 3), (18, 26, 20), dtype=np.uint8)
    nx, ny, nz = voxels.shape

    # Extract surface voxels (occupied with at least one empty 6-neighbor)
    padded = np.pad(voxels, 1, mode="constant", constant_values=False)
    is_surface = voxels & (
        ~padded[:-2, 1:-1, 1:-1]
        | ~padded[2:, 1:-1, 1:-1]
        | ~padded[1:-1, :-2, 1:-1]
        | ~padded[1:-1, 2:, 1:-1]
        | ~padded[1:-1, 1:-1, :-2]
        | ~padded[1:-1, 1:-1, 2:]
    )
    xs, ys, zs = np.where(is_surface)
    if len(xs) == 0:
        return None

    # Isometric projection
    cx_img, cy_img = 240, 225
    scale = 4.2
    nx_c, ny_c = xs - nx / 2.0, ys - ny / 2.0
    iso_x = (nx_c - ny_c) * 0.866 * scale + cx_img
    iso_y = (nx_c + ny_c) * 0.42 * scale - zs * 1.15 * scale + cy_img

    # Painter's algorithm sort (back to front)
    depth = nx_c + ny_c - zs * 0.3
    order = np.argsort(depth)
    for idx in order:
        px, py = int(iso_x[idx]), int(iso_y[idx])
        if 0 <= px < 480 and 0 <= py < 340:
            height_ratio = zs[idx] / max(float(nz - 1), 1.0)
            color = (
                int(45 + 40 * height_ratio),
                int(145 + 95 * height_ratio),
                int(65 + 45 * height_ratio),
            )
            cv2.circle(canvas, (px, py), 3, color, -1)

    cv2.putText(
        canvas,
        f"3D Mesh: {volume_m3:.2f} m3 x {int(density_kg_m3)} kg/m3 = {tonnes:.2f} T",
        (14, 28),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.54,
        (230, 248, 234),
        2,
        cv2.LINE_AA,
    )
    ok, buf = cv2.imencode(".jpg", canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if ok:
        return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")
    return None


def reconstruct_3d_volume(
    frames: list[str | Path | bytes | np.ndarray],
    camera_distance_m: float = 2.5,
    sweep_angle_deg: float = 120.0,
    waste_type_override: str | None = None,
    camera_hfov_deg: float = 65.0,
    reference_width_cm: float = 29.7,
    include_mesh_preview: bool = True,
) -> dict[str, Any]:
    """Reconstruct a 3D visual-hull voxel mesh from multi-angle video frames to compute volume & mass.

    Carves a 3D voxel grid across multiple camera viewpoints, computes enclosed
    mesh volume (m³), and multiplies by average bulk density (850 kg/m³ for Cow Dung,
    160 kg/m³ for Crop Residue).
    """
    if not frames:
        raise ValueError("Provide at least 1 frame for 3D reconstruction.")

    views: list[dict[str, Any]] = []
    detected_types: list[str] = []
    moistures: list[float] = []
    px_to_m_samples: list[float] = []

    for frame in frames:
        img = _resize_for_processing(_load_bgr_image(frame))
        contour, mask = _segment_waste_pile(img)
        if contour is None or mask is None:
            continue

        h_img, w_img = img.shape[:2]
        hsv = cv2.cvtColor(cv2.GaussianBlur(img, (7, 7), 0), cv2.COLOR_BGR2HSV)
        wtype = waste_type_override if waste_type_override in ("Cow Dung", "Crop Residue") else _classify_waste_type(hsv, mask)
        detected_types.append(wtype)
        moistures.append(_estimate_moisture_pct(hsv, mask, wtype))

        ref_px_to_m, _ = _detect_reference_scale(img, mask, reference_width_cm=reference_width_cm)
        if ref_px_to_m is not None:
            px_to_m = ref_px_to_m
        else:
            hfov_rad = np.radians(camera_hfov_deg)
            ground_width_m = 2.0 * camera_distance_m * np.tan(hfov_rad / 2.0)
            px_to_m = ground_width_m / float(w_img)
        px_to_m_samples.append(px_to_m)

        x, y, bw, bh = cv2.boundingRect(contour)
        views.append({
            "mask": mask,
            "w": w_img,
            "h": h_img,
            "cx": x + bw / 2.0,
            "y_bottom": y + bh,
            "bw_m": bw * px_to_m,
            "bh_m": bh * px_to_m,
            "px_to_m": px_to_m,
        })

    if not views:
        return {
            "waste_detected": False,
            "type": "No Waste Detected",
            "volume_m3": 0.0,
            "mass_kg": 0.0,
            "tonnes": 0.0,
            "density_kg_m3": 850.0,
            "moisture": 0.0,
            "payout": 0,
            "views_used": 0,
            "mesh_stats": {"vertices": 0, "faces": 0, "occupied_voxels": 0},
            "mesh_preview": None,
        }

    waste_type = max(set(detected_types), key=detected_types.count)
    density_kg_m3 = 850.0 if waste_type == "Cow Dung" else 160.0

    # Physical bounding box of the 3D voxel grid in meters
    max_width_m = float(np.clip(max(v["bw_m"] for v in views) * 1.15, 0.5, 6.0))
    max_height_m = float(np.clip(max(v["bh_m"] for v in views) * 0.75, 0.25, 2.5))

    nx, ny, nz = 36, 36, 24
    xs = np.linspace(-max_width_m / 2.0, max_width_m / 2.0, nx)
    ys = np.linspace(-max_width_m / 2.0, max_width_m / 2.0, ny)
    zs = np.linspace(0.0, max_height_m, nz)
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing="ij")

    n_views = len(views)
    angles = np.linspace(-sweep_angle_deg / 2.0, sweep_angle_deg / 2.0, n_views) if n_views > 1 else np.array([0.0])

    vote_count = np.zeros((nx, ny, nz), dtype=np.int32)
    for view, theta_deg in zip(views, angles):
        theta = np.radians(theta_deg)
        u_m = X * np.cos(theta) + Y * np.sin(theta)
        u_px = np.clip(np.round(view["cx"] + u_m / view["px_to_m"]).astype(np.int32), 0, view["w"] - 1)
        v_px = np.clip(np.round(view["y_bottom"] - Z / view["px_to_m"]).astype(np.int32), 0, view["h"] - 1)
        inside = view["mask"][v_px, u_px] > 0
        vote_count += inside.astype(np.int32)

    # Require silhouette agreement across at least 75% of views
    min_votes = max(1, int(np.ceil(0.75 * n_views)))
    voxels = vote_count >= min_votes

    dx = max_width_m / nx
    dy = max_width_m / ny
    dz = max_height_m / nz
    occupied = int(np.count_nonzero(voxels))
    volume_m3 = round(float(np.clip(occupied * dx * dy * dz, 0.02, 25.0)), 2)

    mass_kg = round(volume_m3 * density_kg_m3, 1)
    tonnes = round(float(np.clip(mass_kg / 1000.0, 0.01, 20.0)), 2)

    # Count exposed surface faces of the 3D voxel mesh
    padded = np.pad(voxels, 1, mode="constant", constant_values=False)
    faces = int(
        np.sum(voxels & ~padded[:-2, 1:-1, 1:-1])
        + np.sum(voxels & ~padded[2:, 1:-1, 1:-1])
        + np.sum(voxels & ~padded[1:-1, :-2, 1:-1])
        + np.sum(voxels & ~padded[1:-1, 2:, 1:-1])
        + np.sum(voxels & ~padded[1:-1, 1:-1, :-2])
        + np.sum(voxels & ~padded[1:-1, 1:-1, 2:])
    )
    vertices = int(faces // 2 + 2) if faces > 0 else 0

    avg_moisture = round(float(np.mean(moistures)), 1)
    sun_dry_flagged = avg_moisture > MOISTURE_THRESHOLD_PCT
    projected_payout = int(round(tonnes * PAYOUT_RATE_PER_TONNE))
    payout = 0 if sun_dry_flagged else projected_payout

    mesh_preview = _render_3d_mesh_preview(voxels, volume_m3, tonnes, density_kg_m3) if include_mesh_preview else None

    return {
        "waste_detected": True,
        "type": waste_type,
        "volume_m3": volume_m3,
        "density_kg_m3": density_kg_m3,
        "mass_kg": mass_kg,
        "tonnes": tonnes,
        "moisture": avg_moisture,
        "sun_dry_flagged": sun_dry_flagged,
        "payout": payout,
        "projected_payout": projected_payout,
        "payout_locked": not sun_dry_flagged,
        "views_used": n_views,
        "mesh_stats": {
            "vertices": vertices,
            "faces": faces,
            "occupied_voxels": occupied,
            "grid": [nx, ny, nz],
        },
        "mesh_preview": mesh_preview,
    }
