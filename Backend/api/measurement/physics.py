"""Density configuration, mass calculation (m = rho * V), and uncertainty propagation (SI units)."""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import Any


DENSITY_PRESETS: dict[str, dict[str, Any]] = {
    "fresh_wet": {
        "label": "Fresh / Wet Cow Dung (75-85% moisture)",
        "rho_kg_m3": 900.0,
        "sigma_rho_kg_m3": 80.0,
        "range_kg_m3": (820.0, 980.0),
        "source": "Literature range for fresh uncompacted bovine manure",
    },
    "semi_dry": {
        "label": "Semi-Dry / Field-Piled Cow Dung (45-65% moisture)",
        "rho_kg_m3": 680.0,
        "sigma_rho_kg_m3": 70.0,
        "range_kg_m3": (610.0, 750.0),
        "source": "Literature range for partially sun-dried field-piled dung",
    },
    "dry_compost": {
        "label": "Dry / Composted Cow Dung (< 35% moisture)",
        "rho_kg_m3": 500.0,
        "sigma_rho_kg_m3": 60.0,
        "range_kg_m3": (440.0, 560.0),
        "source": "Literature range for dry cow dung cakes / composted manure",
    },
}


@dataclass(frozen=True)
class MassEstimate:
    """Physically valid mass estimate with propagated uncertainty."""

    available: bool
    volume_m3: float
    sigma_volume_m3: float
    density_kg_m3: float | None
    sigma_density_kg_m3: float | None
    density_source: str
    mass_kg: float | None
    sigma_mass_kg: float | None
    mass_interval_kg: tuple[float, float] | None
    tonnes: float | None
    relative_uncertainty_pct: float | None
    notes: list[str]


def calibrate_density_from_sample(sample_mass_kg: float, sample_volume_m3: float) -> tuple[float, float]:
    """Compute bulk density rho = m / V from a physical reference sample."""
    if sample_mass_kg <= 0 or sample_volume_m3 <= 0:
        raise ValueError("Sample mass (kg) and sample volume (m³) must both be positive.")
    rho = sample_mass_kg / sample_volume_m3
    # Assume ~5% combined balance + container measurement uncertainty on field sample
    sigma_rho = 0.05 * rho
    return round(rho, 2), round(sigma_rho, 2)


def compute_mass_and_uncertainty(
    volume_m3: float,
    relative_volume_uncertainty: float,
    density_condition: str = "semi_dry",
    custom_density_kg_m3: float | None = None,
    custom_sigma_density_kg_m3: float | None = None,
    sample_mass_kg: float | None = None,
    sample_volume_m3: float | None = None,
) -> MassEstimate:
    """Compute mass m = rho * V and propagate uncertainty:

        sigma_m / m = sqrt( (sigma_V / V)^2 + (sigma_rho / rho)^2 )
    """
    sigma_v = max(0.0, volume_m3 * relative_volume_uncertainty)
    notes: list[str] = []

    if density_condition == "unavailable":
        return MassEstimate(
            available=False,
            volume_m3=round(volume_m3, 6),
            sigma_volume_m3=round(sigma_v, 6),
            density_kg_m3=None,
            sigma_density_kg_m3=None,
            density_source="Unavailable (not provided)",
            mass_kg=None,
            sigma_mass_kg=None,
            mass_interval_kg=None,
            tonnes=None,
            relative_uncertainty_pct=round(relative_volume_uncertainty * 100.0, 1),
            notes=["Bulk density was not provided; reporting calibrated volume only without fabricating mass."],
        )

    if sample_mass_kg is not None and sample_volume_m3 is not None:
        rho, sigma_rho = calibrate_density_from_sample(sample_mass_kg, sample_volume_m3)
        source = f"Physical sample calibration ({sample_mass_kg:.2f} kg / {sample_volume_m3:.4f} m³)"
    elif custom_density_kg_m3 is not None and custom_density_kg_m3 > 0:
        rho = float(custom_density_kg_m3)
        sigma_rho = float(custom_sigma_density_kg_m3) if custom_sigma_density_kg_m3 is not None else 0.08 * rho
        source = "User-measured bulk density"
    elif density_condition in DENSITY_PRESETS:
        preset = DENSITY_PRESETS[density_condition]
        rho = float(preset["rho_kg_m3"])
        sigma_rho = float(preset["sigma_rho_kg_m3"])
        source = f"{preset['label']} — {preset['source']}"
        notes.append("Using validated condition density range (not directly weighed); enter measured density for higher accuracy.")
    else:
        return MassEstimate(
            available=False,
            volume_m3=round(volume_m3, 6),
            sigma_volume_m3=round(sigma_v, 6),
            density_kg_m3=None,
            sigma_density_kg_m3=None,
            density_source="Invalid or unknown density condition",
            mass_kg=None,
            sigma_mass_kg=None,
            mass_interval_kg=None,
            tonnes=None,
            relative_uncertainty_pct=round(relative_volume_uncertainty * 100.0, 1),
            notes=["Select a valid cow dung condition or enter a measured bulk density."],
        )

    mass_kg = rho * volume_m3
    rel_v = (sigma_v / volume_m3) if volume_m3 > 0 else 1.0
    rel_rho = (sigma_rho / rho) if rho > 0 else 0.0
    rel_m = math.sqrt(rel_v ** 2 + rel_rho ** 2)
    sigma_m = mass_kg * rel_m

    low_kg = max(0.0, mass_kg - sigma_m)
    high_kg = mass_kg + sigma_m

    return MassEstimate(
        available=True,
        volume_m3=round(volume_m3, 6),
        sigma_volume_m3=round(sigma_v, 6),
        density_kg_m3=round(rho, 2),
        sigma_density_kg_m3=round(sigma_rho, 2),
        density_source=source,
        mass_kg=round(mass_kg, 2),
        sigma_mass_kg=round(sigma_m, 2),
        mass_interval_kg=(round(low_kg, 2), round(high_kg, 2)),
        tonnes=round(mass_kg / 1000.0, 4),
        relative_uncertainty_pct=round(rel_m * 100.0, 1),
        notes=notes,
    )
