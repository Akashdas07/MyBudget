"""Build iOS and Android launcher assets from src/assets/mybudget-app-icon.png."""

import json
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src/assets/mybudget-app-icon.png"
ANDROID = ROOT / "android/app/src/main/res"
IOS_ICONS = ROOT / "ios/MyBudget/Images.xcassets/AppIcon.appiconset"


def scaled(master: Image.Image, size: int) -> Image.Image:
    return master.resize((size, size), Image.Resampling.LANCZOS)


def circle_mask(size: int) -> Image.Image:
    # Draw the mask larger and downsample so the legacy round icon has a smooth edge.
    oversample = 4
    mask = Image.new("L", (size * oversample, size * oversample), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * oversample - 1, size * oversample - 1), fill=255)
    return mask.resize((size, size), Image.Resampling.LANCZOS)


master = Image.open(SOURCE).convert("RGB")
if master.width != master.height:
    raise ValueError("App icon source must be square")

for density, size in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
    folder = ANDROID / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    icon = scaled(master, size)
    icon.save(folder / "ic_launcher.png", optimize=True)
    round_icon = icon.convert("RGBA")
    round_icon.putalpha(circle_mask(size))
    round_icon.save(folder / "ic_launcher_round.png", optimize=True)

# The complete artwork fits Android's adaptive icon safe area: the wallet is
# centered well inside the launcher mask, while its gradient fills the shape.
foreground = ANDROID / "drawable-nodpi"
foreground.mkdir(parents=True, exist_ok=True)
scaled(master, 432).save(foreground / "mybudget_adaptive_icon.png", optimize=True)

contents_path = IOS_ICONS / "Contents.json"
contents = json.loads(contents_path.read_text())
for entry in contents["images"]:
    size = round(float(entry["size"].split("x")[0]) * int(entry["scale"][0]))
    filename = f"icon-{size}.png"
    scaled(master, size).save(IOS_ICONS / filename, optimize=True)
    entry["filename"] = filename
contents_path.write_text(json.dumps(contents, indent=2) + "\n")
