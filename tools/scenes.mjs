// The scenes (Paolo's choices, 2026-12-25), one for each path and one for the
// studio, all drawn with the site's ribbon. js/08-scenes.js moves them;
// without it, or with reduced motion, each stands finished.
//   ring  Ovaio policistico: an uneven ribbon that settles into a circle
//   siena the home's «In studio»: Siena's skyline in one line
//   gut   Intestino: the ribbon draws the gut, a stretch for each condition
//   tract the four condition pages open on it, each with its own stretch lit
//   wave  Ormoni: a nervous wave that settles over the four phases
//   italy Online: Italy in one line, threads leaving Siena

const num = (i) => String(i).padStart(2, "0");

/* — Intestino — in a 600 x 860 box. One line in three stretches, so that the
   small bowel can pass in front of the large one: a mouth to stomach, b small
   bowel, c large bowel. `joints` is where they meet, as shares of the whole
   length; `lit` is the part of the line each condition lights.
   (Where each condition sits is Riccardo's to approve: HANDOFF.md, "Still open".) */
const GUT = {
  a: "M1700 22L560 22C556.8 22 547.2 21.9 540.8 21.9C534.4 21.9 528 21.9 521.6 21.9C515.2 21.8 508.8 21.8 502.5 21.9C496.1 21.9 489.7 21.9 483.3 21.9C476.9 22 470.5 22 464.1 22.1C457.7 22.2 451.3 22.3 444.9 22.4C438.5 22.5 432.1 22.7 425.7 22.9C419.3 23.1 413 23.3 406.6 23.6C400.2 23.9 393.8 24.3 387.4 24.7C381 25.1 374.7 25.6 368.3 26.2C361.9 26.8 355.5 27.3 349.2 28.2C342.9 29 336.5 29.9 330.3 31.3C324.1 32.7 317.8 34.3 311.9 36.6C306 39 300.1 41.9 294.9 45.5C289.8 49.1 284.9 53.6 280.9 58.4C276.8 63.3 273.3 68.9 270.6 74.6C267.9 80.3 265.9 86.5 264.5 92.7C263.1 98.9 262.4 105.4 262.2 111.7C262 118.1 262.3 124.6 263.2 130.9C264.1 137.1 265.2 143.8 267.8 149.4C270.3 155.1 273.9 161.7 278.7 164.9C283.6 168 291.1 169.3 296.9 168.3C302.7 167.3 308.4 162.6 313.5 158.9C318.5 155.1 322.8 150.1 327.4 145.7C332.1 141.4 336.5 136.7 341.4 132.6C346.4 128.6 351.4 124.5 357 121.4C362.5 118.4 368.6 115.7 374.7 114.2C380.8 112.8 387.4 112.3 393.7 112.8C400 113.3 406.5 114.8 412.3 117.1C418.2 119.5 423.9 122.9 428.8 126.9C433.6 130.9 437.9 135.9 441.5 141.1C445.1 146.3 448 152.2 450.2 158.1C452.5 164 454.1 170.3 455.2 176.6C456.3 182.9 456.7 189.3 456.7 195.7C456.7 202.1 456.1 208.5 455 214.8C454 221.1 452.4 227.4 450.4 233.4C448.4 239.4 445.8 245.4 442.8 251C439.8 256.6 436.2 262 432.3 267C428.4 272.1 424 276.8 419.4 281.1C414.7 285.4 409.5 289.4 404.2 292.8C398.8 296.3 393.1 299.2 387.2 301.7C381.4 304.2 375.2 306.2 369 307.8C362.9 309.3 356.5 310.5 350.2 311.1C343.8 311.8 337.4 312.1 331 311.9C324.6 311.6 318.2 310.9 312 309.9C305.7 308.8 299.4 307.3 293.3 305.6C287.1 303.8 281.1 301.7 275.1 299.5C269.1 297.3 263.2 294.7 257.4 292.1C251.5 289.5 246 285.9 240 284",
  b: "M240 284C234 282.1 227.6 281.3 221.3 280.8C215.1 280.3 208.5 279.8 202.4 281C196.4 282.1 190 284.4 184.9 287.8C179.8 291.2 175.2 296.2 171.8 301.3C168.4 306.5 166 312.7 164.7 318.8C163.3 324.8 163.1 331.4 163.7 337.6C164.3 343.8 165.9 350.2 168.4 355.9C170.8 361.7 174.2 367.3 178.3 372C182.3 376.7 187.4 380.8 192.6 384.2C197.9 387.7 203.8 390.3 209.6 392.6C215.5 394.9 221.6 396.6 227.8 398.1C233.9 399.5 240.2 400.5 246.4 401.4C252.7 402.3 259 402.9 265.3 403.5C271.6 404 277.9 404.4 284.2 404.9C290.5 405.3 296.8 405.7 303.1 406.1C309.4 406.5 315.7 406.8 322 407.2C328.3 407.7 334.7 408 340.9 408.8C347.2 409.6 353.6 410.4 359.6 412.2C365.6 414 371.9 416 377 419.5C382 423 387.8 427.8 389.9 433.1C392 438.3 391.8 446.1 389.4 451.2C387 456.3 380.8 460.7 375.5 463.7C370.2 466.8 363.7 468.2 357.5 469.5C351.4 470.8 345 471.1 338.7 471.5C332.4 471.8 326 471.8 319.7 471.9C313.4 472 307.1 471.9 300.8 472C294.4 472 288.1 472.1 281.8 472.2C275.5 472.3 269.2 472.4 262.8 472.7C256.5 473 250.2 473.2 243.9 474C237.7 474.8 231.3 475.8 225.4 477.7C219.4 479.7 213 482 208.3 485.9C203.6 489.7 198.1 495.3 197.2 500.6C196.2 506 198.9 513.4 202.5 517.9C206 522.4 212.8 525.3 218.5 527.6C224.3 529.8 230.8 530.7 237 531.6C243.3 532.5 249.6 532.7 255.9 533C262.2 533.3 268.6 533.3 274.9 533.5C281.2 533.6 287.5 533.7 293.8 533.9C300.2 534.1 306.5 534.3 312.8 534.6C319.1 534.9 325.4 535.1 331.7 535.5C338 536 344.4 536.4 350.6 537.5C356.8 538.6 363.2 539.7 368.9 542.2C374.6 544.6 381 547.6 384.9 552.1C388.8 556.5 392.3 563.4 392.2 569C392.1 574.5 388.2 581.2 384.1 585.6C380.1 590 373.7 592.9 368 595.2C362.2 597.6 355.8 598.6 349.5 599.5C343.3 600.4 337 600.6 330.6 600.8C324.3 601.1 318 601 311.7 601C305.4 601.1 299 601 292.7 601.1C286.4 601.1 280.1 601.1 273.8 601.2C267.4 601.2 261.1 601.2 254.8 601.4C248.5 601.5 242.1 601.6 235.8 602C229.5 602.4 223.2 602.9 217 603.8C210.7 604.7 204.5 605.9 198.3 607.3C192.2 608.7 186.1 610.6 180.1 612.4C174 614.2 168 616.2 162 618.2C156 620.1 150 622.1 144 624.1C138 626.1 132 628.1 126 630.1C120 632 114.1 634.8 108 636",
  c: "M108 636C101.9 637.2 95.2 638.5 89.4 637.2C83.5 636 77 632.9 73.1 628.6C69.1 624.2 67.2 617.3 65.5 611.3C63.8 605.4 63.5 598.9 62.9 592.6C62.4 586.3 62.3 579.9 62.2 573.6C62.1 567.3 62.2 561 62.3 554.7C62.4 548.3 62.7 542 62.8 535.7C63 529.4 63.2 523 63.4 516.7C63.5 510.4 63.7 504.1 63.8 497.8C63.9 491.4 63.9 485.1 64 478.8C64 472.5 64 466.1 64.1 459.8C64.2 453.5 64.3 447.2 64.6 440.9C64.9 434.5 65.3 428.2 65.9 421.9C66.6 415.7 67.4 409.3 68.6 403.2C69.8 397 71.2 390.7 73.4 384.8C75.5 378.9 78 372.9 81.6 367.8C85.1 362.7 89.7 357.9 94.8 354.4C99.9 350.8 106 348.3 112 346.5C118 344.8 124.4 344.1 130.7 343.7C137 343.3 143.4 343.6 149.7 343.9C156 344.3 162.3 345.1 168.5 345.9C174.8 346.7 181 347.7 187.3 348.8C193.5 349.8 199.7 350.9 206 351.9C212.2 352.9 218.5 354 224.7 354.9C231 355.9 237.2 356.8 243.5 357.6C249.8 358.4 256 359.2 262.3 359.9C268.6 360.6 274.9 361.3 281.2 361.8C287.5 362.3 293.8 362.7 300.1 363C306.4 363.2 312.8 363.2 319.1 363.1C325.4 362.9 331.7 362.6 338 362.1C344.3 361.6 350.6 360.9 356.9 360.1C363.2 359.2 369.4 358.3 375.6 357.1C381.8 355.9 388 354.6 394.1 353C400.3 351.4 406.3 349.6 412.3 347.6C418.3 345.5 424.1 343.1 430 340.7C435.8 338.3 441.5 335.5 447.4 333.2C453.3 330.8 459.2 328.3 465.3 326.9C471.4 325.5 477.9 324.3 484 324.7C490.2 325.1 496.8 326.5 502.3 329.2C507.8 331.9 513 336.3 516.9 341.1C520.9 345.8 523.7 351.8 525.9 357.6C528.2 363.5 529.3 369.8 530.4 376.1C531.5 382.3 531.9 388.6 532.5 394.9C533 401.2 533.3 407.5 533.6 413.8C533.9 420.2 534.1 426.5 534.3 432.8C534.5 439.1 534.7 445.4 534.9 451.8C535 458.1 535.1 464.4 535.1 470.7C535.2 477.1 535.1 483.4 535.1 489.7C535 496 534.9 502.3 534.7 508.7C534.5 515 534.3 521.3 534 527.6C533.8 533.9 533.5 540.3 533.1 546.6C532.7 552.9 532.3 559.2 531.6 565.5C531 571.8 530.3 578.1 529.2 584.3C528.1 590.5 526.8 596.7 524.9 602.7C523 608.8 520.7 614.7 517.8 620.3C515 625.9 511.6 631.4 507.8 636.4C504.1 641.5 499.8 646.2 495.2 650.6C490.7 654.9 485.7 659 480.5 662.5C475.3 666 469.7 669.1 464 671.8C458.3 674.5 452.2 676.5 446.2 678.4C440.2 680.4 434 681.7 428 683.5C421.9 685.2 415.7 686.8 409.8 689C403.9 691.1 398 693.6 392.4 696.6C386.9 699.5 381.5 703 376.5 706.8C371.5 710.7 366.8 715 362.6 719.7C358.5 724.4 354.6 729.6 351.7 735.1C348.7 740.6 346.4 746.7 345.1 752.8C343.8 758.9 343.4 765.5 344 771.7C344.7 777.9 346.4 784.3 349.1 789.9C351.7 795.5 355.6 800.9 359.9 805.3C364.2 809.8 369.6 813.6 375 816.7C380.5 819.8 386.5 822 392.5 824C398.5 826 404.7 827.3 410.9 828.7C417 830 423.3 831 429.5 832C435.8 832.9 442.1 833.7 448.4 834.4C454.6 835.1 460.9 835.6 467.2 836C473.6 836.5 479.9 836.8 486.2 837C492.5 837.3 498.8 837.5 505.2 837.6C511.5 837.8 517.8 837.9 524.1 838C530.4 838 536.8 838.1 543.1 838.1C549.4 838.2 555.7 838.2 562.1 838.2C568.4 838.2 574.7 838.1 581 838.1C587.4 838.1 596.8 838 600 838H1700",
  joints: [0, 0.3531, 0.546, 1],
};
const LIT = {
  gastrite: { from: 0.2621, to: 0.3531, node: [453, 250], pin: [457, 205] },
  sibo: { from: 0.3531, to: 0.546, node: [300, 472], pin: [391, 442] },
  "colon-irritabile": { from: 0.546, to: 0.7574, node: [534, 452], pin: [533, 540] },
  // (From the end of the small bowel on, in patches: the rings.)
  mici: { from: 0.5010, to: 0.7574, node: [64, 470], pin: [500, 620] },
};
const PATCHES = [[196, 604], [68, 560], [104, 352], [330, 362], [528, 372], [500, 620]];

