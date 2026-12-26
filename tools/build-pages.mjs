#!/usr/bin/env node
// Builds the inner pages from content/pages.mjs into <slug>/index.html, and
// writes the shared header, menu and footer into every page between their
// markers (index.html and privacy.html included), so all pages stay alike.
// Plain HTML out; no build step for visitors. Run: node tools/build-pages.mjs
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../content/pages.mjs";
import { STUDIO, GOOGLE, FIRST_VISIT, VIDEOS, isGap } from "../content/riccardo.mjs";
import { illus, ILLUS_DEFS } from "./illus.mjs";
import { gut, tract, wave, italy, ring, skyline } from "./scenes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://YOUR-DOMAIN.it/";
const MARK = "M15 55C13 34 21 11 35 11C49 11 50 32 33 33C27 33 26 37 30 41C36 47 46 51 56 51";
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M14 6l6 6-6 6"/></svg>';
const WA = '<a href="https://wa.me/393513123512" target="_blank" rel="noopener" class="nowrap">+39 351 312 3512</a>';

export const NAV = [
  ["ovaio-policistico/", "Ovaio policistico"], ["come-funziona/", "Come funziona"], ["chi-sono/", "Chi sono"], ["#domande", "Domande"],
];
// The menu (Paolo, 2026-12-07: a proper one on every screen): the pages in
// large type, the paths beside them, then how to reach Riccardo.
const MENU_MAIN = [
  // (Paolo, 2026-12-08: «Storie reali» and «Domande frequenti» out,
  // «Online in tutta Italia» in, out of the paths.)
  ["", "Home"], ["chi-sono/", "Chi sono"], ["come-funziona/", "Come funziona"], ["online/", "Online in tutta Italia"],
  ["#parliamone", "Contatti"],
];
const SUB = [["colon-irritabile/", "Colon irritabile"], ["gastrite/", "Gastrite e reflusso"], ["mici/", "MICI"], ["sibo/", "SIBO"]];

export function sprite(full = true) {
  return `  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="brand-ribbon" gradientUnits="userSpaceOnUse" x1="14" y1="54" x2="56" y2="50"><stop offset="0" stop-color="#51394f"/><stop offset=".55" stop-color="#8d5a68"/><stop offset="1" stop-color="#e87c61"/></linearGradient>
      <linearGradient id="brand-ribbon-dark" gradientUnits="userSpaceOnUse" x1="14" y1="54" x2="56" y2="50"><stop offset="0" stop-color="#fff8ee"/><stop offset=".55" stop-color="#f2d8ce"/><stop offset="1" stop-color="#e87c61"/></linearGradient>
      ${ILLUS_DEFS}
    </defs>
    <symbol id="mark" viewBox="9 5 54 56"><path d="${MARK}" fill="none" style="stroke:var(--mark-paint)" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>${full ? `
    <symbol id="sprig" viewBox="-10 -14 140 260"><path vector-effect="non-scaling-stroke" d="M58 236C50 196 26 168 34 128C40 96 84 88 92 116C100 146 54 156 46 124C38 92 66 58 82 30C88 18 90 6 88 -4"/><path vector-effect="non-scaling-stroke" d="M66 236C58 198 36 170 42 130"/><circle cx="88" cy="-4" r="4" fill="#e87c61" stroke="none"/></symbol>` : ""}
  </svg>`;
}

