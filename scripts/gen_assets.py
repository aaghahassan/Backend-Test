from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os, math, random

random.seed(42)
img_dir = os.path.join("public", "assets", "images")
os.makedirs(img_dir, exist_ok=True)

def grad(size, c1, c2, vertical=True):
    w, h = size
    im = Image.new("RGB", size)
    d = ImageDraw.Draw(im)
    for i in range(h if vertical else w):
        t = i / max(1, (h if vertical else w) - 1)
        col = tuple(int(c1[j] + (c2[j] - c1[j]) * t) for j in range(3))
        if vertical:
            d.line([(0, i), (w, i)], fill=col)
        else:
            d.line([(i, 0), (i, h)], fill=col)
    return im

def soft_circle(draw, xy, fill, blur=0):
    draw.ellipse(xy, fill=fill)

# --- Screen wallpapers ---
wallpapers = {
    "obsidian": ((6, 8, 14), (66, 133, 244), (52, 168, 83), (251, 188, 4)),
    "porcelain": ((16, 18, 26), (234, 67, 53), (66, 133, 244), (255, 255, 255)),
    "jade": ((8, 16, 14), (52, 168, 83), (66, 133, 244), (232, 240, 232)),
    "moonstone": ((12, 14, 20), (168, 176, 184), (66, 133, 244), (234, 67, 53)),
}
for name, (bg, a, b, c) in wallpapers.items():
    im = Image.new("RGB", (900, 1950), bg)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([80, 110, 820, 180], 24, fill=(28, 32, 42))
    d.rounded_rectangle([80, 230, 430, 620], 40, fill=a)
    d.rounded_rectangle([470, 230, 820, 620], 40, fill=(34, 38, 50))
    d.rounded_rectangle([80, 660, 820, 980], 40, fill=(32, 36, 48))
    d.ellipse([140, 720, 320, 900], fill=b)
    d.rounded_rectangle([80, 1020, 430, 1400], 40, fill=c if name != "porcelain" else (60, 64, 78))
    d.rounded_rectangle([470, 1020, 820, 1400], 40, fill=(40, 44, 56))
    d.rounded_rectangle([200, 1750, 700, 1860], 44, fill=(30, 34, 44))
    for i, col in enumerate([a, b, c, (255, 255, 255)]):
        x = 250 + i * 100
        d.rounded_rectangle([x, 1775, x + 70, 1835], 18, fill=col)
    im.save(os.path.join(img_dir, f"{name}.jpg"), quality=94)

# --- Hero still / poster ---
hero = grad((1920, 1080), (5, 6, 10), (20, 28, 40))
d = ImageDraw.Draw(hero)
# phone silhouette
d.rounded_rectangle([780, 120, 1140, 960], 48, fill=(28, 30, 34))
d.rounded_rectangle([800, 150, 1120, 930], 36, fill=(8, 10, 14))
d.rounded_rectangle([810, 170, 1110, 280], 28, fill=(70, 90, 100))
d.ellipse([860, 195, 930, 265], fill=(15, 18, 22))
d.ellipse([960, 195, 1030, 265], fill=(15, 18, 22))
d.ellipse([1045, 210, 1090, 255], fill=(20, 24, 28))
hero = hero.filter(ImageFilter.GaussianBlur(0.4))
hero.save(os.path.join(img_dir, "hero-poster.jpg"), quality=92)

# --- Camera feature cards ---
cams = [
    ("cam-night.jpg", (8, 10, 28), (120, 140, 255), "Night Sight"),
    ("cam-zoom.jpg", (18, 12, 8), (255, 170, 80), "100x Zoom"),
    ("cam-video.jpg", (8, 18, 16), (80, 220, 160), "Video Boost"),
    ("cam-portrait.jpg", (22, 10, 18), (255, 120, 160), "50MP Portrait"),
]
for fname, base, accent, label in cams:
    im = grad((1400, 1000), base, tuple(max(0, c - 8) for c in base))
    d = ImageDraw.Draw(im)
    d.ellipse([400, 150, 1000, 750], outline=accent, width=6)
    d.ellipse([520, 270, 880, 630], fill=accent)
    d.rounded_rectangle([80, 820, 520, 920], 28, fill=(0, 0, 0, ))
    # label bar
    d.rounded_rectangle([60, 860, 480, 940], 20, fill=(0, 0, 0))
    im.save(os.path.join(img_dir, fname), quality=92)

