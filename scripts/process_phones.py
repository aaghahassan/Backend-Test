from PIL import Image, ImageFilter
import numpy as np
from pathlib import Path
from collections import deque

SRC = Path("public/assets/images/phones")
RAW = SRC / "_raw"
TARGET_W, TARGET_H = 800, 1200
FILES = [
    "pixel-10.png",
    "pixel-10a.png",
    "pixel-10-pro.png",
    "pixel-10-pro-xl.png",
    "pixel-10-pro-xl-fold.png",
    "pixel-11.png",
    "pixel-11-pink.png",
    "pixel-11-pro.png",
    "pixel-11-fold.png",
]


def remove_bg(img: Image.Image) -> Image.Image:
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

    seed_thr, grow_thr = 18.0, 36.0
    if bg.mean() < 40:
        seed_thr, grow_thr = 22.0, 50.0
    elif bg.mean() > 230:
        seed_thr, grow_thr = 16.0, 34.0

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

    mask_img = Image.fromarray((~visited).astype(np.uint8) * 255, mode="L")
    mask_img = mask_img.filter(ImageFilter.GaussianBlur(radius=1.1))
    alpha = np.array(mask_img).astype(np.float32) / 255.0
    alpha *= arr[:, :, 3] / 255.0
    alpha[alpha < 0.05] = 0.0

    out = arr.copy()
    out[:, :, 3] = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    out[out[:, :, 3] == 0, 0:3] = 0
    return Image.fromarray(out.astype(np.uint8), "RGBA")


def content_bbox(img: Image.Image):
    alpha = np.array(img.split()[-1])
    ys, xs = np.where(alpha > 12)
    if len(xs) == 0:
        return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def fit(img: Image.Image) -> Image.Image:
    box = content_bbox(img)
    canvas = Image.new("RGBA", (TARGET_W, TARGET_H), (0, 0, 0, 0))
    if not box:
        return canvas
    cropped = img.crop(box)
    cw, ch = cropped.size
    phone_h = int(TARGET_H * 0.84)
    scale = phone_h / ch
    nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    if nw > int(TARGET_W * 0.85):
        scale = (TARGET_W * 0.85) / cw
        nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas.paste(resized, ((TARGET_W - nw) // 2, (TARGET_H - nh) // 2), resized)
    return canvas


def main():
    for name in FILES:
        src = RAW / name if (RAW / name).exists() else SRC / name
        print(f"Processing {name}...")
        final = fit(remove_bg(Image.open(src)))
        final.save(SRC / name, "PNG", optimize=True)
        a = np.array(final)
        print(f"  -> {final.size}, opaque={(a[:, :, 3] > 10).sum()}")
    print("Done")


if __name__ == "__main__":
    main()