// The header and its phone menu. On the home page «Parliamone» opens the
// questionnaire in place; elsewhere it leads there.
export function header(root, home = false) {
  const talk = home ? 'href="#questionario" data-open-quiz' : `href="${root}#questionario"`;
  return `<!-- header:start (written by tools/build-pages.mjs) -->
  <header class="site-header">
    <div class="site-header__inner">
      <a class="brand" href="${home ? "#top" : root}">
        <svg class="brand__mark" aria-hidden="true" focusable="false"><use href="#mark"/></svg>
        <span class="brand__text"><span class="brand__name">Riccardo Lucioli</span> <span class="brand__role">Nutrizionista</span></span>
      </a>
      <nav class="site-nav" aria-label="Principale">
${NAV.map(([h, l]) => `        <a class="site-nav__link" href="${root}${h}">${l}</a>`).join("\n")}
        <a class="btn btn--small btn--talk" ${talk}>Parliamone ${ARROW}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu"><span class="menu-btn__label">Menu</span><span class="menu-btn__lines" aria-hidden="true"></span></button>
      </nav>
    </div>
  </header>
  <div class="site-menu" id="site-menu" hidden>
    <svg class="site-menu__ribbon" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path pathLength="1" d="M1560 -60C1240 80 1180 330 1290 470C1400 610 1250 760 1030 700C820 640 880 430 1060 470C1250 512 1120 860 760 980"/></svg>
    <div class="site-menu__inner">
      <nav class="site-menu__main" aria-label="Tutte le pagine">
        <ol>
${MENU_MAIN.map(([h, l], i) => `          <li><a href="${h === "" && home ? "#top" : root + h}"><span class="site-menu__num">${String(i + 1).padStart(2, "0")}</span><span class="site-menu__word">${l}</span></a></li>`).join("\n")}
        </ol>
      </nav>
      <div class="site-menu__side">
        <div class="site-menu__group">
          <p class="site-menu__label">Percorsi</p>
          <ul class="site-menu__paths">
            <li><a href="${root}ovaio-policistico/">Ovaio policistico</a></li>
            <li><a href="${root}intestino/">Intestino e digestione</a>
              <ul class="site-menu__sub">${SUB.map(([h, l]) => `<li><a href="${root}intestino/${h}">${l}</a></li>`).join("")}</ul></li>
            <li><a href="${root}ormoni-dimagrimento/">Ormoni e dimagrimento</a></li>
          </ul>
        </div>
        <div class="site-menu__group site-menu__reach">
          <div><p class="site-menu__label">Scrivimi</p><p><a href="https://wa.me/393513123512" target="_blank" rel="noopener">WhatsApp <span class="nowrap">+39 351 312 3512</span></a><br><a href="https://www.instagram.com/riccardo_lucioli_nutrizionista/" target="_blank" rel="noopener">Instagram @riccardo_lucioli_nutrizionista</a></p></div>
          <div><p class="site-menu__label">Dove</p><p>Siena<br>e online in tutta Italia</p></div>
        </div>
        <a class="btn site-menu__cta" ${talk}>Parliamone ${ARROW}</a>
      </div>
    </div>
  </div>
  <!-- header:end -->`;
}

export function footer(root, home = false) {
  // The close (Paolo, 2026-12-06): the plum rises in a gentle curve, the
  // line and a last «Parliamone», the links, then the name set as large as
  // the page is wide, its letters rising in as it arrives.
  const UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M6 11l6-6 6 6"/></svg>';
  return `<!-- footer:start (written by tools/build-pages.mjs) -->
  <footer class="site-footer">
    <svg class="site-footer__wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 90V58C260 8 560 -6 820 26C1060 56 1260 60 1440 22V90Z"/></svg>
    <div class="site-footer__inner">
      <div class="site-footer__top">
        <p class="site-footer__line">Il tuo percorso <em>verso l’equilibrio.</em></p>
        <a class="btn btn--large site-footer__cta" href="${home ? "#questionario" : root + "#questionario"}"${home ? " data-open-quiz" : ""}>Parliamone ${ARROW}</a>
      </div>
      <div class="site-footer__cols">
        <div class="site-footer__col">
          <p class="site-footer__label">Percorsi</p>
          <ul><li><a href="${root}ovaio-policistico/">Ovaio policistico</a></li><li><a href="${root}intestino/">Intestino e digestione</a></li><li><a href="${root}ormoni-dimagrimento/">Ormoni e dimagrimento</a></li></ul>
        </div>
        <div class="site-footer__col">
          <p class="site-footer__label">Il sito</p>
          <ul>${MENU_MAIN.slice(1).map(([h, l]) => `<li><a href="${root}${h}">${l}</a></li>`).join("")}</ul>
        </div>
        <div class="site-footer__col">
          <p class="site-footer__label">Scrivimi</p>
          <ul><li><a href="https://wa.me/393513123512" target="_blank" rel="noopener">WhatsApp <span class="nowrap">+39 351 312 3512</span></a></li><li><a href="https://www.instagram.com/riccardo_lucioli_nutrizionista/" target="_blank" rel="noopener">Instagram @riccardo_lucioli_nutrizionista</a></li></ul>
        </div>
        <div class="site-footer__col site-footer__where">
          <p class="site-footer__label">Dove</p>
          <p>Siena<br>e online in tutta Italia</p>
        </div>
      </div>
      <p class="site-footer__word" aria-hidden="true"><svg class="site-footer__mark" focusable="false"><use href="#mark"/></svg><span class="site-footer__name">Riccardo <em>Lucioli</em></span></p>
      <div class="site-footer__legal">
        <p>© 2026 Riccardo Lucioli · Nutrizionista · P.IVA 01534840523 · <a href="${root}privacy.html">Privacy e cookie</a> · <span class="site-footer__credit">Sito di Egida Studio</span></p>
        <a class="site-footer__up" href="#top" data-to-top>Torna su ${UP}</a>
      </div>
    </div>
  </footer>
  <!-- footer:end -->`;
}

// What is still missing is not drawn (Paolo's choice, 2026-12-25): the gap goes,
// and its section too when nothing else is left in it.
function filled(sections) {
  return sections.map((s) => {
    if (s.type === "text" || s.type === "bio") { const body = s.body.filter((p) => !isGap(p)); return { ...s, body: body.length ? body : s.until || [] }; }
    if (s.type === "chat") return { ...s, items: s.items.filter((qa) => !qa.some(isGap)) };
    if (s.type === "list") return { ...s, columns: s.columns.map((c) => ({ ...c, items: c.items.filter((x) => !isGap(x)) })).filter((c) => c.items.length) };
    return s;
  }).filter((s) => s.type === "text" ? s.body.length || s.quote : s.type === "chat" ? s.items.length : s.type === "list" ? s.columns.length : true);
}

const esc = (s) => s.replace(/<[^>]+>/g, "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");

// The programme's four phases as the animated path (Paolo, 2026-12-05: moved
// here from the home page). js/04-ribbon.js runs it with the programme fixed;
// without motion it is the same list along the ribbon.
function processSection(s, i) {
  const CHECK = '<svg class="pstep__check" viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.6 7.4-8"/></svg>';
  const steps = s.steps.map((st, j) => {
    const n = String(j + 1).padStart(2, "0");
    return `              <li class="pstep">
                <span class="pstep__big" aria-hidden="true">${n}</span><span class="pstep__node station" aria-hidden="true"><span class="pstep__num">${n}</span>${CHECK}</span>
                <div class="pstep__text">
                  <h3>${st.title}</h3>
                  <p>${st.body}</p>
                </div>
              </li>`;
  }).join("\n");
  return `      <section class="j-sec process process--page" id="percorso" data-programme-fixed="${s.programme}" aria-labelledby="s${i}">
        <div class="process__pin">
          <p class="process__status sr-only" aria-live="polite" aria-atomic="true"></p>
          <div class="process__world">
            <svg class="process__under" aria-hidden="true" focusable="false"></svg>
            <svg class="process__path" aria-hidden="true" focusable="false"></svg>
            <div class="process__head">
              <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${String(i).padStart(2, "0")}</span>${s.eyebrow}</p>
              <h2 id="s${i}">${s.title}</h2>${s.lead ? `\n              <p class="lead">${s.lead}</p>` : ""}
            </div>
            <ol class="process__steps">
${steps}
            </ol>
            <div class="process__end">
              <p class="eyebrow">Come si inizia</p>
              <h2>Iniziare è semplice. <em>La prima call è gratuita.</em></h2>
              <p class="lead">Compili il questionario in pochi minuti, ci sentiamo in una call gratuita e senza impegno, poi decidi tu se iniziare.</p>
            </div>
          </div>
        </div>
      </section>`;
}

// (Paolo, 2026-12-07: the inner pages felt rough beside the home.) Each
// section now follows the home's editorial language: a numbered chapter
// mark, the headline with its note set beside it, and a composition that
// uses the whole width (split text, a stepped route, a plum panel, an index
// of large rows), not one narrow column between hairlines.
const CHECK = '<svg class="pg-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.5l3.6 3.6 7.4-8"/></svg>';
const num = (i) => String(i).padStart(2, "0");
// A printed tape (as in the home's «Come iniziare»): a band along a curl,
// its words running along it, drawn in by a mask as it comes into view
// (js/07-page.js). The gradient lives in the first one and serves both.
const TAPE_A = "M340 36C220 8 92 54 104 150C116 246 262 250 252 168C242 88 96 118 78 230C60 342 160 420 250 452C292 467 320 482 352 500";
const TAPE_B = "M-40 36C80 8 208 54 196 150C184 246 38 250 48 168C58 88 204 118 222 230C240 342 140 420 50 452C8 467 -20 482 -52 500";
function jtape(k, d, text) {
  const words = Array(5).fill(text.toUpperCase() + " • ").join("");
  const grad = k === "a" ? `<linearGradient id="jtape-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="520"><stop offset="0" stop-color="#51394f"/><stop offset=".55" stop-color="#8d5a68"/><stop offset="1" stop-color="#e87c61"/></linearGradient>` : "";
  return `          <svg class="tape jtape jtape--${k}" viewBox="0 0 300 520" aria-hidden="true" focusable="false"><defs>${grad}<mask id="jtape-${k}-m" maskUnits="userSpaceOnUse" x="-60" y="-60" width="420" height="640"><path class="tape__reveal" pathLength="1" d="${d}"/></mask></defs><g mask="url(#jtape-${k}-m)"><path class="tape__band" d="${d}"/><text class="tape__text"><textPath href="#jtape-${k}-p" startOffset="0">${words}</textPath></text></g><path id="jtape-${k}-p" class="tape__guide" d="${d}"/></svg>`;
}

