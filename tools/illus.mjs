// The conditions, each drawn with one ribbon line (Paolo, 2026-12-08,
// direction A «Il filo»): the same hand as the logo and the page ribbon.
// Inline SVG, so no extra request and nothing shifts while it loads.
// Every motif lives in a 200 x 200 box; its line draws itself in
// (js/07-page.js adds .is-drawn), and it stands complete without JS.

const M = {
  // A coil that knots near the end: a bowel in disorder.
  "colon-irritabile": {
    line: "M18 46H138C172 46 172 86 138 86H64C30 86 30 126 64 126H120C150 126 160 150 140 162C122 172 104 150 122 140C140 130 170 150 176 180",
    extra: "",
    label: "Illustrazione del colon irritabile: un nastro che si attorciglia su sé stesso, come un intestino che non trova il suo ritmo.",
  },
  // A gentle tube with dots crowding one stretch of it.
  sibo: {
    line: "M-10 140C30 90 70 170 110 112S170 70 214 96",
    extra: [[86, 118, 7], [100, 106, 5], [112, 122, 8], [96, 134, 4], [124, 102, 5], [78, 100, 4], [134, 118, 4], [108, 90, 4], [70, 128, 3]]
      .map(([x, y, r]) => `<circle class="illus__dot" cx="${x}" cy="${y}" r="${r}"/>`).join(""),
    label: "Illustrazione della SIBO: un nastro come l’intestino tenue, con tanti piccoli punti che si addensano in un tratto.",
  },
  // The stomach in profile, open at both ends, and warmth rising off it.
  gastrite: {
    line: "M92 8C94 30 90 44 76 58C54 80 42 106 48 134C56 170 106 186 142 164C164 150 170 128 160 112C152 100 134 104 132 120",
    extra: ["M116 72c7-9-7-15 0-24", "M134 80c7-9-7-15 0-24", "M152 90c7-9-7-15 0-24"]
      .map((d) => `<path class="illus__heat" d="${d}"/>`).join(""),
    label: "Illustrazione di gastrite e reflusso: il profilo dello stomaco disegnato da un nastro, con il calore che sale.",
  },
  // A winding path with rings flaring along it.
  mici: {
    line: "M-10 150C30 150 40 110 80 110S120 60 160 60S200 40 214 40",
    extra: [[80, 110, 10], [120, 74, 13], [160, 60, 7]].map(([x, y, r]) => `<circle class="illus__ring" cx="${x}" cy="${y}" r="${r}"/>`).join(""),
    label: "Illustrazione delle MICI: anelli accesi lungo il percorso dell’intestino, come i tratti in cui si infiamma.",
  },
  // The whole Percorso: the ribbon of the logo.
  intestino: {
    line: "M24 176C20 112 48 34 104 34C160 34 164 100 108 104C88 104 84 118 98 132C118 152 154 164 190 160",
    extra: "",
    label: "Il nastro del percorso Intestino, lo stesso del logo.",
  },
};

export const ILLUS_KEYS = Object.keys(M);

// Gradients for the line, on cream and on plum (the card's hover).
export const ILLUS_DEFS = `<linearGradient id="illus-ribbon" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#51394f"/><stop offset=".55" stop-color="#8d5a68"/><stop offset="1" stop-color="#e87c61"/></linearGradient>
      <linearGradient id="illus-ribbon-dark" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff8ee"/><stop offset=".55" stop-color="#f2d8ce"/><stop offset="1" stop-color="#e87c61"/></linearGradient>`;

// hero: a named image (role="img", its own label); card: decoration, since
// the link already says what the card is.
export function illus(key, kind = "card") {
  const m = M[key];
  if (!m) throw new Error(`no illustration for ${key}`);
  const a11y = kind === "hero" ? `role="img" aria-label="${m.label}"` : `aria-hidden="true"`;
  return `<svg class="illus illus--${kind} illus--${key}" viewBox="0 0 200 200" width="200" height="200" ${a11y} focusable="false"><path class="illus__line" pathLength="1" d="${m.line}"/>${m.extra}</svg>`;
}
