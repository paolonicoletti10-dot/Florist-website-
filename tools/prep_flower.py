"""Turn Paolo's flower frames into scroll-ready WebP frames with alpha.

- Per frame, the background colour is measured on the border and the whole
  frame is shifted so that background lands exactly on the page coral; this
  also removes the slow colour drift of the source.
- A soft key on the distance from the coral gives the alpha at the flower's
  outline. Inside the outline (closed over small gaps and with its holes
  filled) the flower is solid: some petals are the colour of the source's
  background, and a key alone would leave them see-through, which shows on
  any background but that coral. Colours are un-premultiplied against the
  final alpha, so the flower looks exactly as in the source.
- The stem fades out towards the bottom edge instead of being cut.
- The sequence is re-timed so equal scroll gives about equal visual change,
  with a light ease at both ends.
- The heart of the flower is tinted towards the brand lilac, keeping its
  light and shade, fading to the original coral towards the outer petals.
- The flower casts a soft shadow on the wall behind it (a close contact
  shadow and a wider one further off, light from above), baked into the
  frames so it costs nothing on the page and follows the flower as it opens.
  It is near-black plum, so it reads on the problem's dark wall.
Usage: prep_flower.py SRC_DIR OUT_DIR COUNT SIZE[,SIZE...] [TINT] [SHADOW]
(the site's frames: 72 frames, sizes 960,600,320, tint 0.5, shadow 1;
 320 is the set of small proxies)
"""
import glob, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out, count = sys.argv[1], sys.argv[2], int(sys.argv[3])
sizes = [int(s) for s in sys.argv[4].split(",")]
TINT = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
SHADOW = float(sys.argv[6]) if len(sys.argv) > 6 else 0.0
SHADE = np.array([0x12, 0x07, 0x0e], dtype=np.float32)
# A touch richer than the palette lilac (#cdc1db), so the heart reads
# lilac-pink rather than grey once it keeps the petals' light and shade.
LILAC = np.array([0xd6, 0xa6, 0xd6], dtype=np.float32)
LUMA = np.array([.2126, .7152, .0722], dtype=np.float32)
PAGE = np.array([0xe8, 0x7c, 0x61], dtype=np.float32)
D0, D1 = 7.0, 22.0

files = sorted(glob.glob(os.path.join(src, "frame_*.jpg")))
frames = [np.asarray(Image.open(f).convert("RGB"), dtype=np.float32) for f in files]
N = len(frames); H, W, _ = frames[0].shape

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