# --- Lifestyle / design bands ---
for i, (c1, c2, name) in enumerate([
    ((10, 12, 16), (66, 133, 244), "life-1.jpg"),
    ((14, 20, 18), (90, 140, 120), "life-2.jpg"),
    ((20, 18, 16), (200, 180, 150), "life-3.jpg"),
    ((12, 12, 20), (140, 120, 255), "life-4.jpg"),
]):
    im = grad((1600, 1100), c1, c2, vertical=False)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([900, 180, 1450, 980], 60, fill=(20, 22, 26))
    d.rounded_rectangle([930, 220, 1420, 940], 46, fill=(8, 10, 14))
    d.rounded_rectangle([950, 250, 1400, 360], 30, fill=c2)
    im.save(os.path.join(img_dir, name), quality=92)

# --- Colorway product cards ---
colors = {
    "color-obsidian.jpg": (30, 30, 32),
    "color-porcelain.jpg": (232, 228, 220),
    "color-jade.jpg": (90, 122, 110),
    "color-moonstone.jpg": (168, 176, 184),
}
for fname, col in colors.items():
    im = grad((1000, 1200), (8, 8, 10), (18, 18, 22))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([280, 120, 720, 1080], 70, fill=col)
    d.rounded_rectangle([300, 160, 700, 280], 36, fill=tuple(max(0, c - 25) for c in col))
    d.ellipse([360, 185, 440, 265], fill=(18, 18, 20))
    d.ellipse([470, 185, 550, 265], fill=(18, 18, 20))
    d.ellipse([580, 200, 640, 260], fill=(24, 24, 28))
    im.save(os.path.join(img_dir, fname), quality=93)

# --- Gemini / AI panel ---
ai = grad((1600, 900), (6, 8, 20), (30, 20, 50))
d = ImageDraw.Draw(ai)
for n in range(18):
    x = 200 + (n % 6) * 200
    y = 150 + (n // 6) * 220
    d.ellipse([x, y, x + 90, y + 90], fill=(66, 133, 244) if n % 3 == 0 else (120, 80, 200))
ai = ai.filter(ImageFilter.GaussianBlur(8))
d2 = ImageDraw.Draw(ai)
d2.rounded_rectangle([480, 300, 1120, 600], 40, fill=(10, 12, 24))
ai.save(os.path.join(img_dir, "gemini-panel.jpg"), quality=92)

# --- Tensor chip ---
chip = Image.new("RGB", (640, 640), (6, 8, 12))
dc = ImageDraw.Draw(chip)
dc.rounded_rectangle([120, 120, 520, 520], 36, fill=(28, 32, 42), outline=(66, 133, 244), width=5)
for i in range(12):
    y = 140 + i * 30
    dc.line([60, y, 120, y], fill=(90, 160, 255), width=3)
    dc.line([520, y, 580, y], fill=(90, 160, 255), width=3)
    x = 140 + i * 30
    dc.line([x, 60, x, 120], fill=(90, 160, 255), width=3)
    dc.line([x, 520, x, 580], fill=(90, 160, 255), width=3)
dc.rounded_rectangle([220, 220, 420, 420], 22, fill=(48, 54, 70))
dc.rounded_rectangle([260, 290, 380, 350], 10, fill=(66, 133, 244))
chip.save(os.path.join(img_dir, "tensor-chip.jpg"), quality=95)

# explore
for i, (base, accent) in enumerate([((10, 12, 16), (66, 133, 244)), ((16, 22, 20), (90, 140, 120))]):
    im = grad((1400, 1800), base, tuple(min(255, c + 20) for c in base))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([250, 400, 1150, 820], 70, fill=accent)
    d.ellipse([420, 500, 580, 660], fill=(12, 14, 18))
    d.ellipse([640, 500, 800, 660], fill=(12, 14, 18))
    d.ellipse([860, 530, 980, 650], fill=(18, 20, 24))
    d.rounded_rectangle([320, 980, 1080, 1500], 80, outline=accent, width=5)
    im.save(os.path.join(img_dir, f"explore-pixel{i+1}.jpg"), quality=92)

print("assets ready")
