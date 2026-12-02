#!/usr/bin/env python3
"""Share of each screen in the palette's three roles (60-30-10 audit).

Usage: palette_share.py SHOTS_PREFIX [HEADER_PX]
(screenshots SHOTS_PREFIX-*.png; HEADER_PX rows at the top are left out.)

Every pixel goes to the nearest colour of the palette (CIELAB distance);
pixels far from all of them (photos: skin, hair, black) count as 'other'.
Roles: neutral = the creams; purple = plum, dark plum, mauve and the
problem's wall; orange = coral, deep coral, dusty rose, warm blush."""
import sys, glob, json
import numpy as np
from PIL import Image
PAL = {
  'neutral': ['#fff8f3', '#f7eee8', '#f2d8ce', '#ffffff', '#efe3dc', '#f5ece6', '#ece0d8'],
  'purple': ['#4a283e', '#392236', '#8d5a68', '#26101a', '#3a1a2a', '#46202f', '#5e3446', '#6f4356', '#a88894'],
  'orange': ['#d97763', '#c4614d', '#b97a7c', '#e8b7a8', '#e59a82', '#a65a4f'],
}
def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]])
    xyz = c @ M.T / np.array([.95047, 1, 1.08883])
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
names, refs = [], []
for role, hexes in PAL.items():
    for h in hexes:
        names.append(role); refs.append([int(h[i:i + 2], 16) for i in (1, 3, 5)])
R = lab(np.array(refs, dtype=np.float64))
def share(path, crop_top=0):
    im = Image.open(path).convert('RGB')
    im = im.resize((im.width // 4, im.height // 4), Image.BILINEAR)
    a = np.asarray(im, dtype=np.float64)[crop_top // 4:]
    L = lab(a).reshape(-1, 3)
    d = np.linalg.norm(L[:, None, :] - R[None], axis=2)
    k = d.argmin(1); far = d.min(1) > 22
    out = {r: 0.0 for r in PAL}; out['other'] = far.mean()
    for i, r in enumerate(names): out[r] += ((k == i) & ~far).mean()
    return out
if __name__ == '__main__':
    rows = {}
    for f in sorted(glob.glob(sys.argv[1] + '-*.png')):
        n = f.rsplit('-', 1)[0].split('/')[-1]
        key = f[len(sys.argv[1]) + 1:-4]
        s = share(f, int(sys.argv[2]) if len(sys.argv) > 2 else 0)
        rows[key] = s
        print('%-14s neutral %3.0f%%  purple %3.0f%%  orange %3.0f%%  other %3.0f%%' % (key, s['neutral'] * 100, s['purple'] * 100, s['orange'] * 100, s['other'] * 100))
    json.dump(rows, open(sys.argv[1] + '-share.json', 'w'))