# Re-timing, measured on blurred small greyscale so noise does not count.
small = [np.asarray(Image.fromarray(f.astype(np.uint8)).convert("L").resize((160, 160), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32) for f in frames]
diffs = np.array([np.abs(small[i + 1] - small[i]).mean() for i in range(N - 1)])
cum = np.concatenate([[0], np.cumsum(diffs)]); cum /= cum[-1]
t = np.linspace(0, 1, count)
target = .65 * t + .35 * (t * t * (3 - 2 * t))
pick = [int(np.argmin(np.abs(cum - c))) for c in target]
pick[0], pick[-1] = 0, N - 1
print("picked source frames:", [p + 1 for p in pick])
print("repeats:", count - len(set(pick)))

# The heart of the flower: where the petals meet, a little below the middle
# of the head (the rows wider than the stem). Smoothed over the sequence so
# the tint does not wander from frame to frame.
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def heart(alpha):
    m = alpha > .5
    rows = np.where(m.sum(1) > W * .07)[0]
    top, bottom = rows.min(), rows.max()
    head = m & (YY <= bottom)
    cx = XX[head].mean()
    return np.array([cx, top + (bottom - top) * .66, np.sqrt(head.sum() / np.pi)])
def rough_alpha(f):
    border = np.concatenate([f[:12].reshape(-1, 3), f[:, :12].reshape(-1, 3), f[:, -12:].reshape(-1, 3)])
    return smooth(D0, D1, np.linalg.norm(f - np.median(border, 0), axis=2))
hearts = np.array([heart(rough_alpha(frames[i])) for i in pick])
k = 5
hearts = np.array([hearts[max(0, j - k):j + k + 1].mean(0) for j in range(len(hearts))])
cur = {"j": 0}
def tint(rgb, alpha):
    cx, cy, r = hearts[cur["j"]]
    d = np.hypot(XX - cx, YY - cy) / (r * 1.05)
    w = (TINT * (1 - smooth(0.0, 1.0, d)))[..., None]
    lum = (rgb * LUMA).sum(2, keepdims=True)
    target = np.clip(LILAC * lum / (LILAC * LUMA).sum(), 0, 255)
    return rgb + (target - rgb) * w

# The flower's outline with its holes filled: where a petal was the colour
# of the old background the key left it see-through, and a shadow must not
# show through there.
def silhouette(alpha):
    m = np.pad((alpha > .35).astype(np.uint8) * 255, 1)
    im = Image.frombytes("L", (m.shape[1], m.shape[0]), m.tobytes())
    ImageDraw.floodfill(im, (0, 0), 128)  # everything reachable from outside
    holes = np.array(im)[1:-1, 1:-1] == 0
    return np.maximum(alpha, holes.astype(np.float32))

def grow(mask, r):
    """Dilate (r > 0) or erode (r < 0) a boolean mask by |r| pixels."""
    im = Image.fromarray(mask.astype(np.uint8) * 255)
    im = im.filter((ImageFilter.MaxFilter if r > 0 else ImageFilter.MinFilter)(2 * abs(r) + 1))
    return np.asarray(im) > 127

def soft(mask, sigma):
    im = Image.fromarray(mask.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(sigma))
    return np.asarray(im, dtype=np.float32) / 255

# The solid flower: the keyed shape, closed over gaps of up to 2 * CLOSE
# pixels in its outline, with everything the outside cannot reach filled.
CLOSE = 4
def solid(alpha):
    m = np.pad(grow(alpha > .3, CLOSE).astype(np.uint8) * 255, 1)
    im = Image.frombytes("L", (m.shape[1], m.shape[0]), m.tobytes())
    ImageDraw.floodfill(im, (0, 0), 128)
    inside = np.array(im)[1:-1, 1:-1] != 128
    return grow(inside, -CLOSE)

def cast(sil):
    src = Image.fromarray((sil * 255).astype(np.uint8))
    def layer(dx, dy, sigma, strength):
        moved = Image.new("L", src.size, 0)
        moved.paste(src, (dx, dy))
        return np.asarray(moved.filter(ImageFilter.GaussianBlur(sigma)), dtype=np.float32) / 255 * strength * SHADOW
    near, far = layer(3, 10, 5, .3), layer(10, 34, 20, .26)
    return (1 - (1 - near) * (1 - far)) * (1 - sil)  # nothing behind the flower itself

fade = smooth(H * .985, H * .80, np.arange(H, dtype=np.float32))[:, None]  # 1 above 80%, 0 at the bottom edge
for size in sizes:
    os.makedirs(os.path.join(out, str(size)), exist_ok=True)
total = {s: 0 for s in sizes}
for j, i in enumerate(pick):
    cur["j"] = j
    f = frames[i]
    border = np.concatenate([f[:12].reshape(-1, 3), f[:, :12].reshape(-1, 3), f[:, -12:].reshape(-1, 3)])
    bg = np.median(border, 0)
    c = np.clip(f + (PAGE - bg), 0, 255)
    blurred = np.asarray(Image.fromarray(c.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)), dtype=np.float32)
    a = smooth(D0, D1, np.linalg.norm(blurred - PAGE, axis=2))
    # Solid inside, soft only along the outline, nothing outside it.
    M = solid(a)
    a = np.maximum(soft(grow(M, -2), 1), a * soft(grow(M, 1), .8)) * fade
    safe = np.maximum(a, 1e-3)[..., None]
    rgb = np.where(a[..., None] > .01, np.clip(PAGE + (c - PAGE) / safe, 0, 255), PAGE)
    if TINT:
        rgb = tint(rgb, a)
    if SHADOW:
        sh = cast(silhouette(a))
        with_shadow = a + sh * (1 - a)
        safe = np.maximum(with_shadow, 1e-3)[..., None]
        rgb = np.where(with_shadow[..., None] > 1e-3, (rgb * a[..., None] + SHADE * (sh * (1 - a))[..., None]) / safe, rgb)
        a = with_shadow
    rgba = np.dstack([rgb, a * 255]).round().astype(np.uint8)
    im = Image.fromarray(rgba, "RGBA")
    for size in sizes:
        path = os.path.join(out, str(size), "flower_%03d.webp" % (j + 1))
        # Small sizes are the proxies shown during fast scrolling: lighter.
        q, aq = (60, 60) if size <= 400 else (70, 75)
        (im if size == W else im.resize((size, size), Image.LANCZOS)).save(path, "WEBP", quality=q, alpha_quality=aq, method=6)
        total[size] += os.path.getsize(path)
for s in sizes:
    print(f"{s}px: {count} frames, {total[s] / 1024:.0f} KB total, {total[s] / 1024 / count:.0f} KB average")
