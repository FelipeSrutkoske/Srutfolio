"""Pre-bake the deterministic terrazzo ceramic textures for Mr. Bot.

Generates public/mr-bot-albedo.webp and public/mr-bot-bump.webp at 1024x512
matching the procedural Canvas2D texture previously baked on the main thread.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw


def mulberry32(seed: int):
    state = seed & 0xFFFFFFFF

    def rand() -> float:
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        t = state
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t = (t ^ (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF))) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0

    return rand


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return (int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16))


def bake_textures(output_dir: Path, width: int = 1024, height: int = 512) -> None:
    scale = width / 2048.0
    rand = mulberry32(20261121)

    albedo = Image.new("RGBA", (width, height), (243, 241, 236, 255))
    bump = Image.new("L", (width, height), 128)
    bump_draw = ImageDraw.Draw(bump)

    # Soft large-scale tonal mottling distributed uniformly over the sphere.
    mottle_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    for _ in range(260):
        z = rand() * 2.0 - 1.0
        lat = math.asin(z)
        lon = rand() * math.tau
        cx = (lon / math.tau) * width
        cy = (0.5 - lat / math.pi) * height
        r = (30.0 + rand() * 60.0) * scale
        stretch = min(1.0 / max(math.cos(lat), 0.08), 12.0)
        rx = max(1, int(round(r * stretch)))
        ry = max(1, int(round(r)))

        tone = (232, 228, 220) if rand() > 0.5 else (250, 249, 246)
        patch = Image.new("RGBA", (rx * 2, ry * 2), (0, 0, 0, 0))
        p_draw = ImageDraw.Draw(patch)
        # Layered ellipses emulate a soft radial gradient without heavy per-pixel loops.
        rings = 4
        for step in range(rings):
            frac = 1.0 - step / rings
            erx = max(1, int(round(rx * frac)))
            ery = max(1, int(round(ry * frac)))
            alpha = int(round(255 * 0.35 / rings))
            p_draw.ellipse(
                (rx - erx, ry - ery, rx + erx, ry + ery),
                fill=(tone[0], tone[1], tone[2], alpha),
            )

        for ox in (-width, 0, width):
            px = int(round(cx + ox - rx))
            py = int(round(cy - ry))
            if px + rx * 2 < 0 or px >= width:
                continue
            mottle_layer.alpha_composite(patch, dest=(px, py))

    albedo.alpha_composite(mottle_layer)

    # Terrazzo speckles with spherical latitude correction and seamless X wrap.
    speckle_colors = [
        hex_to_rgb("#8E8B86"),
        hex_to_rgb("#7A7772"),
        hex_to_rgb("#5F5C58"),
        hex_to_rgb("#A9A6A0"),
        hex_to_rgb("#45423F"),
        hex_to_rgb("#C99A1E"),  # rare mustard accent
    ]

    speckle_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    speckle_draw = ImageDraw.Draw(speckle_layer)

    for _ in range(9000):
        z = rand() * 2.0 - 1.0
        lat = math.asin(z)
        lon = rand() * math.tau
        cx = (lon / math.tau) * width
        cy = (0.5 - lat / math.pi) * height
        big = rand() > 0.93
        r = (1.8 + rand() * 1.6 if big else 0.6 + rand() * 1.3) * scale
        stretch = min(1.0 / max(math.cos(lat), 0.02), 60.0)
        pick = rand()
        color = speckle_colors[5] if pick > 0.985 else speckle_colors[int(rand() * 5)]
        rot = rand() * math.pi
        aspect = 0.7 + rand() * 0.6
        alpha = int(round((0.7 + rand() * 0.3) * 255))

        cos_r = math.cos(rot)
        sin_r = math.sin(rot)
        rx_raw = r * stretch
        ry_raw = r * aspect

        # Build rotated ellipse polygon (fast and handles arbitrary angles cleanly).
        segments = 8 if big else 6
        pts = []
        for s in range(segments):
            theta = (s / segments) * math.tau
            lx = r * math.cos(theta)
            ly = r * aspect * math.sin(theta)
            px = (lx * cos_r - ly * sin_r) * stretch
            py = lx * sin_r + ly * cos_r
            pts.append((px, py))

        for ox in (-width, 0, width):
            ox_x = cx + ox
            if ox_x + rx_raw < 0 or ox_x - rx_raw > width:
                continue
            speckle_draw.polygon(
                [(ox_x + px, cy + py) for px, py in pts],
                fill=(color[0], color[1], color[2], alpha),
            )
            if big:
                brx = r * 1.1 * stretch
                bry = max(ry_raw, r * 1.1)
                bump_draw.ellipse(
                    (ox_x - brx, cy - bry, ox_x + brx, cy + bry),
                    fill=106,
                )

    albedo.alpha_composite(speckle_layer)
    albedo_rgb = albedo.convert("RGB")

    output_dir.mkdir(parents=True, exist_ok=True)
    albedo_path = output_dir / "mr-bot-albedo.webp"
    bump_path = output_dir / "mr-bot-bump.webp"

    albedo_rgb.save(albedo_path, format="WEBP", quality=86, method=6)
    bump.save(bump_path, format="WEBP", quality=85, method=6)

    print(f"Wrote {albedo_path} ({albedo_path.stat().st_size / 1024:.1f} KB)")
    print(f"Wrote {bump_path} ({bump_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    bake_textures(Path(__file__).resolve().parents[1] / "public")
