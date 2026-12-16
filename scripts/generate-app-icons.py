#!/usr/bin/env python3
"""Generate platform-ready launcher icons from the complete Shahane wordmark.

The complete supplied logo is preserved: crown/face emblem, Persian wordmark,
Latin wordmark and bottom waves. Only transparent outer margins are trimmed.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SOURCE = ASSETS / "file_00000000e49c821082584b4b29236edd.png"
APP_ICON = ASSETS / "app-icon.png"
ANDROID_FOREGROUND = ASSETS / "adaptive-icon-foreground.png"

def main():
    if not SOURCE.exists():
        raise SystemExit(f"Missing source logo: {SOURCE}")

    logo = Image.open(SOURCE).convert("RGBA")
    bounds = logo.getbbox()
    if bounds:
        logo = logo.crop(bounds)

    # iOS / legacy launcher icon: full square canvas, no pre-rounded corners.
    # Fit the entire logo (including both wordmarks and waves) without cropping.
    canvas = Image.new("RGBA", (1024, 1024), "#FFFFFF")
    art = logo.copy()
    art.thumbnail((900, 970), Image.Resampling.LANCZOS)
    canvas.alpha_composite(art, ((1024 - art.width) // 2, (1024 - art.height) // 2))
    canvas.convert("RGB").save(APP_ICON, format="PNG", optimize=True)

    # Android adaptive foreground: preserve the complete logo within the safe zone.
    foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    art = logo.copy()
    art.thumbnail((286, 308), Image.Resampling.LANCZOS)
    foreground.alpha_composite(art, ((432 - art.width) // 2, (432 - art.height) // 2))
    foreground.save(ANDROID_FOREGROUND, format="PNG", optimize=True)

    print(f"Generated {APP_ICON.relative_to(ROOT)}")
    print(f"Generated {ANDROID_FOREGROUND.relative_to(ROOT)}")

if __name__ == "__main__":
    main()
