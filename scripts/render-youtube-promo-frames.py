from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
import numpy as np

ROOT = Path.cwd()
STORE = ROOT / "chrome-extension" / "store-assets"
VIDEO = STORE / "video"
FRAMES = VIDEO / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)

W, H = 1920, 1080
FPS = 15
DURATION = 20
COUNT = FPS * DURATION


def font(size, bold=False):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Helvetica Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Helvetica.ttf",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            pass
    return ImageFont.load_default()


FONT = {
    "title": font(100, True),
    "h1": font(78, True),
    "body": font(36, True),
    "body_regular": font(34, False),
    "small": font(24, True),
    "chip": font(22, True),
}


icon = Image.open(STORE / "store-icon-128.png").convert("RGBA")
upload = Image.open(STORE / "screenshots" / "01-upload-screen.png").convert("RGB")
editor = Image.open(STORE / "screenshots" / "02-editor-workspace.png").convert("RGB")
annotate = Image.open(STORE / "screenshots" / "03-annotation-tools.png").convert("RGB")

yy, xx = np.mgrid[0:H, 0:W]
diagonal = ((xx / (W - 1)) + (yy / (H - 1))) / 2
start = np.array([29, 78, 216], dtype=np.float32)
end = np.array([20, 184, 166], dtype=np.float32)
BASE_GRADIENT = (start * (1 - diagonal[..., None]) + end * diagonal[..., None]).astype(np.uint8)


def ease(v):
    v = max(0, min(1, v))
    if v < 0.5:
        return 4 * v * v * v
    return 1 - pow(-2 * v + 2, 3) / 2


def lerp(a, b, t):
    return a + (b - a) * t


def background(t):
    img = Image.fromarray(BASE_GRADIENT, "RGB")
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for x in range(int(-80 + (t * 12) % 56), W, 56):
        draw.line((x, 0, x, H), fill=(255, 255, 255, 24), width=1)
    for y in range(int(-80 + (t * 10) % 56), H, 56):
        draw.line((0, y, W, y), fill=(255, 255, 255, 24), width=1)
    draw.ellipse((-250, -340, 620, 520), fill=(255, 255, 255, 34))
    draw.ellipse((1320, 520, 2240, 1440), fill=(15, 23, 42, 45))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def paste_shadow(base, item, xy, radius=34, offset=28, alpha=110):
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    mask = Image.new("L", item.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, item.size[0], item.size[1]), radius=radius, fill=alpha)
    shadow.paste((15, 23, 42, alpha), (xy[0], xy[1] + offset), mask)
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    base.alpha_composite(shadow)
    base.alpha_composite(item, xy)


def screenshot_card(base, image, x, y, width, alpha=255):
    height = int(width * image.height / image.width)
    shot = image.resize((width, height), Image.Resampling.LANCZOS).convert("RGBA")
    if alpha < 255:
        shot.putalpha(alpha)
    canvas = Image.new("RGBA", (width, height), (255, 255, 255, alpha))
    canvas.alpha_composite(shot)
    paste_shadow(base, canvas, (int(x), int(y)), radius=36, offset=26, alpha=int(alpha * 0.42))


def draw_text(draw, text, xy, fnt, fill=(255, 255, 255, 255), max_width=None):
    draw.text(xy, text, font=fnt, fill=fill)


def wrap_text(draw, text, x, y, max_width, fnt, fill, line_height):
    words = text.split()
    line = ""
    for word in words:
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=fnt) > max_width and line:
            draw.text((x, y), line, font=fnt, fill=fill)
            y += line_height
            line = word
        else:
            line = test
    if line:
        draw.text((x, y), line, font=fnt, fill=fill)


def pill(draw, label, x, y, w):
    rounded(draw, (x, y, x + w, y + 58), 29, (255, 255, 255, 42))
    draw.text((x + 24, y + 16), label, font=FONT["chip"], fill=(255, 255, 255, 255))


