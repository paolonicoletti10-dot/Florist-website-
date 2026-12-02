"""Turn Paolo's knot video into scroll-ready WebP frames with alpha.

The video (Riccardo_Knot_Unravel_4s.mp4, 97 frames, 1440 px square) shows
the tied ribbon on a dark plum ground; it unties and both ends slide out,
leaving the ground empty. Its frames are extracted first:
    ffmpeg -i Riccardo_Knot_Unravel_4s.mp4 -vsync 0 SRC_DIR/frame_%03d.png

- The empty frames at the end give the ground on its own (their median).
  Each frame's ground is that, shifted by the frame's own small drift
  (measured above and below the ribbon).
- The ribbon is cut out of that ground (see matte()) so it looks as in the
  video on any background: the site shows it on the page's ivory first and
  on the problem's dark plum once the page has darkened behind it.
- The ribbon casts a soft shadow below it (light from above), as the hero's
  ribbon does on the page; it is near-black plum, so on the dark it only
  deepens the ground a little.
- The ends fade out over the outer few percent of the width, so on a screen
  wider than the frames they end softly instead of in a straight cut.
- Frames are cropped to the band the ribbon uses and the empty ones are
  dropped (the last kept is the first empty one). The pacing is below.
Usage: prep_knot.py SRC_DIR OUT_DIR WIDTH[,WIDTH...]
(the site's frames: widths 1440,960,480; 480 is the set of small proxies.
 It prints the timing table that KNOT.at in js/04-ribbon.js holds.)
"""
import glob, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
widths = [int(s) for s in sys.argv[3].split(",")]
SHADE = np.array([0x12, 0x07, 0x0e], dtype=np.float32)
D0 = 5.0                # the least distance from the ground that counts (0-255 RGB)
CORE = 14.0             # inside the ribbon: this far from the ground (blurred)
BLEED = 3               # pixels of colour bleed along the edges
EMPTY = 9.0             # a frame is empty once nothing is this far from it
TOP, BOTTOM = 248, 1064 # the band the ribbon uses (rows of the source)
EDGE = .045             # share of the width over which the ends fade out

files = sorted(glob.glob(os.path.join(src, "frame_*.png")))
# Kept as bytes (97 frames of 1440 px as floats would take 2.4 GB).
frames = [np.asarray(Image.open(f).convert("RGB")) for f in files]
N = len(frames); H, W, _ = frames[0].shape
plate = np.median(np.stack(frames[-8:]), 0).astype(np.float32)
# Rows of pure ground in every frame, above and below the ribbon.
GROUND = np.r_[10:TOP - 20, BOTTOM + 60:H - 10]

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def blur(im, sigma):
    return np.asarray(im.filter(ImageFilter.GaussianBlur(sigma)), dtype=np.float32)

def soften(a, sigma):
    """Blur a 0-1 map (through 8 bits, plenty for a shadow)."""
    return blur(Image.fromarray((a * 255).round().astype(np.uint8)), sigma) / 255

def ground(f):
    return plate + np.median((f[GROUND] - plate[GROUND]).reshape(-1, 3), 0)

def distance(f, g):
    d = np.linalg.norm(blur(Image.fromarray(f), 1) - g, axis=2)
    d[:4] = d[-4:] = 0; d[:, :4] = d[:, -4:] = 0  # encoder specks at the border
    return d

def grow(mask, r):
    """Dilate (r > 0) or erode (r < 0) a boolean mask by |r| pixels."""
    im = Image.fromarray(mask.astype(np.uint8) * 255)
    im = im.filter((ImageFilter.MaxFilter if r > 0 else ImageFilter.MinFilter)(2 * abs(r) + 1))
    return np.asarray(im) > 127

# The ribbon's outline with everything the outside cannot reach filled: its
# deepest shading is close to the ground's colour, and a key alone would
# leave it see-through, which shows on the ivory. (Closed over gaps of up
# to 2 * CLOSE pixels first; the frame is padded with ground, so the ground
# above and below the ribbon is one outside even where the ends run off the
# frame.)
CLOSE = 4
def solid(mask):
    m = np.pad(grow(mask, CLOSE).astype(np.uint8) * 255, 1)
    im = Image.frombytes("L", (m.shape[1], m.shape[0]), m.tobytes())
    ImageDraw.floodfill(im, (0, 0), 128)
    inside = np.array(im)[1:-1, 1:-1] != 128
    return grow(inside, -CLOSE) | mask

