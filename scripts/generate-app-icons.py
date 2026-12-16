#!/usr/bin/env python3
"""Generate platform-ready Shahane launcher artwork from the existing brand logo.

Only the emblem is used; the Persian/Latin wordmark is intentionally excluded.
The source logo and all application screens remain unchanged.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SOURCE = ASSETS / "logo.png"
APP_ICON = ASSETS / "app-icon.png"
ANDROID_FOREGROUND = ASSETS / "adaptive-icon-foreground.png"

def main():
    if not SOURCE.exists():
        raise SystemExit(f"Missing source logo: {SOURCE}")

    logo = Image.open(SOURCE).convert("RGBA")
    w, h = logo.size

    # The original Shahane mark sits in the upper portion of logo.png.
    # This square crop keeps the crown/face emblem and excludes the wordmark.
    side = int(min(w * 0.60, h * 0.60))
    cx = w / 2
    top = int(h * 0.02)
    crop_box = (
        int(cx - side / 2),
        top,
        int(cx + side / 2),
        top + side,
    )
    emblem = logo.crop(crop_box)

    # iOS / legacy launcher icon: full square canvas, no pre-rounded corners.
    canvas = Image.new("RGBA", (1024, 1024), "#FFFFFF")
    art = emblem.copy()
    art.thumbnail((920, 920), Image.Resampling.LANCZOS)
    canvas.alpha_composite(art, ((1024 - art.width) // 2, (1024 - art.height) // 2))
    canvas.convert("RGB").save(APP_ICON, format="PNG", optimize=True)

    # Android adaptive foreground: transparent artwork inside the safe zone.
    foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    art = emblem.copy()
    art.thumbnail((326, 326), Image.Resampling.LANCZOS)
    foreground.alpha_composite(art, ((432 - art.width) // 2, (432 - art.height) // 2))
    foreground.save(ANDROID_FOREGROUND, format="PNG", optimize=True)

    print(f"Generated {APP_ICON.relative_to(ROOT)}")
    print(f"Generated {ANDROID_FOREGROUND.relative_to(ROOT)}")

if __name__ == "__main__":
    main()