const slugOf = (c) => c.href.replace(/\/$/, "").split("/").pop();
// The line in its three stretches. `lit`: light only that much of it (the
// still drawing of a condition's page; js/08-scenes.js moves it from there).
function drawing(lit) {
  const tube = (k, i) => {
    const from = GUT.joints[i], to = GUT.joints[i + 1], at = (v) => Math.min(1, Math.max(0, (v - from) / (to - from)));
    const a = lit ? at(lit.from) : 0, n = lit ? at(lit.to) - a : 1;
    const dash = !lit ? "" : n > .001 ? ` stroke-dasharray="${n.toFixed(4)} 3" stroke-dashoffset="${(-a).toFixed(4)}"` : ` visibility="hidden"`;
    return `<g class="gut__tube" data-from="${from}" data-to="${to}"><use class="gut__edge" href="#gut-${k}"/><use class="gut__route" href="#gut-${k}"/><use class="gut__line" href="#gut-${k}"${dash}/></g>`;
  };
  return `<defs><linearGradient id="gut-ribbon" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="200" y2="860"><stop offset="0" stop-color="#51394f"/><stop offset=".5" stop-color="#a8606a"/><stop offset="1" stop-color="#e87c61"/></linearGradient>${["a", "b", "c"].map((k) => `<path id="gut-${k}" pathLength="1" d="${GUT[k]}"/>`).join("")}</defs>
                  ${tube("a", 0)}
                  ${tube("c", 2)}
                  ${tube("b", 1)}
                  <g class="gut__patches">${PATCHES.map(([x, y], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="27"/>`).join("")}</g>`;
}

export function gut(cards, head, arrow) {
  return `<div class="gut" data-gut>
          <div class="gut__pin">
            ${head}
            <div class="gut__stage">
              <div class="gut__art" aria-hidden="true">
                <svg viewBox="0 0 600 860" focusable="false">
                  ${drawing()}
                  ${cards.map((c, j) => { const [x, y] = LIT[slugOf(c)].node; return `<g class="gut__node" transform="translate(${x} ${y})"><circle r="23"/><text y="6">${num(j + 1)}</text></g>`; }).join("\n                  ")}
                </svg>
              </div>
              <ol class="gut__list">