def matte(f, g):
    """Alpha and colour of the ribbon in frame f (bytes) over ground g.

    The video's colour is stored at half resolution, so along every edge the
    colour bleeds over a few pixels into a dark red: keyed as they are,
    those pixels would draw a dark outline on the ivory. So the ribbon is
    solid inside its outline (eroded past the bleed), its own colour is
    carried out from there to the edge, and each edge pixel's alpha is how
    far it lies from the ground towards that colour. Where the ribbon is in
    deep shade (under the knot) its colour is too close to the ground's to
    measure against, and the edge is the outline's own, anti-aliased; the
    outline is smoothed first, so it is not ragged there."""
    c = f.astype(np.float32)
    shape = soften(solid(distance(f, g) > CORE), 1.5) > .5
    core = grow(shape, -BLEED)
    k = core.astype(np.uint8)
    # The colour inside, spread outwards (a normalised blur).
    weight = blur(Image.fromarray(k * 255), 2.5) / 255
    spread = blur(Image.fromarray(f * k[..., None]), 2.5) / np.maximum(weight, 1e-3)[..., None]
    near = weight > .04
    fg = np.where(core[..., None], c, spread)
    towards = fg - g
    reach = (towards * towards).sum(2)
    measured = np.clip(((c - g) * towards).sum(2) / np.maximum(reach, 1), 0, 1)
    w = smooth(15 * 15, 35 * 35, reach) * near
    a = w * measured + (1 - w) * soften(shape, 1)
    a = np.where(core, 1, a) * soften(grow(shape, 2), 1)
    rgb = np.where((core | near)[..., None], fg, np.clip(g + (c - g) / np.maximum(a, 1e-3)[..., None], 0, 255))
    return a, rgb

# The last frame with ribbon in it, plus the first empty one.
last = max(i for i, f in enumerate(frames) if (distance(f, ground(f)) > EMPTY).any())
used = frames[:last + 2]
M = len(used)
print("frames with ribbon: 1-%d of %d" % (last + 1, N))

# Which frames to keep, and when each shows. Change is measured on blurred
# small greyscale, so noise does not count. The video moves in groups of
# four frames with a bigger step between groups (how the model that made it
# works), so it is paced by change, not by frame: each kept frame is placed
# along the scroll by how much has changed up to it (with a little of the
# video's own time, so the slow start is not rushed, and a light ease at both
# ends), and the script follows that table. In the slow start, frames that
# barely differ from the last kept one are dropped.
small = [blur(Image.fromarray(f).convert("L").resize((240, 240), Image.BILINEAR), 1.2) for f in used]
STEP = .5  # the least change between kept frames
pick = [0]
for i in range(1, M):
    if np.abs(small[i] - small[pick[-1]]).mean() >= STEP or i == M - 1:
        pick.append(i)
change = np.concatenate([[0], np.cumsum([np.abs(small[pick[k + 1]] - small[pick[k]]).mean() for k in range(len(pick) - 1)])])
at = .8 * change / change[-1] + .2 * np.array(pick) / (M - 1)
# The inverse of a light ease: where a frame shows, so the scroll eases in
# and out of the video.
ease = lambda x: .75 * x + .25 * x * x * (3 - 2 * x)
grid = np.linspace(0, 1, 2001)
at = np.interp(at, ease(grid), grid)
count = len(pick)
print("kept source frames:", [p + 1 for p in pick])
print("timing (JS):", "[" + ", ".join(("%.3f" % a).lstrip("0") if a else "0" for a in at) + "]")

xs = np.arange(W, dtype=np.float32)
edge = (smooth(0, W * EDGE, xs) * smooth(W, W * (1 - EDGE), xs))[None, :]

def cast(a):
    # A close contact shadow and a wider one further off, light from above.
    def layer(dy, sigma, strength):
        moved = np.zeros_like(a)
        moved[dy:] = a[:-dy]
        return soften(moved, sigma) * strength
    near, far = layer(8, 6, .22), layer(26, 22, .2)
    return (1 - (1 - near) * (1 - far)) * (1 - a)

for w in widths:
    os.makedirs(os.path.join(out, str(w)), exist_ok=True)
total = {w: 0 for w in widths}
# Each frame is worked on in the band the ribbon uses, with a margin.
PAD = 40
band = slice(TOP - PAD, BOTTOM + PAD)
for j, i in enumerate(pick):
    g = ground(used[i])[band]
    a, rgb = matte(used[i][band], g)
    sh = cast(a) * edge
    a = a * edge
    total_a = a + sh * (1 - a)
    safe = np.maximum(total_a, 1e-3)[..., None]
    rgb = np.where(total_a[..., None] > 1e-3, (rgb * a[..., None] + SHADE * (sh * (1 - a))[..., None]) / safe, rgb)
    rgba = np.dstack([rgb, total_a * 255])[PAD:-PAD].round().astype(np.uint8)
    im = Image.fromarray(rgba, "RGBA")
    for w in widths:
        path = os.path.join(out, str(w), "knot_%03d.webp" % (j + 1))
        h = round(im.height * w / im.width)
        # Small sizes are the proxies shown during fast scrolling: lighter.
        q, aq = (60, 60) if w <= 480 else (72, 75)
        (im if w == im.width else im.resize((w, h), Image.LANCZOS)).save(path, "WEBP", quality=q, alpha_quality=aq, method=6)
        total[w] += os.path.getsize(path)
for w in widths:
    print(f"{w}px: {count} frames, {total[w] / 1024:.0f} KB total, {total[w] / 1024 / count:.0f} KB average")