def frame_at(frame):
    t = frame / FPS
    img = background(t)
    draw = ImageDraw.Draw(img)

    if t < 4.5:
        p = ease(t / 1.0)
        icon_stage = Image.new("RGBA", (330, 330), (0, 0, 0, 0))
        stage_draw = ImageDraw.Draw(icon_stage)
        rounded(stage_draw, (0, 0, 330, 330), 74, (255, 255, 255, int(48 * p)))
        big_icon = icon.resize((230, 230), Image.Resampling.LANCZOS)
        icon_stage.alpha_composite(big_icon, (50, 50))
        img.alpha_composite(icon_stage, (260, int(290 - 60 * (1 - p))))
        draw.rounded_rectangle((680, 250, 930, 304), radius=27, fill=(255, 255, 255, int(42 * p)))
        draw.text((712, 265), "Chrome Extension", font=FONT["small"], fill=(255, 255, 255, int(255 * p)))
        draw.text((680, 420), "FreePDFEditor", font=FONT["title"], fill=(255, 255, 255, int(255 * p)))
        wrap_text(draw, "Edit, annotate, merge, split, and download PDF files locally in Chrome.", 685, 500, 850, FONT["body"], (255, 255, 255, int(235 * p)), 50)
    elif t < 9:
        p = ease((t - 4.5) / 1.0)
        screenshot_card(img, upload, int(150 - 80 * (1 - p)), 175, 830, int(255 * p))
        draw.text((1065, 300), "Start with any PDF", font=FONT["h1"], fill=(255, 255, 255, int(255 * p)))
        wrap_text(draw, "Drop a file into the editor. No account, no watermark, no server upload.", 1070, 390, 620, FONT["body_regular"], (255, 255, 255, int(235 * p)), 46)
        pill(draw, "Private by design", 1070, 535, 245)
        pill(draw, "Up to 100 MB", 1338, 535, 215)
    elif t < 14:
        p = ease((t - 9) / 1.0)
        screenshot_card(img, editor, 110, 155, 970, int(255 * p))
        draw.text((1160, 285), "Edit fast", font=FONT["h1"], fill=(255, 255, 255, int(255 * p)))
        wrap_text(draw, "Use the toolbar to add text, signatures, shapes, comments, images, and page numbers.", 1165, 380, 600, FONT["body_regular"], (255, 255, 255, int(235 * p)), 46)
        pill(draw, "Toolbar", 1165, 555, 150)
        pill(draw, "Download", 1338, 555, 175)
    elif t < 18:
        p = ease((t - 14) / 1.0)
        screenshot_card(img, annotate, int(110 - 65 * (1 - p)), 155, 970, int(255 * p))
        draw.text((1160, 285), "Annotate clearly", font=FONT["h1"], fill=(255, 255, 255, int(255 * p)))
        wrap_text(draw, "Highlight important text, add notes, and export the finished PDF from the browser.", 1165, 380, 610, FONT["body_regular"], (255, 255, 255, int(235 * p)), 46)
        pill(draw, "Highlights", 1165, 555, 175)
        pill(draw, "Text notes", 1370, 555, 180)
    else:
        p = ease((t - 18) / 0.8)
        img.alpha_composite(icon.resize((170, 170), Image.Resampling.LANCZOS), (255, 350))
        draw.text((490, 408), "FreePDFEditor", font=FONT["title"], fill=(255, 255, 255, int(255 * p)))
        wrap_text(draw, "Install the Chrome extension and edit PDFs locally.", 498, 500, 850, FONT["body"], (255, 255, 255, int(235 * p)), 50)
        rounded(draw, (500, 625, 880, 695), 35, (255, 255, 255, int(255 * p)))
        draw.text((542, 644), "Available for Chrome", font=FONT["small"], fill=(29, 78, 216, int(255 * p)))

    return img.convert("RGB")


for i in range(COUNT):
    frame = frame_at(i)
    frame.save(FRAMES / f"frame_{i:04d}.jpg", quality=92, subsampling=0)

print(FRAMES)
print(COUNT)