${cards.map((c, j) => `                <li><a class="gut__row" href="${c.href}" data-from="${LIT[slugOf(c)].from}" data-to="${LIT[slugOf(c)].to}"><span class="gut__num" aria-hidden="true">${num(j + 1)}</span><span class="gut__name">${c.title}</span><span class="gut__body">${c.body}</span><span class="gut__go" aria-hidden="true">${arrow}</span></a></li>`).join("\n")}
              </ol>
            </div>
          </div>
        </div>`;
}

// A condition's page opens on the same drawing, in the same place, with only
// its own stretch lit; the four names hang beside theirs, down the tract, and
// the other three are the ways to their pages.
// (`part` is said for whoever can't see it; `wide` is the short name's width
// in ems; `out` brings a long one closer, where nothing stands in between.)
const PLATE = {
  gastrite: { part: "lo stomaco", wide: 3.5, out: -78 },
  sibo: { part: "l’intestino tenue", wide: 2.6 },
  "colon-irritabile": { part: "il colon", wide: 1.65 },
  mici: { part: "la fine del tenue e il colon", wide: 2.4 },
};
export function tract(cards, slug, root) {
  const own = cards.findIndex((c) => slugOf(c) === slug), { part, wide, out = 0 } = PLATE[slug];
  const end = (j) => 574 + (j === own ? out : 0);
  return `<div class="tract${slug === "mici" ? " is-patched" : ""}" data-gut data-own="${own}">
        <div class="tract__sheet">
          <div class="tract__art" role="img" aria-label="L’apparato digerente disegnato da un nastro, con un tratto acceso: ${part}.">
                <svg viewBox="0 0 600 860" aria-hidden="true" focusable="false">
                  ${drawing(LIT[slug])}
                  ${cards.map((c, j) => { const [x, y] = LIT[slugOf(c)].pin; return `<g class="tract__pin${j === own ? " is-own" : ""}"><path d="M${x} ${y}H${end(j)}"/>${j === own ? `<circle class="tract__halo" cx="${x}" cy="${y}" r="26"/>` : ""}<circle cx="${x}" cy="${y}" r="${j === own ? 13 : 9}"/></g>`; }).join("\n                  ")}
                </svg>
          </div>
          <ul class="tract__names" aria-label="Disturbi">
