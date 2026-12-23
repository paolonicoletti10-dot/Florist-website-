# Handoff: Riccardo Lucioli website (status 9 Nov 2026)

For Claude Code, working locally on Paolo's PC. Project folder = `riccardo-site-step10` (it contains every fix below except step 4). Site language is Italian; talk to Paolo in English.

## 1. What the project is
One-page Italian site for **Riccardo Lucioli, nutritionist in Siena and online** (gut issues: IBS, SIBO, gastritis, MICI; plus an "Ormoni e dimagrimento" pathway). Built by Paolo (mechanic at Gippo Bike, starting a web agency).
Static site, no build step: `index.html`, `privacy.html`, `css/styles.css`, `css/legal.css`, `js/01…04*.js`, `assets/` (WOFF2 fonts, webp images, webp frame sequences for the scroll animations, 3 mp4 testimonials), `robots.txt`, `sitemap.xml`, `set-domain.sh`, `tools/`.
Preview with `python3 -m http.server` (it also opens via file://, Paolo does that).

How we work (Paolo's rule): for each step **plan → fix → check only what was fixed → next step**. Keep doing that. Verify with measurements and screenshots, not by eye alone. Wait ~4 s after load before screenshots (the ribbon draws itself), and scroll gradually with `mouse.wheel`, because jump-scrolling gives blank frames.

## 2. Done today (all verified in headless Chromium at 1440/1180/768/390/360, some also 1919)
1. **Split project** from one 29 MB HTML into files.
2. **Images and fonts**: first load 2.31 MB → ~0.8 MB. **2b**: font files: Figtree variable, Fraunces Soft upright + italic, plus two tiny Instrument Serif files for the wordmark.
3. **Head SEO**: title, description (153 chars), canonical, robots, OG/Twitter, favicons, preloads, `sitemap.xml`, `robots.txt`. Placeholder domain `https://YOUR-DOMAIN.it` replaced by `./set-domain.sh https://real-domain` (now covers all `*.html`).
7. **Typography/readability**: tokens in `:root` (`--fs-h2`, `--fs-h3`, `--fs-lead`, `--fs-small` 14, `--fs-label` 12, `--fs-caption` 13), tap targets ≥44px (`.btn{min-height:44px}`), contrast fixes.
8. **Layout**: "Persone reali" H2 now uses `var(--fs-h2)`; new token `--gap-head-lead: 18px`; final CTA left padding 24px on mobile (the 64px side margins elsewhere are deliberate lanes for the ribbon, leave them).
5. **Videos** (partly): no-JS fallback links to the MP4, accessible names with duration, failed-video fallback link, lightbox label per clip, optional captions track via `data-captions` on `<button class="vid">`. `tools/make-captions.py` (faster-whisper, run on Paolo's PC) generates draft `.vtt` + transcripts.
6. **Copy**: stat "1 Obiettivo" → "4 Fasi verso l'autonomia"; IBS/MICI spelled out in the problem screen; hero lead now "Nutrizionista a Siena e online. Ti aiuto a capire cosa ti fa stare male e a costruire una strategia su misura." (kept to **3 lines**, see hero warning below); service paragraph mentions "intestino e digestione".
9. **Questionnaire** rewritten: 2 steps, required = name, phone/WhatsApp, main complaint, duration, consent; email, daily-life impact and notes optional. Removed age, profession, priority slider and the pushy/comparative questions. Neutral wording. Consent text names health data and links `privacy.html`. Last screen is "Ultimo passo: invia su WhatsApp" (nothing is sent until the visitor presses send in WhatsApp). Fixed: back button showing on step 1, stale errors, focus on first invalid field.
10. **Privacy and cookies** (`privacy.html`, `noindex`): the site sets no cookies, no storage, no third-party requests (verified). `tools/check-placeholders.sh` fails while `DA COMPLETARE` or `YOUR-DOMAIN` remain. Footer link added.
Extra: `seo-query-miner` (Search Console regex query filter + report) and a saved skill `search-console-query-mining`.

## 3. Not done / waiting on Riccardo
- **Step 4, LocalBusiness JSON-LD**: needs studio address, opening hours, email, Google Business Profile link. Known: phone/WhatsApp +39 351 312 3512, Instagram @riccardo_lucioli_nutrizionista, P.IVA 01534840523. Do not invent address or hours. Do not mark up self-serving review stars.
- **Privacy placeholders** (yellow `<mark>` in `privacy.html`): address, email, retention period, who else reads the data, hosting provider. Then set robots to `index,follow` and add the page to `sitemap.xml`.
- **Captions/transcripts**: run `tools/make-captions.py`, have a person correct every line, add `data-captions="assets/captions/video-N.it.vtt"`, put transcripts on the page.
- **Reviews**: six cards all signed "Maria V." are one person's review split up; need the real Google reviews. Confirm "+100 Recensioni" and "+300 Pazienti" (code comment says his current site shows 7 reviews). The "5 stelle" is hardcoded.
- **Consent** of the three video patients (written). Ask Riccardo about advertising rules for health professionals (before/after photos, wording).
- **Pathway pages**: waiting for Riccardo's answers in `tools/PAGINE-PERCORSO-domande-per-Riccardo.md`; then build pages, add to sitemap.
- **Launch**: real domain → `set-domain.sh`; `tools/check-placeholders.sh` must say OK; Google Search Console; run the query miner after 4–8 weeks.
- Consider: add "ho almeno 18 anni" to the consent (the form no longer asks age); a lawyer/DPO should read the privacy text; update the privacy "WhatsApp" paragraph if the form is later connected to a real endpoint (TODO comment in `index.html`).

## 4. NEXT TASK: hero redesign (Paolo's feedback on the current hero, 9 Nov 15:10)
**Status: done on 9 Nov, merged with the smoother ribbon and the line layer; what changed and the measurements are at the top of `README.md`.**

Paolo's words, summarised: the hero is cluttered, too many items compete. Specifically:
- Remove **"Compila il questionario, poi ci sentiamo in call"** (`.hero__note`) completely.
- Centre the headline + text better **inside the ribbon curve**.
- The primary button "Parliamone →" overlaps a circular node ("Poca energia") on his screen (1919 px wide): both unreadable. Ensure ample clear space around the CTA, no overlap with background shapes.
- Duplicate primary buttons: header "Parliamone" and hero "Parliamone" have identical weight. Make the header one secondary (outline/ghost or text) or otherwise lower; the hero CTA is the one primary action.
- Portrait on the left is cut abruptly at the chest with the dark wavy band passing behind it; looks floating/badly masked. Integrate it cleanly.
- Body paragraph under the headline is light grey on off-white: raise contrast (`.hero__lead { color: var(--muted) }` → a darker ink; check ≥ 4.5:1, ideally ~7:1).
- Target layout: clear grid. **Left**: portrait cleanly integrated. **Centre**: headline + subtext + single CTA. **Right**: social-proof stats (+300 Pazienti, +100 Recensioni, 4 Fasi).

### How the hero is built (what I found; verify before relying on it)
- Desktop (≥1180 px): `.stage { aspect-ratio: 1448/1086; container-type: inline-size }`; everything is sized in `cqi` and absolutely positioned. `.hero {left:33.2%; top:16.8%}`, `.tally {left:86.5%; top:15%}`, hero cards at `top:75.4%`. The stage is taller than a normal viewport (at 1919 wide it is ~1440 px tall, so only the top part is on screen at first).
- The ribbon is an SVG drawn by JS: `HERO.desktop` in `js/04-ribbon.js` (~line 41). `points` = centreline in viewBox units (1448×1086), `widths` = ribbon thickness per point, `segments` = the 5 nodes (Gonfiore, Digestione, Diete che non durano, Confusione alimentare, Poca energia) placed by `at` along that path, `bounds`, `portrait: [80,122,390,547]` and `portraitClip: [23,29]` (portrait is clipped along that stretch of centreline, which is what makes the dark band cut across the chest). The ribbon is a "reverse C": upper arm across the top, round the right side (x≈1100), lower arm back left under the text, then sweeping down-left. The text sits inside that loop. The "Poca energia" node lands on the lower arm right under the CTA.
- Rough interior of the loop at x≈700: upper arm bottom edge y≈110, lower arm top edge y≈525 (viewBox units, approximate: measure it). So the copy block (eyebrow, H1, lead, CTA) should be vertically centred in about that band and horizontally centred between the portrait's right edge and the right arm's inner edge, with ≥ 24 px clearance from every node circle and ribbon edge.
- Options to fix the overlap: move the node positions (`segments[].at`, `bounds`) and/or reshape `points`/`widths` so no node sits in the text block's area; and/or move/resize the block (`.hero` left/top, cqi sizes). Prefer the smallest change that gives clean clearance. Keep the draw-on-load animation and scroll-driven continuation working.
- Portrait: either extend/relocate the clip so the figure ends naturally (e.g. soft fade-out at the bottom, or the band passes cleanly behind with a deliberate overlap), or crop at a natural line. Do not leave a hard chest cut.
- Mobile/tablet (<1180 px) uses `.ribbon--mobile` and `.hero__portrait-mobile`; Paolo's complaints are about desktop. Do not regress mobile (hero lead must stay 3 lines at 390/360, see below).
- `.hero__lead` text length matters: at 1919×910 a 4-line lead pushed the CTA 38 px down onto the ribbon. Keep the current 3-line wording unless the layout is reworked.

### Acceptance checks (measure, don't eyeball)
At 1919×910, 1600×900, 1440×800, 1280×720, 1180×800 (desktop) and 768×1000, 390×844, 360×740:
- After the intro animation finishes (~4 s), the bounding boxes of eyebrow, H1, lead and CTA do not intersect any node circle/label or the ribbon fill; ≥ 24 px clearance (use `getBoundingClientRect` for DOM and sample the ribbon SVG paths/nodes).
- No horizontal overflow (`scrollWidth - innerWidth ≤ 0` apart from the scrollbar gutter); stats not within 24 px of the right edge.
- Only one primary-weight "Parliamone" above the fold; header version visibly lighter; both still ≥ 44 px tall and keyboard-focusable.
- Lead text contrast ≥ 4.5:1 (script the check).
- Portrait has no hard cut line; screenshot before/after at 1919 and 1440.
- Hero cards, "approach" block and the rest of the page below are unchanged (pixel-diff the area below the hero).
- `prefers-reduced-motion` still shows a complete, readable hero.
Then zip the folder and tell Paolo what changed in plain words.

## 5. Notes on pitfalls we hit
- Scrollbar adds -15 px in `scrollWidth - innerWidth` checks; that is normal.
- Reveal animations and the ribbon intro make measurements wrong if taken early.
- Hover-only `.btn__hover` and the offscreen `.tales__skip` show up as false contrast failures.
- Before saying a layout is fine, check old vs new at several widths; the 4-line hero lead slipped through because only overflow was checked.
- Shell can't delete the stale leftover folder `/home/claude/riccardo-site` (first attempt): ignore or delete manually.
