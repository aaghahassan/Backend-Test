from PIL import Image, ImageFilter
import numpy as np
from pathlib import Path
from collections import deque

SRC = Path("public/assets/images/finishes")
RAW = SRC / "_raw"
TARGET_W, TARGET_H = 800, 1200
FILES = ["obsidian.png", "porcelain.png", "jade.png", "moonstone.png"]


def remove_bg(img: Image.Image) -> Image.Image:
    """Edge-flood background removal — keeps light phone bodies intact."""
    img = img.convert("RGBA")
    arr = np.array(img).astype(np.float32)
    h, w = arr.shape[:2]
    rgb = arr[:, :, :3]

    corners = np.stack(
        [
            rgb[2, 2],
            rgb[2, w - 3],
            rgb[h - 3, 2],
            rgb[h - 3, w - 3],
            rgb[0, w // 2],
            rgb[h - 1, w // 2],
            rgb[h // 2, 0],
            rgb[h // 2, w - 1],
        ]
    )
    bg = np.median(corners, axis=0)
    dist = np.linalg.norm(rgb - bg, axis=2)

    # Tight seed for flood; slightly looser for growth
    seed_thr = 18.0
    grow_thr = 36.0
    # Porcelain-like: cream body is farther; allow a bit more grow room on dark bgs
    if bg.mean() < 40:
        seed_thr, grow_thr = 22.0, 48.0

    near_seed = dist < seed_thr
    near_grow = dist < grow_thr

    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    def try_seed(y, x):
        if near_seed[y, x] and not visited[y, x]:
            visited[y, x] = True
            q.append((y, x))

    for x in range(w):
        try_seed(0, x)
        try_seed(h - 1, x)
    for y in range(h):
        try_seed(y, 0)
        try_seed(y, w - 1)

    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and near_grow[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Soften mask edge
    mask_img = Image.fromarray((~visited).astype(np.uint8) * 255, mode="L")
    mask_img = mask_img.filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha = np.array(mask_img).astype(np.float32) / 255.0

    # Keep original alpha if already present (e.g. jade)
    orig_a = arr[:, :, 3] / 255.0
    alpha = alpha * orig_a
    alpha[alpha < 0.05] = 0.0

    out = arr.copy()
    out[:, :, 3] = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    transparent = out[:, :, 3] == 0
    out[transparent, 0:3] = 0
    return Image.fromarray(out.astype(np.uint8), "RGBA")


def content_bbox(img: Image.Image):
    alpha = np.array(img.split()[-1])
    ys, xs = np.where(alpha > 12)
    if len(xs) == 0:
        return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def normalize_set(images: dict) -> dict:
    """Same canvas size; phones scaled to the same max height within padding."""
    bboxes = {k: content_bbox(v) for k, v in images.items()}
    heights = []
    widths = []
    for k, box in bboxes.items():
        if not box:
            continue
        l, t, r, b = box
        heights.append(b - t)
        widths.append(r - l)

    # Target phone height ~ 84% of canvas
    phone_h = int(TARGET_H * 0.84)
    results = {}
    for name, img in images.items():
        box = bboxes[name]
        canvas = Image.new("RGBA", (TARGET_W, TARGET_H), (0, 0, 0, 0))
        if not box:
            results[name] = canvas
            continue
        cropped = img.crop(box)
        cw, ch = cropped.size
        scale = phone_h / ch
        nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
        # Cap width if somehow too wide
        if nw > int(TARGET_W * 0.72):
            scale = (TARGET_W * 0.72) / cw
            nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
        resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
        ox = (TARGET_W - nw) // 2
        oy = (TARGET_H - nh) // 2
        canvas.paste(resized, (ox, oy), resized)
        results[name] = canvas
    return results


def main():
    cutouts = {}
    for name in FILES:
        src = RAW / name if (RAW / name).exists() else SRC / name
        print(f"Cutout {name} from {src}...")
        cutouts[name] = remove_bg(Image.open(src))

    finals = normalize_set(cutouts)
    for name, im in finals.items():
        out = SRC / name
        im.save(out, "PNG", optimize=True)
        a = np.array(im)
        box = content_bbox(im)
        print(f"  {name}: canvas={im.size}, content={box}, opaque={(a[:, :, 3] > 10).sum()}")
    print("Done")


if __name__ == "__main__":
    main()