${cards.map((c, j) => {
    const l = LIT[slugOf(c)], at = `class="tract__name" style="--y:${(l.pin[1] / 8.6).toFixed(2)}%${j === own ? `;--w:${wide};--out:${(out / 860).toFixed(3)}` : ""}" data-from="${l.from}" data-to="${l.to}"`;
    return j === own
      ? `            <li><span ${at} aria-current="page">${c.short}</span></li>`
      : `            <li><a ${at} href="${root}${c.href}">${c.title.replace(" e ", " e&nbsp;")}</a></li>`;
  }).join("\n")}
          </ul>
        </div>
      </div>`;
}

/* — Ormoni — the wave. The same sums as `shape` in js/08-scenes.js: u runs
   from 0 to 1 along it, the waves get longer and lower as it goes. Here only
   for the still drawing that stands without the script. */
const WIDE = { long: 1600, wave: [74, 1050], swing: [178, 12], at: [.33, .52, .71, .9] };
const TALL = { long: 860, wave: [52, 620], swing: [62, 5], at: [.17, .4, .63, .86] };
function still(c, base, from, flip) {
  const N = 420, out = [];
  let ph = 0;
  // (On phones it comes in from the left edge, and at the foot it turns and
  // leaves level, by the right one.)
  const turn = 90;
  for (let i = 0; i <= N; i++) {
    const u = i / N, wave = c.wave[0] + Math.pow(u, 1.25) * c.wave[1];
    const swing = c.swing[0] * Math.pow(1 - u, 1.9) * Math.min(1, u * 14 + (flip ? 0 : .35)) + c.swing[1] * (1 - u);
    ph += c.long / N / wave * Math.PI * 2;
    const a = from + u * c.long, b = base + swing * Math.sin(ph);
    if (!flip) { out.push([a, b]); continue; }
    const k = Math.min(1, u / .04), e = k * k * (3 - 2 * k);
    out.push([-30 + (b + 30) * e, a]);
  }
  if (flip) {
    const [x, y] = out.at(-1);
    for (let q = .1; q <= 1.001; q += .1) out.push([x + turn * (1 - Math.cos(q * Math.PI / 2)), y + turn * Math.sin(q * Math.PI / 2)]);
    out.push([430, y + turn]);
  }
  return out;
}
export function wave(steps, head) {
  const w = still(WIDE, 290, -80, false), t = still(TALL, 105, 24, true);
  const line = (P) => "M" + P.map((p) => p.map(Math.round).join(" ")).join("L");
  const pick = (P, u) => P[Math.round(u * 420)];
  const pos = (j) => { const a = pick(w, WIDE.at[j]), b = pick(t, TALL.at[j]); return `--x:${(a[0] / 14.4).toFixed(1)}%;--y:${(a[1] / 5.8).toFixed(1)}%;--tx:${(b[0] / 3.9).toFixed(1)}%;--ty:${(b[1] / 10).toFixed(1)}%`; };
  return `<div class="wave" data-wave>
          <div class="wave__pin">
            ${head}
            <div class="wave__body">
              <canvas class="wave__live" aria-hidden="true"></canvas>
              <svg class="wave__still wave__still--wide" viewBox="0 0 1440 580" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="wave-w" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#51394f"/><stop offset=".5" stop-color="#a8606a"/><stop offset="1" stop-color="#e87c61"/></linearGradient></defs><path stroke="url(#wave-w)" d="${line(w)}"/></svg>
              <svg class="wave__still wave__still--tall" viewBox="0 0 390 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="wave-t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#51394f"/><stop offset=".5" stop-color="#a8606a"/><stop offset="1" stop-color="#e87c61"/></linearGradient></defs><path stroke="url(#wave-t)" d="${line(t)}"/></svg>
              <ol class="wave__steps">