function head(s, i, side = true) {
  return `<div class="pg-head${s.lead && side ? " pg-head--note" : ""}">
          <div class="pg-head__main">
            <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
            <h2 id="s${i}" data-lines>${s.title}</h2>
          </div>${s.lead ? `\n          <p class="lead pg-head__lead">${s.lead}</p>` : ""}
        </div>`;
}

// The edge twirl (Paolo's reference, 2026-12-07): the band curls in from
// the page's edge, loops over itself and leaves again, drawn by the scroll.
const TWIRL = "M-20 6C70 70 150 140 178 238C204 330 176 430 104 452C40 472 -6 440 -60 470C-140 512 -150 300 -12 300C70 300 104 384 96 470C88 556 54 610 6 660";
export function twirl(side, colour, cls = "") {
  return `<svg class="twirl twirl--${side} twirl--${colour}${cls ? " " + cls : ""}" viewBox="0 0 240 640" aria-hidden="true" focusable="false"><path pathLength="1" d="${TWIRL}"/></svg>`;
}

function section(s, root, i) {
  if (s.programme) return processSection(s, i);
  const fix = (html) => html.replace(/href="(?!https?:|#|mailto:|tel:)([^"]*)"/g, (m, h) => `href="${root}${h}"`);
  let inner = "";
  if (s.type === "text") {
    let body = s.body.map((p) => `<p class="pg__p">${p}</p>`).join("\n            ");
    if (s.link) body += `\n            <a class="pg__more" href="${s.link.href}">${s.link.label} ${ARROW}</a>`;
    inner = `<div class="pg-split">
          ${head(s, i, false)}
          <div class="pg-split__body">
            ${body}
          </div>
        </div>`;
    if (s.quote) inner += `\n        <figure class="pg-pull"><span class="pg-pull__mark" aria-hidden="true">“</span><blockquote>${s.quote.text}</blockquote><figcaption><svg class="pg-pull__sig" aria-hidden="true" focusable="false"><use href="#mark"/></svg>${s.quote.by}</figcaption></figure>`;
  } else if (s.type === "bio") {
    // «La mia storia» (2026-12-26): the studio in an arch, Riccardo's head out
    // of its top (one picture), a ribbon passing behind it, the words beside.
    inner = `<div class="pg-bio">
          <figure class="pg-bio__pic"><svg class="twirl pg-bio__rib" viewBox="0 0 1440 636" aria-hidden="true" focusable="false"><path pathLength="1" d="M-162 502C30 564 237 490 365 343C493 196 540 49 684 9C876 -42 1051 49 1259 29C1418 14 1530 -37 1721 -74"/></svg><img src="assets/img/${s.photo}" alt="${s.alt}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"></figure>
          <div class="pg-bio__text">
            <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
            <h2 id="s${i}" data-lines>${s.title}</h2>${s.body.map((p) => `\n            <p class="pg__p">${p}</p>`).join("")}
            <blockquote class="pg-bio__say">${s.say}</blockquote>
          </div>
        </div>`;
  } else if (s.type === "pair") {
    // «A Siena o da casa» (2026-12-26): the two ways, side by side, one ribbon
    // through both.
    inner = `<div class="pg-head pg-head--split">
          <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
          <h2 id="s${i}" data-lines>${s.title}</h2>
          <p class="lead">${s.lead}</p>
        </div>
        <div class="pg-pair">
          <svg class="twirl pg-pair__rib pg-pair__rib--w" viewBox="0 0 1440 880" aria-hidden="true" focusable="false"><path pathLength="1" d="M-315 654C-52 754 115 528 425 528C592 528 664 377 783 377C902 377 950 528 855 553C759 578 735 415 902 314C1129 188 1427 452 1761 188"/></svg>
          <svg class="twirl pg-pair__rib pg-pair__rib--n" viewBox="0 0 390 300" aria-hidden="true" focusable="false"><path pathLength="1" d="M-30 214C40 232 66 150 124 142C190 132 168 52 232 40C300 28 330 70 430 34"/></svg>
${s.items.map((t) => `          <figure class="pg-pair__one"><img src="assets/img/${t.photo}" alt="${t.alt}" width="${t.w}" height="${t.h}" loading="lazy" decoding="async"><figcaption><b>${t.title}</b>${t.note}${t.link ? ` <a href="${t.link.href}">${t.link.label}</a>` : ""}</figcaption></figure>`).join("\n")}
        </div>`;
  } else if (s.type === "cross") {
    // «Cercavi invece…?» (Paolo, 2026-12-08): the other path, in one card,
    // just before the closing band; the whole card is the link.
    return fix(`      <section class="pg-sec pg-sec--cross" aria-labelledby="s${i}">
        <div class="cross">
          <div class="cross__text">
            <p class="eyebrow cross__kicker">Cercavi invece</p>
            <h2 id="s${i}" class="cross__title"><a class="cross__link" href="${s.href}">${s.title}</a></h2>
            <p class="cross__body">${s.body}</p>
            <span class="cross__go" aria-hidden="true">${ARROW}</span>
          </div>
          <figure class="cross__pic"><img src="assets/img/${s.photo}" alt="" width="${s.w}" height="${s.h}" loading="lazy"></figure>
        </div>
      </section>`).replace(/src="assets\//g, `src="${root}assets/`);
  } else if (s.type === "gut") {
    // «Il tuo disturbo, la tua pagina.» (Intestino): the ribbon draws the gut.
    inner = gut(s.cards, head(s, i, false), ARROW);
  } else if (s.type === "wave") {
    // «Quattro fasi» (Ormoni): the wave that settles.
    inner = wave(s.steps, `<div class="pg-head pg-head--split">
              <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
              <h2 id="s${i}" data-lines>${s.title}</h2>
              <p class="lead">${s.lead}</p>
            </div>`);
  } else if (s.type === "rules") {
    // The method's four steps as stacking rows (a condition's page, Paolo
    // 2026-12-08, after the "office rules" reference): each row sticks a
    // little lower than the last, so the next slides up over it and the
    // titles pile up into a list. No ribbon here: Intestino has it.
    // (`scene`: Italy opens the section, with the head beside it: Online.)
    inner = `${s.scene ? italy(head(s, i, false)) : `<div class="pg-head pg-head--split">
            <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
            <h2 id="s${i}" data-lines>${s.title}</h2>${s.lead ? `\n            <p class="lead">${s.lead}${s.link ? ` <a class="pg__more" href="${s.link.href}">${s.link.label} ${ARROW}</a>` : ""}</p>` : ""}
          </div>`}
        <ol class="rules" style="--n:${s.steps.length}">
${s.steps.map((st, j) => `          <li class="rule" style="--i:${j}"><p class="rule__label">${s.label || "Passo"} <span>${num(j + 1)}</span></p><h3>${st.title}</h3><p class="rule__body">${st.body}</p></li>`).join("\n")}
        </ol>`;
  } else if (s.type === "stack") {
    // «Cosa ricevi, in pratica» (Ormoni, Paolo, 2026-12-07): one card at a
    // time, each sliding up over the last as the page scrolls; the ones
    // underneath settle back a little (js/07-page.js).
    inner = `<div class="pg-head pg-head--split">
            <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
            <h2 id="s${i}" data-lines>${s.title}</h2>${s.lead ? `\n            <p class="lead">${s.lead}</p>` : ""}
          </div>
        <ol class="stack" data-stack>
${s.cards.map((c, j) => `          <li class="stack__card stack__card--${c.tone}${c.shot ? " stack__card--shot" : ""}" style="--i:${j}"><div class="stack__inner">${c.shot ? `<div class="stack__shot"><div class="stack__room"><img src="${root}assets/img/${c.shot.src}" alt="${c.shot.alt}" width="${c.shot.w}" height="${c.shot.h}" loading="lazy" decoding="async"></div><img class="stack__head" src="${root}assets/img/${c.shot.head}" alt="" width="220" height="160" loading="lazy" decoding="async"></div>` : ""}<div class="stack__side"><p class="stack__num"><span aria-hidden="true">${num(j + 1)}</span> ${c.when}</p><h3>${c.title}</h3></div><ul class="stack__list">${c.items.map((it) => `<li>${CHECK}<span>${it}</span></li>`).join("")}</ul></div></li>`).join("\n")}
        </ol>`;
  } else if (s.type === "list") {
    inner = `${head(s, i)}
        <div class="pg-cols">
${s.columns.map((c, j) => `          <div class="pg-cols__col${j % 2 ? " pg-cols__col--dark" : ""}"><p class="pg-cols__tag">${num(j + 1)}</p><h3>${c.h}</h3><ul>${c.items.map((it) => `<li>${CHECK}<span>${it}</span></li>`).join("")}</ul></div>`).join("\n")}
        </div>`;
  } else if (s.type === "cards") {
    inner = `${head(s, i)}
        <ul class="pg-index">
${s.cards.map((c, j) => c.href
      ? `          <li><a class="pg-index__row" href="${c.href}"><span class="pg-index__num">${num(j + 1)}</span><span class="pg-index__title">${c.title}</span><span class="pg-index__body">${c.body}</span><span class="pg-index__go" aria-hidden="true">${ARROW}</span></a></li>`
      : `          <li><div class="pg-index__row pg-index__row--soon"><span class="pg-index__num">${num(j + 1)}</span><span class="pg-index__title">${c.title}</span><span class="pg-index__tag">${c.body}</span></div></li>`).join("\n")}
        </ul>`;
  } else if (s.type === "chat") {
    inner = `<div class="pg-split pg-split--chat${s.layout === "stack" ? " pg-split--stack" : ""}">
          ${head(s, i, false)}
          <ol class="chat">
${s.items.map(([q, a]) => `            <li class="chat__q"><p>${q}</p></li>\n            <li class="chat__a"><p>${a}</p></li>`).join("\n")}
          </ol>
        </div>`;
  } else if (s.type === "tiles") {
    inner = `<div class="pg-head pg-head--center">
          <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
          <h2 id="s${i}" data-lines>${s.title}</h2>${s.lead ? `\n          <p class="lead">${s.lead}</p>` : ""}
        </div>
        <ul class="ib-tiles">
${s.cards.map((c, j) => `          <li><a class="ib-tile" href="${c.href}">${illus(c.href.replace(/\/$/, "").split("/").pop())}<span class="ib-tile__num">${num(j + 1)}</span><span class="ib-tile__short">${c.short}</span><span class="ib-tile__foot">${c.title !== c.short ? `<span class="ib-tile__title">${c.title}</span>` : ""}<span class="ib-tile__body">${c.body}</span></span><span class="ib-tile__go" aria-hidden="true">${ARROW}</span></a></li>`).join("\n")}
        </ul>`;
  } else if (s.type === "journey") {
    // «Il mio metodo» (Intestino, 2026-12-07): four short steps down a
    // meandering track; one ribbon curls in from the edge, loops on the
    // way as the page scrolls and leaves off the other edge (js/07-page.js).
    // (Paolo, 2026-12-07, after the "Four steps" reference: a step to a
    // screen, arcs only, big nodes, a visible track, the head set off to
    // the left and two printed tapes curling in from the page's edges.)
    // (Paolo, 2026-12-08: `mirror` turns it round, from the top right down
    // to the bottom left; the tapes swap edges with it.)
    const tapes = (s.tapes || []).map((t, k) => jtape(k ? "b" : "a", (k ? 1 : 0) ^ (s.mirror ? 1 : 0) ? TAPE_B : TAPE_A, t)).join("\n");
    inner = `<div class="journey${s.mirror ? " journey--mirror" : ""}" data-journey>
          <svg class="journey__ribbon" aria-hidden="true" focusable="false"><path class="journey__route"/><path class="journey__line"/></svg>${tapes ? "\n" + tapes : ""}
          <div class="pg-head pg-head--split">
            <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${num(i)}</span>${s.eyebrow}</p>
            <h2 id="s${i}" data-lines>${s.title}</h2>${s.lead ? `\n            <p class="lead">${s.lead}</p>` : ""}
          </div>
          <ol class="journey__steps">
${s.steps.map((st, j) => `            <li class="journey__step"><span class="journey__node" aria-hidden="true">${num(j + 1)}</span><h3>${st.title}</h3><p>${st.body}</p></li>`).join("\n")}
          </ol>
        </div>`;
  } else if (s.type === "stories") {
    inner = `${head(s, i)}
        <p class="pg__p pg__note">${s.note}</p>
        <ul class="pg-stories">
${s.stories.map((n) => `          <li class="pg-story"><figure class="pg-story__pair"><span class="pg-story__shot"><img src="assets/img/story-${n}-before.webp" alt="Prima, fotografia fornita della sequenza ${n}" loading="lazy" decoding="async" data-pic><small>Prima</small></span><span class="pg-story__shot"><img src="assets/img/story-${n}-after.webp" alt="Dopo, fotografia fornita della sequenza ${n}" loading="lazy" decoding="async" data-pic><small>Dopo</small></span></figure><p class="pg-story__num">${num(n)}</p><p>${"<mark class=\"ph\">[DA COMPLETARE: la storia in breve, con il consenso scritto]</mark>"}</p></li>`).join("\n")}
        </ul>`;
  }
  return fix(`      <section class="pg-sec pg-sec--${s.type}${s.scene ? " pg-sec--scene" : ""}" aria-labelledby="s${i}">${s.twirl ? "\n        " + twirl(...s.twirl) : ""}
        ${inner}
      </section>`).replace(/src="assets\//g, `src="${root}assets/`).replace(/href="#questionario"/g, `href="${root}#questionario"`);
}

// A hero of its own (Intestino, 2026-12-07): Riccardo pointing up, the
// symptoms floating around him on a blush disc.
// The big hero (Intestino, Paolo, 2026-12-08, after his own sketch): the
// two words of the title either side of Riccardo, the short line, lead and
// button below on the left, and the printed band across the page covering
// the bottom of his photo.
function bigHero(p, root, crumbHtml) {
  const b = p.big;
  return `    <header class="pg-hero pg-hero--big${b.wide ? " pg-hero--big-wide" : ""}${b.flip ? " pg-hero--big-flip" : ""}${b.desk ? " pg-hero--big-desk" : ""}">
      <nav class="crumbs sr-only" aria-label="Sei qui">${crumbHtml}</nav>
      <svg class="hero-big__ribbon" aria-hidden="true" focusable="false"><path pathLength="1"/></svg>
      <p class="eyebrow hero-big__eyebrow">${p.eyebrow}</p>
      <h1 class="hero-big__title" style="--fit:${Math.min(7.6, 7.6 * 10.5 / Math.max(...b.words.map((w) => w.length))).toFixed(2)};--wem:${(.36 * Math.max(...b.words.map((w) => w.length))).toFixed(2)}"><span class="hero-big__w hero-big__w--1"><span>${b.words[0]}</span></span> <span class="hero-big__w hero-big__w--2"><span>${b.words[1]}</span></span></h1>
      <figure class="hero-big__fig"><img src="${root}assets/img/${b.photo}" alt="${b.alt}" width="${b.w}" height="${b.h}" fetchpriority="high"></figure>
      <div class="hero-big__copy">
        <p class="hero-big__sub">${b.sub.split(" ").map((w, j) => `<span class="hero-big__m"><span style="--j:${j}">${w}</span></span>`).join(" ")}</p>
        <p class="lead">${p.lead}</p>
        <div class="pg-hero__actions"><a class="btn pg-hero__cta" href="${root}#questionario">Parliamone ${ARROW}</a></div>
      </div>
      <div class="marquee pg-marquee hero-big__band" aria-hidden="true">
        <svg class="marquee__art" focusable="false">
          <defs><linearGradient id="marquee-ribbon-hero" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#51394f"/><stop offset=".6" stop-color="#8d5a68"/><stop offset="1" stop-color="#e87c61"/></linearGradient></defs>
          <path class="marquee__band" id="marquee-path-hero" d="M0 0" style="stroke:url(#marquee-ribbon-hero)"/>
          <text class="marquee__text"><textPath href="#marquee-path-hero">${b.band.repeat(3)}</textPath></text>
        </svg>
      </div>
    </header>`;
}

function tractHero(p, root, crumbHtml) {
  // A condition's page (Paolo, 2026-12-25): the words on the left, and on the
  // right the gut as Intestino draws it, with this condition's stretch lit
  // (tools/scenes.mjs).
  const a = p.tract;
  return `    <header class="pg-hero pg-hero--tract">
      <nav class="crumbs" aria-label="Sei qui">${crumbHtml}</nav>
      <div class="tract__title">
        <p class="eyebrow">${p.eyebrow}</p>
        <h1 data-lines>${p.h1}</h1>
      </div>
      <p class="lead tract__lead">${p.lead}</p>
      <div class="pg-hero__actions"><a class="btn pg-hero__cta" href="${root}#questionario">Parliamone ${ARROW}</a><a class="pg__more" href="#s1">${p.sections[0].eyebrow} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></a></div>
      ${tract(a.cards, a.slug, root)}
    </header>`;
}

function ringHero(p, root, crumbHtml) {
  // Ovaio policistico (Paolo's choice, 2026-12-25): the words on the left; an
  // uneven ribbon comes in from the right, goes round once and settles into a
  // circle as the page scrolls (tools/scenes.mjs, js/08-scenes.js).
  return `    <header class="pg-hero pg-hero--ring" data-ring>
      <div class="ring__pin">
        <nav class="crumbs" aria-label="Sei qui">${crumbHtml}</nav>
        <div class="ring__copy">
          <p class="eyebrow">${p.eyebrow}</p>
          <h1 data-lines>${p.h1}</h1>
          <p class="lead">${p.lead}</p>
          <div class="pg-hero__actions"><a class="btn pg-hero__cta" href="${root}#questionario">Parliamone ${ARROW}</a><a class="pg__more" href="#s1">${p.sections[0].eyebrow} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></a></div>
        </div>
        ${ring(p.ring.word)}
      </div>
    </header>`;
}

// The page's structured data: its breadcrumbs, plus what the page is about
// (a condition, a service, a person) and its questions.
function structured(p, ld, url) {
  const out = [ld];
  const riccardo = { "@type": "Person", "@id": SITE + "#riccardo", name: "Riccardo Lucioli", jobTitle: "Nutrizionista" }; // (the home's Person)
  if (p.condition) out.push({ "@context": "https://schema.org", "@type": "MedicalWebPage", name: p.title, description: p.description, url, inLanguage: "it-IT", about: { "@type": "MedicalCondition", ...p.condition }, author: riccardo });
  if (p.service) out.push({ "@context": "https://schema.org", "@type": "Service", name: p.service.name, serviceType: p.service.serviceType, description: p.description, url, provider: { ...riccardo, url: SITE }, areaServed: { "@type": "Country", name: p.service.areaServed }, availableChannel: { "@type": "ServiceChannel", serviceUrl: url } });
  const strip = (h) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const qa = p.sections.filter((s) => s.type === "chat").flatMap((s) => s.items);
  if (p.person) out.push({ "@context": "https://schema.org", "@type": "ProfilePage", url, mainEntity: { ...riccardo, url: SITE, alumniOf: { "@type": "CollegeOrUniversity", name: p.person.alumniOf } } });
  // (FAQ rich results go only to well-known government and health sites
  // since 2023, and the same answers recur across pages: marked up once.)
  if (p.faqSchema && qa.length) out.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: strip(q), acceptedAnswer: { "@type": "Answer", text: strip(a) } })) });
  return out.length === 1 ? ld : out;
}

