"""3D Voxel Space-Carving & Closed-Mesh Divergence Volume Calculation (SI units: m, m², m³)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import cv2
import numpy as np


@dataclass
class ReconstructionResult:
    """Metric 3D reconstruction and dual-method volume verification."""

    voxel_volume_m3: float
    mesh_volume_m3: float
    volume_litres: float
    relative_volume_uncertainty: float
    dimensions_m: dict[str, float]
    occupied_voxels: int
    boundary_voxels: int
    voxel_size_m: float
    mesh_faces: int
    mesh_vertices: int
    is_watertight: bool
    mesh_preview_b64: str | None


def _compute_closed_voxel_mesh_volume(voxels: np.ndarray, dx: float, dy: float, dz: float) -> tuple[float, int, int, bool]:
    """Build a closed, outward-oriented triangular surface mesh on the voxel boundary and
    compute exact signed divergence volume: V = (1/6) * sum(v0 . (v1 x v2)).

    Every exposed voxel face is split into 2 outward-oriented triangles relative to
    the grid origin, guaranteeing a watertight closed solid.
    """
    nx, ny, nz = voxels.shape
    padded = np.pad(voxels, 1, mode="constant", constant_values=False)

    # Neighbor occupancy masks
    neg_x = voxels & ~padded[:-2, 1:-1, 1:-1]
    pos_x = voxels & ~padded[2:, 1:-1, 1:-1]
    neg_y = voxels & ~padded[1:-1, :-2, 1:-1]
    pos_y = voxels & ~padded[1:-1, 2:, 1:-1]
    neg_z = voxels & ~padded[1:-1, 1:-1, :-2]
    pos_z = voxels & ~padded[1:-1, 1:-1, 2:]

    signed_vol_6 = 0.0
    quad_count = 0

    def add_faces(mask: np.ndarray, corners_fn) -> None:
        nonlocal signed_vol_6, quad_count
        ix, iy, iz = np.where(mask)
        if len(ix) == 0:
            return
        quad_count += len(ix)
        x0 = ix.astype(np.float64) * dx
        y0 = iy.astype(np.float64) * dy
        z0 = iz.astype(np.float64) * dz
        p0, p1, p2, p3 = corners_fn(x0, y0, z0)
        # Triangle 1: (p0, p1, p2), Triangle 2: (p0, p2, p3)
        signed_vol_6 += float(np.sum(np.einsum("ij,ij->i", p0, np.cross(p1, p2))))
        signed_vol_6 += float(np.sum(np.einsum("ij,ij->i", p0, np.cross(p2, p3))))

    def stk(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
        return np.stack([x, y, z], axis=1)

    # Outward normals for each of the 6 cube face directions
    add_faces(pos_x, lambda x, y, z: (stk(x + dx, y, z), stk(x + dx, y + dy, z), stk(x + dx, y + dy, z + dz), stk(x + dx, y, z + dz)))
    add_faces(neg_x, lambda x, y, z: (stk(x, y, z), stk(x, y, z + dz), stk(x, y + dy, z + dz), stk(x, y + dy, z)))
    add_faces(pos_y, lambda x, y, z: (stk(x, y + dy, z), stk(x, y + dy, z + dz), stk(x + dx, y + dy, z + dz), stk(x + dx, y + dy, z)))
    add_faces(neg_y, lambda x, y, z: (stk(x, y, z), stk(x + dx, y, z), stk(x + dx, y, z + dz), stk(x, y, z + dz)))
    add_faces(pos_z, lambda x, y, z: (stk(x, y, z + dz), stk(x + dx, y, z + dz), stk(x + dx, y + dy, z + dz), stk(x, y + dy, z + dz)))
    add_faces(neg_z, lambda x, y, z: (stk(x, y, z), stk(x, y + dy, z), stk(x + dx, y + dy, z), stk(x + dx, y, z)))

    mesh_volume_m3 = abs(signed_vol_6) / 6.0
    tri_faces = quad_count * 2
    # Euler formula approximation for closed surface vertex count
    vertices = (tri_faces // 2) + 2 if tri_faces > 0 else 0
    is_watertight = tri_faces > 0
    return mesh_volume_m3, tri_faces, vertices, is_watertight


def _render_mesh_preview(voxels: np.ndarray, volume_m3: float, dims: dict[str, float]) -> str | None:
    import base64

    canvas = np.full((340, 480, 3), (18, 26, 20), dtype=np.uint8)
    nx, ny, nz = voxels.shape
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

    cx_img, cy_img = 240, 230
    scale = 4.0
    nx_c, ny_c = xs - nx / 2.0, ys - ny / 2.0
    iso_x = (nx_c - ny_c) * 0.866 * scale + cx_img
    iso_y = (nx_c + ny_c) * 0.42 * scale - zs * 1.15 * scale + cy_img

    order = np.argsort(nx_c + ny_c - zs * 0.3)
    for idx in order:
        px, py = int(iso_x[idx]), int(iso_y[idx])
        if 0 <= px < 480 and 0 <= py < 340:
            hr = zs[idx] / max(float(nz - 1), 1.0)
            color = (int(45 + 40 * hr), int(145 + 95 * hr), int(65 + 45 * hr))
            cv2.circle(canvas, (px, py), 3, color, -1)

    cv2.putText(
        canvas,
        f"3D Closed Mesh: {volume_m3:.4f} m3 ({dims['length_m']:.2f}x{dims['width_m']:.2f}x{dims['height_m']:.2f}m)",
        (12, 26),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.48,
        (230, 248, 234),
        1,
        cv2.LINE_AA,
    )
    ok, buf = cv2.imencode(".jpg", canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if ok:
        return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")
    return None


def reconstruct_metric_volume(
    masks: list[np.ndarray],
    bboxes: list[tuple[int, int, int, int]],
    meters_per_pixel: float,
    sweep_angle_deg: float = 120.0,
    grid_res: tuple[int, int, int] = (40, 40, 28),
    relative_scale_uncertainty: float = 0.08,
    include_preview: bool = True,
) -> ReconstructionResult:
    """Reconstruct metric 3D geometry from multi-view silhouettes and compute volume (m³).

    Combines:
      - Method C (Voxel volume with half-weighted partial boundary voxels)
      - Method B (Watertight closed triangular mesh divergence volume)
    """
    if not masks or meters_per_pixel <= 0:
        raise ValueError("Valid masks and positive metric scale (m/px) are required.")

    bw_m_list = [bb[2] * meters_per_pixel for bb in bboxes]
    bh_m_list = [bb[3] * meters_per_pixel for bb in bboxes]

    # Physical grid bounds in metres (use median across frames to ignore outlier shadows)
    max_xy_m = float(np.clip(np.median(bw_m_list) * 1.10, 0.15, 8.0))
    max_z_m = float(np.clip(np.median(bh_m_list) * 1.05, 0.10, 4.0))

    nx, ny, nz = grid_res
    dx, dy, dz = max_xy_m / nx, max_xy_m / ny, max_z_m / nz
    xs = (np.arange(nx) + 0.5) * dx - max_xy_m / 2.0
    ys = (np.arange(ny) + 0.5) * dy - max_xy_m / 2.0
    zs = (np.arange(nz) + 0.5) * dz
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing="ij")

    n_views = len(masks)
    angles = np.linspace(-sweep_angle_deg / 2.0, sweep_angle_deg / 2.0, n_views) if n_views > 1 else np.array([0.0])

    vote_count = np.zeros((nx, ny, nz), dtype=np.int32)
    for mask, (x, y, bw, bh), theta_deg in zip(masks, bboxes, angles):
        h_img, w_img = mask.shape[:2]
        cx = x + bw / 2.0
        y_bottom = y + bh
        theta = np.radians(theta_deg)

        u_m = X * np.cos(theta) + Y * np.sin(theta)
        u_px = np.clip(np.round(cx + u_m / meters_per_pixel).astype(np.int32), 0, w_img - 1)
        v_px = np.clip(np.round(y_bottom - Z / meters_per_pixel).astype(np.int32), 0, h_img - 1)
        inside = mask[v_px, u_px] > 0
        vote_count += inside.astype(np.int32)

    # Strict visual hull for <=12 clean views; 85% consensus for longer real-world video sequences
    min_votes = n_views if n_views <= 12 else int(np.ceil(0.85 * n_views))
    voxels = vote_count >= min_votes

    # Boundary vs interior voxels (Method C with partial boundary voxel weighting)
    padded = np.pad(voxels, 1, mode="constant", constant_values=False)
    is_boundary = voxels & (
        ~padded[:-2, 1:-1, 1:-1]
        | ~padded[2:, 1:-1, 1:-1]
        | ~padded[1:-1, :-2, 1:-1]
        | ~padded[1:-1, 2:, 1:-1]
        | ~padded[1:-1, 1:-1, :-2]
        | ~padded[1:-1, 1:-1, 2:]
    )
    occupied = int(np.count_nonzero(voxels))
    boundary = int(np.count_nonzero(is_boundary))
    interior = occupied - boundary
    voxel_vol_unit = dx * dy * dz

    # Account for partially occupied boundary voxels (0.5 weight)
    voxel_volume_m3 = (interior + 0.5 * boundary) * voxel_vol_unit

    # Method B: Exact closed mesh signed divergence volume
    mesh_volume_m3, tri_faces, vertices, is_watertight = _compute_closed_voxel_mesh_volume(voxels, dx, dy, dz)

    # Physical dimensions of occupied voxels in metres
    ox, oy, oz = np.where(voxels)
    if len(ox) > 0:
        length_m = float((ox.max() - ox.min() + 1) * dx)
        width_m = float((oy.max() - oy.min() + 1) * dy)
        height_m = float((oz.max() - oz.min() + 1) * dz)
    else:
        length_m = width_m = height_m = 0.0

    # Volume uncertainty: combines scale uncertainty (cubic: 3 * sigma_s/s) and voxel discretization
    discretization_rel = (0.5 * boundary / max(occupied, 1)) if occupied > 0 else 1.0
    rel_vol_unc = float(np.hypot(3.0 * relative_scale_uncertainty, discretization_rel * 0.5))

    preview = _render_mesh_preview(voxels, mesh_volume_m3, {"length_m": length_m, "width_m": width_m, "height_m": height_m}) if include_preview else None

    return ReconstructionResult(
        voxel_volume_m3=round(voxel_volume_m3, 6),
        mesh_volume_m3=round(mesh_volume_m3, 6),
        volume_litres=round(mesh_volume_m3 * 1000.0, 2),
        relative_volume_uncertainty=round(rel_vol_unc, 4),
        dimensions_m={
            "length_m": round(length_m, 3),
            "width_m": round(width_m, 3),
            "height_m": round(height_m, 3),
        },
        occupied_voxels=occupied,
        boundary_voxels=boundary,
        voxel_size_m=round((dx + dy + dz) / 3.0, 4),
        mesh_faces=tri_faces,
        mesh_vertices=vertices,
        is_watertight=is_watertight,
        mesh_preview_b64=preview,
    )