${steps.map((st, j) => `                <li class="wave__step" style="${pos(j)}"><span class="wave__node" aria-hidden="true">${num(j + 1)}</span><div class="wave__text"><h3>${st.title}</h3><p>${st.body}</p></div></li>`).join("\n")}
              </ol>
            </div>
          </div>
        </div>`;
}

/* — Online — Italy in a 660 x 780 box, its outline from Natural Earth (public
   domain, 1:10m), smoothed for a line this thick. The ribbon comes in from the
   right edge, goes round by the Alps and closes on itself. The dots only say
   "all over Italy": they are not cities where he has patients. */
const ITALY = {
  main: "M1700 4.3L777.3 4.3C750.6 5.3 665.6 6.3 617.3 10.3C568.9 14.3 527.3 22.6 487.3 28.3C447.3 33.9 397.7 42.2 377.3 44.3C356.8 46.4 369 41.7 364.8 40.7C360.6 39.8 356.2 39.2 352 38.4C347.7 37.6 343.4 36.8 339.2 35.7C335.1 34.6 330.8 33.4 326.9 31.6C323 29.7 319.2 27.3 316 24.5C312.8 21.7 310.7 17.5 307.5 14.7C304.4 11.9 301 8.7 297.1 7.6C293.2 6.6 288.5 7.9 284.1 8.3C279.8 8.7 275.5 9.2 271.2 10C267 10.8 262.7 11.6 258.6 12.9C254.5 14.2 250.6 16.5 246.6 18C242.5 19.5 238.5 21.2 234.3 22.1C230.1 23 225.2 21.8 221.3 23.3C217.5 24.7 214.3 27.9 211.1 30.6C207.9 33.3 205.1 36.7 202.1 39.7C199.1 42.7 195.5 45.1 193 48.4C190.6 51.7 190.7 57.8 187.6 59.5C184.6 61.2 179 59.2 174.7 58.6C170.5 57.9 166.3 56.3 162.1 55.5C158 54.7 153.1 52.3 149.8 53.8C146.6 55.3 144.8 60.8 142.6 64.5C140.5 68.3 139 72.4 137 76.3C135 80.1 133.5 86.7 130.7 87.6C127.9 88.4 123.6 84.2 120.4 81.6C117.2 79 114.4 75.2 111.5 72C108.6 68.8 106.1 64.5 102.8 62.4C99.5 60.2 94.9 57.9 91.5 59C88.2 60 85.7 65.3 82.9 68.6C80.1 71.9 78 76 74.7 78.7C71.5 81.4 67.5 83.5 63.5 85C59.5 86.4 55 86.7 50.7 87.4C46.4 88.2 42.1 88.6 37.9 89.5C33.6 90.4 28.8 90.8 25.3 92.9C21.8 94.9 17.8 98.3 16.9 101.9C16.1 105.5 19 110.2 20.2 114.3C21.5 118.5 24.2 122.6 24.2 126.7C24.3 130.7 22.6 135.2 20.4 138.7C18.2 142.2 12.7 144.1 11 147.6C9.2 151.1 9 155.8 10 159.7C10.9 163.5 15.2 166.9 16.6 170.8C18.1 174.8 18.3 179.2 18.5 183.5C18.7 187.8 17.1 192.4 17.8 196.5C18.6 200.6 20.5 204.9 23.1 208.1C25.7 211.3 29.8 213.6 33.6 215.7C37.4 217.7 42.3 218.1 45.7 220.4C49.1 222.7 52 225.9 54.1 229.4C56.2 232.8 55.4 239.3 58.2 241.1C61 242.9 66.9 241.5 70.8 240.2C74.8 238.9 78.5 236.1 81.9 233.4C85.2 230.7 88 227.3 91 224.2C94 221 96.7 217.5 99.9 214.6C103.1 211.8 106.5 208.7 110.3 206.8C114.1 204.9 118.5 203.6 122.7 203.2C126.9 202.8 131.4 203.5 135.6 204.5C139.8 205.4 143.9 207.1 147.8 208.8C151.8 210.5 155.6 212.8 159.4 214.8C163.2 216.9 166.9 219.2 170.7 221.2C174.6 223.2 178.8 224.7 182.4 227C186.1 229.2 189.8 231.7 192.6 234.9C195.4 238.1 197.4 242.2 199.3 246.1C201.1 249.9 202.2 254.2 203.6 258.3C205 262.4 206.4 266.5 207.9 270.6C209.3 274.7 210.9 278.8 212.2 282.9C213.5 287.1 214.2 291.4 215.7 295.4C217.1 299.5 218.5 303.7 220.8 307.3C223.2 310.9 226.7 313.7 229.7 316.9C232.6 320 235.9 323 238.7 326.3C241.5 329.6 243.9 333.2 246.5 336.6C249.1 340.1 251.1 344.2 254.3 347C257.5 349.7 262.1 350.8 265.7 353.1C269.4 355.4 273 357.8 276.4 360.6C279.7 363.4 282.6 366.7 285.7 369.7C288.8 372.7 291.8 375.8 294.9 378.9C298 381.9 301.1 385 304.1 388.1C307.1 391.2 309.9 394.5 312.9 397.7C315.9 400.8 318.8 404.1 321.9 407.1C325.1 410 328.3 413 331.7 415.6C335.1 418.3 338.7 420.9 342.3 423.1C346 425.4 349.8 427.7 353.8 429.3C357.8 430.9 362.1 431.8 366.3 432.8C370.5 433.8 375 434 379.1 435.2C383.3 436.3 387.6 437.6 391.2 439.8C394.8 442.1 397.8 445.5 400.7 448.7C403.6 451.8 405.6 455.9 408.6 459C411.6 462 415.4 464.3 418.7 467.1C422 469.9 425 473.2 428.5 475.5C432.1 477.8 436.2 479.1 440 480.9C443.9 482.7 448.5 483.6 451.6 486.4C454.7 489.1 456.4 493.6 458.5 497.3C460.5 501.1 461.6 505.6 464.1 509.1C466.5 512.5 469.8 515.6 473.3 518.1C476.8 520.5 481.2 521.7 485.1 523.6C488.9 525.6 493.4 526.9 496.5 529.7C499.6 532.5 501.7 536.6 503.8 540.4C505.8 544.2 507 548.4 508.6 552.4C510.2 556.5 511.8 560.5 513.3 564.6C514.8 568.7 516.3 572.8 517.6 576.9C518.9 581 520.1 585.2 521.1 589.4C522.1 593.6 523.5 597.9 523.7 602.2C523.9 606.4 523.6 611 522.3 615C521 618.9 517.7 622.3 515.6 626.1C513.6 629.9 511.7 633.8 510 637.8C508.2 641.8 506.7 645.8 505.2 649.9C503.8 654 501.2 658.3 501.3 662.3C501.3 666.3 502.5 672 505.2 674C508 675.9 513.9 675.3 517.6 673.8C521.2 672.3 524.2 668.2 527.1 665.1C530.1 661.9 532.6 658.3 535.2 654.8C537.7 651.3 540.3 647.8 542.3 644C544.3 640.1 545.6 635.9 547.3 631.9C549 628 550.1 623.5 552.4 620C554.8 616.5 558.2 613.5 561.6 610.9C564.9 608.2 569.8 607.1 572.6 604C575.4 601 577.7 596.9 578.4 592.8C579.2 588.8 578.4 584 577.2 579.9C576.1 575.9 574 571.8 571.5 568.4C569 564.9 565.3 562.3 562.2 559.3C559.1 556.3 555.1 553.8 552.8 550.3C550.6 546.7 549.2 542.2 548.9 538.1C548.7 534 550.1 529.5 551.3 525.4C552.6 521.2 554.4 517.2 556.5 513.4C558.5 509.6 560.7 505.7 563.6 502.5C566.4 499.3 569.8 495.6 573.5 494.2C577.2 492.9 581.9 493.2 585.9 494.3C589.8 495.4 593.2 499 597 501C600.9 502.9 605.2 504.1 609 506.1C612.8 508.2 616.7 510.3 619.8 513.2C622.9 516.1 624.9 520.3 627.7 523.6C630.5 526.8 633.4 531.8 636.7 532.8C640.1 533.7 645.5 531.8 647.7 529.1C649.9 526.4 650.3 520.6 649.9 516.5C649.6 512.3 647.8 508 645.8 504.2C643.9 500.4 641 497 638.2 493.7C635.4 490.4 632.3 487.4 629 484.5C625.8 481.6 622.4 478.9 618.8 476.4C615.3 473.9 611.5 471.7 607.9 469.4C604.2 467.1 600.5 464.8 596.9 462.4C593.2 460.1 589.7 457.5 586 455.2C582.4 452.9 578.7 450.6 574.9 448.5C571.1 446.4 567.2 444.6 563.2 442.7C559.3 440.8 555.3 439.2 551.4 437.3C547.5 435.5 543.5 433.7 539.7 431.6C535.9 429.6 531.8 427.7 528.5 425C525.1 422.4 521.1 419.5 519.5 415.8C517.8 412.1 518.8 407.3 518.8 403.1C518.7 398.9 520.9 393.5 519 390.5C517.1 387.5 511.6 386.3 507.5 385.3C503.4 384.3 498.8 384.8 494.5 384.5C490.2 384.2 485.8 384.2 481.5 383.5C477.2 382.9 472.9 382.1 468.8 380.7C464.7 379.3 460.7 377.5 457 375.4C453.2 373.3 449.7 370.7 446.2 368.1C442.8 365.5 439.5 362.6 436.3 359.6C433.1 356.7 429.9 353.8 426.9 350.6C423.9 347.5 420.9 344.4 418.2 341C415.5 337.6 412.9 334.1 410.7 330.4C408.5 326.6 406.6 322.7 404.9 318.7C403.2 314.7 401.8 310.6 400.4 306.5C399 302.4 397.8 298.2 396.3 294.1C394.9 290 393.5 285.9 391.8 281.9C390 278 388.2 274 385.8 270.4C383.4 266.8 380.5 263.5 377.3 260.5C374.2 257.6 370.6 255.1 367.1 252.5C363.6 249.9 360 247.5 356.5 244.9C353 242.4 349.4 239.9 345.9 237.3C342.4 234.8 338.8 232.3 335.6 229.5C332.3 226.7 329 223.8 326.2 220.4C323.5 217.1 321 213.5 319.1 209.6C317.1 205.8 315.7 201.5 314.7 197.4C313.8 193.2 313 188.7 313.3 184.5C313.5 180.2 314.9 175.9 316.3 171.9C317.6 167.9 321.5 164.3 321.3 160.4C321.2 156.6 317.1 152.9 315.2 149C313.4 145.1 310.3 141.1 310.1 137.1C309.9 133.1 311.5 128 314 125.1C316.4 122.1 320.7 120.9 324.6 119.5C328.4 118 333 117.9 337 116.4C341 114.9 344.8 112.7 348.7 110.7C352.5 108.6 356 105.7 360.1 104.4C364.1 103.1 368.6 103 372.9 103C377.2 103 382.4 104.3 385.8 104.5C389.2 104.7 392.9 106.3 393.1 104.4C393.2 102.5 388.5 97 386.7 93C384.9 89.1 383.6 84.9 382.4 80.8C381.3 76.6 380 72.3 379.7 68.1C379.3 63.8 380.9 58.3 380.3 55.3C379.8 52.4 376.9 51.1 376.3 50.3",
  islands: [
    "M173.7 485.7C173.9 490.4 172.4 495 171.7 499.7C170.9 504.3 169.6 508.9 169.3 513.6C169 518.3 169.9 523.1 169.9 527.8C169.9 532.5 169.5 537.2 169.2 541.9C168.8 546.7 168.3 551.4 167.8 556.1C167.2 560.8 166.9 565.5 166 570.1C165.2 574.8 165.1 580.9 162.4 583.8C159.8 586.6 154.3 586.7 150 587.1C145.6 587.6 139.5 584.4 136.3 586.4C133 588.4 133.4 595.8 130.5 599.2C127.7 602.7 123.1 606.8 119.3 607C115.5 607.1 110.9 603.3 107.9 600.1C104.9 596.8 102.7 592 101.3 587.6C99.9 583.2 99.5 578.3 99.5 573.6C99.5 568.9 100.1 564.1 101 559.5C101.9 554.9 104.8 550.4 104.9 545.9C105 541.4 102.2 537.1 101.6 532.6C101 528 101.5 523.2 101.3 518.5C101.1 513.9 101.4 509 100.4 504.4C99.4 499.9 97.6 495.4 95.4 491.2C93.2 487.1 88.7 483.9 87.4 479.6C86.1 475.3 85.7 468.4 87.7 465.6C89.7 462.7 95.2 463.4 99.4 462.4C103.7 461.5 108.9 461.7 113.2 460C117.5 458.3 121.2 455 125 452.2C128.8 449.4 131.9 445.3 135.8 443C139.7 440.7 144.5 437.8 148.5 438.2C152.6 438.7 157.6 442.4 160.3 445.8C163.1 449.3 163.3 454.7 165 459C166.8 463.4 169.4 467.4 170.9 471.9C172.3 476.3 173.6 481.1 173.7 485.7Z",
    "M489 656.3C491.2 657.7 489.9 664 488.6 668C487.4 672 483.8 676.1 481.6 680.2C479.4 684.4 477.1 688.5 475.3 692.8C473.5 697.1 471.7 701.6 470.7 706.1C469.8 710.6 469.1 715.5 469.6 720C470.1 724.5 472.8 728.8 473.9 733.4C475 737.9 476.7 742.6 476.1 747.1C475.5 751.5 472.6 756 470.2 759.8C467.9 763.7 465.5 768.7 461.8 770.1C458 771.5 452.3 769.7 447.9 768.2C443.6 766.8 439.3 764.4 435.6 761.6C431.9 758.9 429.4 754.6 425.9 751.5C422.3 748.5 418.6 745.5 414.5 743.4C410.4 741.3 405.5 740.7 401.1 739C396.8 737.3 392.5 735.3 388.4 733.1C384.3 730.8 380.5 728.1 376.6 725.5C372.7 722.9 369 720 365 717.5C361 715 357 712.5 352.8 710.6C348.5 708.7 343.7 707.9 339.5 705.9C335.3 703.9 330.3 702 327.7 698.6C325 695.3 323.4 689.9 323.6 685.6C323.7 681.2 325.7 675.7 328.6 672.6C331.4 669.5 336.1 667.8 340.4 666.8C344.6 665.8 349.5 667.2 354 666.6C358.5 665.9 362.9 662.3 367.2 662.7C371.5 663 375.6 666.7 379.9 668.6C384.2 670.4 388.4 672.9 392.9 673.8C397.4 674.6 402.2 673.7 406.9 673.5C411.6 673.3 416.3 673.2 420.9 672.6C425.6 672 430.2 671.3 434.7 670.1C439.2 668.9 443.5 666.7 448 665.4C452.5 664.2 457.2 663.8 461.8 662.8C466.3 661.8 470.8 660.4 475.4 659.3C479.9 658.2 486.8 654.8 489 656.3Z",
  ],
  siena: [260.1,281.2],
  dots: [[110,142.1],[225.4,105.1],[324.4,75.5],[346.4,267.9],[401.4,386.3],[489.3,460.3],[550.9,593.5],[423.4,711.9],[137.5,519.5]],
  threads: [
    "M260.1 281.2Q213 182 110 142.1",
    "M260.1 281.2Q278 186 225.4 105.1",
    "M260.1 281.2Q251 165 324.4 75.5",
    "M260.1 281.2Q301 257 346.4 267.9",
    "M260.1 281.2Q352 305 401.4 386.3",
    "M260.1 281.2Q411 325 489.3 460.3",
    "M260.1 281.2Q468 379 550.9 593.5",
    "M260.1 281.2Q428 464 423.4 711.9",
    "M260.1 281.2Q151 376 137.5 519.5",
  ],
};
export function italy(head) {
  const [x, y] = ITALY.siena;
  return `<div class="italy" data-italy>
          <div class="italy__pin">
            ${head}
            <div class="italy__art" aria-hidden="true">
              <svg viewBox="0 0 660 780" focusable="false">
                <defs><linearGradient id="italy-ribbon" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="560" y2="720"><stop offset="0" stop-color="#e87c61"/><stop offset=".5" stop-color="#a8606a"/><stop offset="1" stop-color="#51394f"/></linearGradient>
                <mask id="italy-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="660" height="780"><g class="italy__reveal">${ITALY.threads.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join("")}</g></mask></defs>
                <g class="italy__coast"><path class="italy__main" pathLength="1" d="${ITALY.main}"/>${ITALY.islands.map((d) => `<path class="italy__island" pathLength="1" d="${d}"/>`).join("")}</g>
                <path class="italy__threads" mask="url(#italy-reveal)" d="${ITALY.threads.join("")}"/>
                <g class="italy__dots">${ITALY.dots.map(([a, b], i) => `<circle style="--i:${i}" cx="${a}" cy="${b}" r="6.5"/>`).join("")}</g>
                <g class="italy__you"><path/><circle r="8"/><text>Tu</text></g>
                <g class="italy__siena" transform="translate(${x} ${y})"><circle r="24"/><circle r="11"/><text x="-78" y="26">Siena</text></g>
              </svg>
            </div>
          </div>
        </div>`;
}

/* — In studio — Siena in one line, in a 1440 x 828 box: roofs, the Duomo with
   its dome and its striped bell tower, roofs, the Torre del Mangia and the
   Palazzo Pubblico. The hills run far past both edges, for wide screens.
   Points are [x, y, radius of the corner]. `data-line`: how far along the line
   each x is, for the script (only the tower's crown leans back over itself). */
const dome = (cx, cy, rx, ry, from, to) => Array.from({ length: 7 }, (_, i) => {
  const t = (from + (to - from) * i / 6) * Math.PI / 180;
  return [cx + rx * Math.cos(t), cy + ry * Math.sin(t), 30];
});
const SIENA = [
  [-1500, 690], [-1180, 640, 160], [-820, 712, 160], [-520, 676, 160], [-260, 716, 120], [-60, 712, 60], [60, 690, 60], [190, 722, 40],
  [262, 722], [262, 676], [300, 648], [338, 676], [338, 700], [392, 700], [392, 662], [456, 662], [456, 690], [500, 690], [500, 618], [540, 618], [540, 592], [574, 570],
  [574, 560], [582, 560], ...dome(628, 560, 46, 64, 192, 258), [620, 496], [620, 470], [628, 452, 3], [636, 470], [636, 496], ...dome(628, 560, 46, 64, 282, 348), [674, 560], [682, 560], [682, 592],
  [712, 592], [712, 396], [720, 396], [734, 340, 3], [748, 396], [756, 396], [756, 618], [790, 618], [790, 668], [836, 640], [882, 668], [882, 690],
  [912, 690], [912, 262], [898, 244], [898, 196], [914, 196], [914, 146], [922, 146], [934, 118, 8], [946, 146], [954, 146], [954, 196], [970, 196], [970, 244], [956, 262], [956, 600],
  [1030, 600], [1030, 556], [1150, 556], [1150, 600], [1226, 600], [1226, 682], [1290, 682], [1290, 650], [1330, 624], [1370, 650], [1370, 700],
  [1420, 712, 30], [1560, 690, 80], [1800, 722, 120], [2140, 668, 160], [2500, 716, 160], [2900, 680],
];
// (`here`: the pin on the little house between the two towers, once the site shows the address.)
export function skyline(here = false) {
  const P = SIENA, n1 = (v) => +v.toFixed(1);
  let d = `M${P[0][0]} ${P[0][1]}`, at = P[0], len = 0;
  const stops = [[0, P[0][0]]], go = (q) => { len += Math.hypot(q[0] - at[0], q[1] - at[1]); at = q; };
  for (let i = 1; i < P.length - 1; i++) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]];
    const u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(b[2] ?? 7, u / 2, v / 2);
    const p = [b[0] + (a[0] - b[0]) * k / u, b[1] + (a[1] - b[1]) * k / u], q = [b[0] + (c[0] - b[0]) * k / v, b[1] + (c[1] - b[1]) * k / v];
    d += `L${n1(p[0])} ${n1(p[1])}Q${n1(b[0])} ${n1(b[1])} ${n1(q[0])} ${n1(q[1])}`;
    go(p); stops.push([len, p[0]]);
    for (let s = 1; s <= 6; s++) { const f = s / 6, g = 1 - f; go([g * g * p[0] + 2 * g * f * b[0] + f * f * q[0], g * g * p[1] + 2 * g * f * b[1] + f * f * q[1]]); }
    stops.push([len, q[0]]);
  }
  const z = P.at(-1);
  d += `L${z[0]} ${z[1]}`; go(z); stops.push([len, z[0]]);
  const bells = [420, 436, 452, 468, 484, 500, 516, 532, 548, 564, 580, 596].map((y) => `M724 ${y}H744`).join("");
  return `<div class="siena__art" aria-hidden="true">
            <svg viewBox="0 0 1440 828" preserveAspectRatio="xMaxYMax meet" focusable="false" data-line="${stops.map(([l, x]) => (l / len).toFixed(4).slice(1) + " " + Math.round(x)).join(",").replace(".0000 -1500", "0 -1500").replace(/\.0000 2900$/, "1 2900")}">
              <defs><linearGradient id="siena-ribbon" gradientUnits="userSpaceOnUse" x1="250" x2="960" y1="0" y2="0"><stop offset="0" stop-color="#51394f"/><stop offset=".5" stop-color="#a8606a"/><stop offset="1" stop-color="#e87c61"/></linearGradient>
              <linearGradient id="siena-ground" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="120" y2="828"><stop offset="0" stop-color="#f3cfc3" stop-opacity=".62"/><stop offset="1" stop-color="#f3cfc3" stop-opacity="0"/></linearGradient>
              <clipPath id="siena-past"><rect class="siena__past" x="-1500" y="0" width="4400" height="900"/></clipPath></defs>
              <path class="siena__ground" clip-path="url(#siena-past)" d="${d}L2900 900L-1500 900Z"/>
              <path class="siena__bits" data-x="756" d="${bells}"/>
              <path class="siena__bits" data-x="970" d="M927.5 192V171.5a6.5 6.5 0 0 1 13 0V192M934 300v16M934 380v16M934 460v16"/>
              ${[1056, 1083, 1110].map((x, i) => `<path class="siena__lamp" style="--i:${i}" d="M${x} 594V584a7 7 0 0 1 14 0V594Z"/>`).join("")}
              <path class="siena__line" pathLength="1" d="${d}"/>${here ? `
              <g transform="translate(836 636)"><g class="siena__here"><path d="M0 0C-7 -15 -27 -28 -27 -48a27 27 0 1 1 54 0C27 -28 7 -15 0 0Z"/><circle cy="-48" r="9.5"/></g></g>` : ""}
            </svg>
          </div>`;
}

/* — Ovaio policistico — the ring, in units of its own radius. The ribbon comes
   in from the right, nervous and thin, runs left over the top and once round;
   the further along, the calmer and the thicker. s is the distance along it
   from the top of the ring (before it, on the way in, s is negative). The same
   sums as `ring` in js/08-scenes.js: change both. */
const TURN = 2 * Math.PI, IN = 2;
export const RING = [
  { name: "Ciclo irregolare", y: -.57 }, { name: "Acne", y: -.19 }, { name: "Peso", y: .19 }, { name: "Poca energia", y: .57 },
];
const mix = (u) => {
  const C = [[0x51, 0x39, 0x4f], [0xa8, 0x60, 0x6a], [0xe8, 0x7c, 0x61]], k = u < .5 ? 0 : 1, f = u < .5 ? u * 2 : u * 2 - 1;
  return "#" + C[k].map((v, j) => Math.round(v + (C[k + 1][j] - v) * f).toString(16).padStart(2, "0")).join("");
};
function stillRing() {
  const from = -4.2, runs = [], S = [];
  const u = (s) => Math.min(1, Math.max(0, (s + IN) / (IN + TURN)));
  const long = (s) => .186 + Math.pow(u(s), 1.2) * 2.14;
  const at = (s, p) => {
    const k = u(s), a = .15 * Math.pow(1 - k, 1.8) * Math.min(1, k * 9 + .3) * Math.sin(p), t = -Math.PI / 2 - s;
    return s < 0 ? [-s, -1 - a] : [(1 + a) * Math.cos(t), (1 + a) * Math.sin(t)];
  };
  // (The phase counts from where it starts to calm down, whatever came before.)
  let ph = 0; for (let s = -IN; s > from; s -= .02) ph -= .02 / long(s) * TURN;
  for (let s = from; s < TURN;) { S.push([s, at(s, ph)]); const d = Math.min(long(s) / 12, .09, TURN - s) || TURN; ph += d / long(s) * TURN; s += d; }
  S.push([TURN, at(TURN, ph)]);
  const xy = (q) => q.map((v) => Math.round(v * 1000)).join(" "), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // (Through the middles, with the points as handles: no corners.)
  for (let i = 0, last = S[0][1]; i < S.length - 1;) {
    const s0 = S[i][0]; let d = "M" + xy(last);
    for (let j = 0; j < 4 && i < S.length - 1; j++, i++) { last = i === S.length - 2 ? S[i + 1][1] : mid(S[i][1], S[i + 1][1]); d += "Q" + xy(S[i][1]) + " " + xy(last); }
    const k = u((s0 + S[i][0]) / 2);
    runs.push(`<path stroke="${mix(k)}" stroke-width="${Math.round(24 + 135 * Math.pow(k, 1.1))}" d="${d}"/>`);
  }
  return runs.join("");
}
export function ring(word) {
  const days = Array.from({ length: 28 }, (_, i) => { const t = -Math.PI / 2 - i / 28 * TURN; return `<circle cx="${Math.round(830 * Math.cos(t))}" cy="${Math.round(830 * Math.sin(t))}" r="12"/>`; }).join("");
  const pins = RING.map(({ y }) => { const x = Math.sqrt(1 - y * y) * 1000; return `<g><path d="M${Math.round(x) + 60} ${y * 1000}H1125"/><circle cx="${Math.round(x)}" cy="${y * 1000}" r="33"/></g>`; }).join("");
  return `<div class="ring__stage">
          <canvas class="ring__live" aria-hidden="true"></canvas>
          <div class="ring__hub">
            <div class="ring__art" role="img" aria-label="Un nastro che arriva irregolare e si chiude in un cerchio, con ventotto punti all’interno.">
              <svg class="ring__still" viewBox="-1000 -1000 2000 2000" aria-hidden="true" focusable="false"><g class="ring__days">${days}</g><g class="ring__band">${stillRing()}</g><g class="ring__pins">${pins}</g></svg>
              <span class="ring__word" aria-hidden="true">${word}</span>
            </div>
            <ul class="ring__names" aria-label="Sintomi">
${RING.map(({ name, y }) => `              <li style="--y:${y}"><span>${name}</span></li>`).join("\n")}
            </ul>
          </div>
        </div>`;
}