function page(p) {
  if (!p.big && !p.tract && !p.ring) throw new Error(`${p.slug}: no hero (big, tract or ring)`);
  const depth = p.slug.split("/").length, root = "../".repeat(depth);
  const url = `${SITE}${p.slug}/`;
  const crumbs = [{ href: "", label: "Home" }].concat(p.crumbs);
  const crumbHtml = crumbs.map((c, i) => i === crumbs.length - 1 ? `<span aria-current="page">${c.label}</span>` : `<a href="${root}${c.href}">${c.label}</a>`).join('<span aria-hidden="true"> / </span>');
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: i === crumbs.length - 1 ? url : SITE + (c.href || "") })) };
  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- Page transitions: a page reached through the ribbon starts covered
       (decided before the first paint); js/06-motion.js sweeps it away. -->
  <script>try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&sessionStorage.getItem("rl-cover")){sessionStorage.removeItem("rl-cover");sessionStorage.setItem("rl-opened","1");document.documentElement.classList.add("is-covering");window.rlOpening=new Promise(function(r){window.rlOpened=r;});setTimeout(function(){document.documentElement.classList.remove("is-covering");window.rlOpened();},4000);}}catch(e){}</script>
  <script>if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("js-illus");</script>
  <title>${p.title}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#fff8ee">
  <link rel="icon" href="${root}favicon.ico" sizes="48x48">
  <link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="Riccardo Lucioli · Nutrizionista">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}assets/img/og-share.jpg">
  <link rel="preload" href="${root}assets/fonts/InstrumentSerif-regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${root}assets/fonts/InstrumentSerif-italic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${root}assets/fonts/Figtree-variable.woff2" as="font" type="font/woff2" crossorigin>
  <!-- The tab turns cream as soon as the page answers (Paolo, 2026-12-23: no
       black flash). A browser in dark mode shows an empty tab in black, and a
       stylesheet in the <head> kept it empty until it had all arrived: so the
       ground is set here and the stylesheet opens the <body>. The empty script
       makes Firefox wait for it before drawing anything unstyled. -->
  <meta name="color-scheme" content="light">
  <style>html{background:#fff8ee}html.is-covering{background:#3f243b}</style>
  <script type="application/ld+json">${JSON.stringify(structured(p, ld, url))}</script>
</head>
<body id="top" class="pg-body">
  <link rel="stylesheet" href="${root}css/styles.css">
  <script> </script>
<!-- Generated by tools/build-pages.mjs from content/pages.mjs: edit those, not this file. -->
${sprite(true)}
  ${header(root)}

  <main class="pg" id="main">
${(p.big ? bigHero : p.ring ? ringHero : tractHero)(p, root, crumbHtml)}

${p.sections.map((s, i) => section(s, root, i + 1)).join("\n\n")}

${p.ctaMarquee ? `      <div class="marquee marquee--end pg-marquee" aria-hidden="true">
        <svg class="marquee__art" focusable="false">
          <defs><linearGradient id="marquee-ribbon" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#51394f"/><stop offset=".6" stop-color="#8d5a68"/><stop offset="1" stop-color="#e87c61"/></linearGradient></defs>
          <path class="marquee__band" id="marquee-path-end" d="M0 0"/>
          <text class="marquee__text"><textPath href="#marquee-path-end">${"Il primo passo • Bastano pochi minuti • Poi ne parliamo insieme • ".repeat(3)}</textPath></text>
        </svg>
      </div>

` : ""}      <section class="pg-cta" aria-labelledby="pg-cta-title">
${p.ctaTwirl ? "        " + twirl(...p.ctaTwirl) + "\n" : ""}        <svg class="pg-cta__sprig sprig" aria-hidden="true" focusable="false"><use href="#sprig"/></svg>
        <p class="eyebrow"><span class="chapter-num" aria-hidden="true">${String(p.sections.filter((s) => s.type !== "cross").length + 1).padStart(2, "0")}</span>Il primo passo</p>
        <h2 id="pg-cta-title" data-lines>Capiamo insieme <em>da dove partire.</em></h2>
        <p class="lead">Compila il questionario, bastano pochi minuti. Poi ci sentiamo in una prima call gratuita e senza impegno, per capire la tua situazione e decidere insieme come procedere.</p>
        <a class="btn btn--large pg-cta__btn" href="${root}#questionario">Inizia il questionario ${ARROW}</a>
        <p class="final__small">Preferisci scrivere? WhatsApp: ${WA}</p>
      </section>${p.back ? `\n    <a class="back-pill" href="${root}${p.back.href}" data-back><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M10 6l-6 6 6 6"/></svg><span><small>Torna al</small> ${p.back.label}</span></a>` : ""}
  </main>

  ${footer(root)}

${p.sections.some((s) => s.programme) ? `  <script src="${root}js/03-programme-geometry.js"></script>
  <script src="${root}js/04-ribbon.js"></script>
` : ""}  <script src="${root}assets/vendor/lenis.min.js"></script>
  <script src="${root}js/06-motion.js"></script>
  <script src="${root}js/07-page.js"></script>
${p.sections.some((s) => s.scene || s.type === "gut" || s.type === "wave") || p.tract || p.ring ? `  <script src="${root}js/08-scenes.js"></script>\n` : ""}</body>
</html>
`;
}

function patch(file, root, home) {
  const path = join(ROOT, file);
  let html = readFileSync(path, "utf8");
  html = html.replace(/<!-- header:start[\s\S]*?<!-- header:end -->/, header(root, home).trim());
  html = html.replace(/<!-- footer:start[\s\S]*?<!-- footer:end -->/, footer(root, home).trim());
  writeFileSync(path, html);
}

for (const raw of pages) {
  const p = { ...raw, sections: filled(raw.sections) };
  const out = join(ROOT, p.slug, "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, page(p));
  console.log("wrote", p.slug + "/index.html");
}
// The page for a lost address (2026-12-09): served from any depth, so every
// link and asset is from the site's root. The ribbon walks in, tangles and
// stops loose; the way back is set out beside it.
const NF_PATH = "M-80 742C160 770 330 690 500 672C690 652 740 724 896 664C1040 608 990 440 866 474C742 508 812 668 976 646C1140 624 1190 400 1090 338C990 276 930 424 1036 446C1150 470 1224 330 1306 262";
writeFileSync(join(ROOT, "404.html"), `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pagina non trovata · Riccardo Lucioli</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#fff8ee">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preload" href="/assets/fonts/InstrumentSerif-regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/InstrumentSerif-italic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/Figtree-variable.woff2" as="font" type="font/woff2" crossorigin>
  <!-- The tab turns cream as soon as the page answers (Paolo, 2026-12-23: no
       black flash). A browser in dark mode shows an empty tab in black, and a
       stylesheet in the <head> kept it empty until it had all arrived: so the
       ground is set here and the stylesheet opens the <body>. The empty script
       makes Firefox wait for it before drawing anything unstyled. -->
  <meta name="color-scheme" content="light">
  <style>html{background:#fff8ee}html.is-covering{background:#3f243b}</style>
</head>
<body id="top" class="pg-body nf-body">
  <link rel="stylesheet" href="/css/styles.css">
  <script> </script>
<!-- Generated by tools/build-pages.mjs: edit that, not this file. -->
${sprite(false)}
  ${header("/")}

  <main class="nf" id="main">
    <svg class="nf__ribbon" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs><linearGradient id="nf-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1340" y2="0"><stop offset="0" stop-color="#51394f"/><stop offset=".6" stop-color="#8d5a68"/><stop offset="1" stop-color="#e87c61"/></linearGradient></defs>
      <path class="nf__track" d="${NF_PATH}"/>
      <path class="nf__band" pathLength="1" d="${NF_PATH}"/>
      <circle class="nf__end" cx="1306" cy="262" r="15"/>
    </svg>
    <div class="nf__copy">
      <p class="eyebrow"><span class="chapter-num" aria-hidden="true">404</span>Pagina non trovata</p>
      <h1>Qui il filo<br> <em>si è perso.</em></h1>
      <p class="lead">La pagina che cercavi non c’è, o ha cambiato indirizzo. Riprendiamo il percorso da uno di questi punti.</p>
      <a class="btn btn--large" href="/">Torna alla home ${ARROW}</a>
      <ul class="nf__links">
        <li><a href="/ovaio-policistico/">Ovaio policistico</a></li>
        <li><a href="/intestino/">Intestino e digestione</a></li>
        <li><a href="/ormoni-dimagrimento/">Ormoni e dimagrimento</a></li>
        <li><a href="/come-funziona/">Come funziona</a></li>
        <li><a href="/chi-sono/">Chi sono</a></li>
      </ul>
    </div>
  </main>

  ${footer("/")}

  <script src="/assets/vendor/lenis.min.js"></script>
  <script src="/js/06-motion.js"></script>
</body>
</html>
`);
console.log("wrote 404.html");
patch("index.html", "", true);
// The home's skyline (tools/scenes.mjs), between its own markers.
const HOME = join(ROOT, "index.html");
writeFileSync(HOME, readFileSync(HOME, "utf8").replace(/<!-- skyline:start[\s\S]*?<!-- skyline:end -->/, () => `<!-- skyline:start (written by tools/build-pages.mjs) -->
          ${skyline(!isGap(STUDIO.street))}
          <!-- skyline:end -->`));
// What Riccardo has told us so far (content/riccardo.mjs), between its markers.
const slot = (html, key, inner) => {
  const at = new RegExp(`<!-- ${key}:start -->[\\s\\S]*?<!-- ${key}:end -->`);
  if (!at.test(html)) throw new Error(`no ${key} marker`);
  return html.replace(at, () => `<!-- ${key}:start -->${inner}<!-- ${key}:end -->`);
};
const has = (v) => !isGap(v), AWAY = 'target="_blank" rel="noopener"';
const town = (STUDIO.postcode ? STUDIO.postcode + " " : "") + "Siena", address = has(STUDIO.street) ? `${STUDIO.street}, ${town}` : "";
const facts = [["Dove", address && `${STUDIO.street}, <span class="nowrap">${town}</span>`], ["Quando", STUDIO.when], ["Come arrivare", STUDIO.how]].filter(([, v]) => has(v));
const map = address && (STUDIO.map || "https://www.google.com/maps/search/?api=1&amp;query=" + encodeURIComponent(address));
const reviews = GOOGLE.reviews.filter((r) => has(r.name) && has(r.text));
let home = readFileSync(HOME, "utf8");
home = slot(home, "google", (has(GOOGLE.profile) ? `
        <p class="praise__all"><a href="${GOOGLE.profile}" ${AWAY}>Leggi tutte le recensioni su Google</a></p>` : "") + (reviews.length ? `
        <div class="reviews" data-reviews role="group" aria-label="Recensioni dei pazienti">
          <ul class="reviews__src">
${reviews.map((r) => `            <li><b>${r.name}</b><p>${r.text}</p></li>`).join("\n")}
          </ul>
        </div>` : "") + "\n        ");
home = slot(home, "studio", (facts.length ? `
            <dl class="siena__facts">
${facts.map(([k, v]) => `              <div><dt>${k}</dt><dd>${v}</dd></div>`).join("\n")}
            </dl>` : "") + (map ? `
            <p class="siena__go"><a class="siena__map" href="${map}" ${AWAY}>Apri in Google Maps</a></p>` : "") + "\n            ");
home = slot(home, "visit", has(FIRST_VISIT) ? " " + FIRST_VISIT : "");
for (const [file, v] of Object.entries(VIDEOS)) {
  home = slot(home, file, has(v.name) ? `<i class="vid__name">${v.name}</i>` : "");
  home = slot(home, file + "-line", has(v.name) && has(v.line) ? v.line : "Ascolta la sua storia");
}
// (The structured data: where he works, once it is known.)
home = home.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, a, json, z) => {
  const ld = JSON.parse(json), him = ld.find((x) => x["@type"] === "Person");
  delete him.workLocation;
  if (address) him.workLocation = { "@type": "Place", name: "Studio di Riccardo Lucioli", address: { "@type": "PostalAddress", streetAddress: STUDIO.street, ...(STUDIO.postcode ? { postalCode: STUDIO.postcode } : {}), addressLocality: "Siena", addressCountry: "IT" } };
  return a + JSON.stringify(ld) + z;
});
writeFileSync(HOME, home);
patch("privacy.html", "./", false);
// (A legal text: its gaps stay marked until they are filled.)
const PRIVACY = join(ROOT, "privacy.html");
writeFileSync(PRIVACY, slot(readFileSync(PRIVACY, "utf8"), "address", address || "<mark>[DA COMPLETARE: indirizzo]</mark>"));
// The sitemap lists every page (privacy stays out while it is noindex).
const urls = [""].concat(pages.map((p) => p.slug + "/"));
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`);
console.log("patched index.html, privacy.html; wrote sitemap.xml with", urls.length, "pages");
