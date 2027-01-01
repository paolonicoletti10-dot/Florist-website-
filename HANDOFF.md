# Handoff: Riccardo Lucioli website (1 January 2027)

For a new Claude chat. First checked against the site on 23 December 2026; each later piece of work has its own part in section 5, with the date.

**To start the new chat:** open it on the repository `paolonicoletti10-dot/Florist-website-`, attach **the latest client zip**, and write: *"Read HANDOFF.md first, then wait for my request."*

---

## 1. In short

- **What it is:** the website of Riccardo Lucioli, nutritionist in Siena and online. The site leads with **ovaio policistico (PCOS)** and with **the studio in Siena**; hormones and weight is the other path. **The gut is off the site altogether** (Riccardo, 26 December). Made by Paolo, who is Egida Studio.
- **State:** design and build are finished to the current requests. The site is **not online**. It is waiting for Riccardo's material (section 6).
- **Nothing is waiting for a design choice.** The four steps on the home stay as they are.
- **Repo:** `paolonicoletti10-dot/Florist-website-`. The name is historical; it holds this site only. Default branch `claude/egida-studio-redesign-yi72e5`; the work since 23 December is on `claude/quirky-clarke-nrbejg`, in a draft pull request.
- **The repo is public.** Anything committed can be read by anyone. Never commit private details about Paolo, Riccardo or patients.
- **Preview (private to Paolo):** https://claude.ai/artifact/8jNGKYqmWPkZo5jFwMANjk
- **Client delivery:** `riccardo-lucioli-sito-2027-01-01-v24.zip`, sent to Paolo in the chat, with a Word file for Riccardo that asks for everything still missing (section 6). Neither is in this repo.

This file replaces the handoff of 9 November. `README.md` is the detailed history and is worth searching for a specific part. Keep this file up to date when something here changes.

## 2. Paolo's rules

- Talk to Paolo **in English**. The site's text is **Italian**.
- **No prices** on the site, and **no studio address** (Riccardo, 26 December; it replaces the choice of the day before to show it). Don't look it up and don't write it here.
- **Never invent** reviews, numbers, credentials or medical claims. What is missing is **not drawn** on the site (Paolo, 25 December): it stays as a `ph("…")` in `content/`, and `tools/check-placeholders.sh` lists it. Only the privacy page still shows its `[DA COMPLETARE: …]` marks, because a legal text with parts missing must not look finished.
- Everything is **self-hosted**: fonts, images, scripts. No third-party requests, no cookies.
- After each piece of work: run the tests, commit, push, **update the preview**, and send a **fresh client zip** if the site changed.
- When reporting on the preview say "created" or "updated", not "published": it is private.
- No AI model names in commits, code or pull requests.
- Check by measuring and by looking at screenshots or film frames, not by assumption.
- For visual choices Paolo likes a few mockups to pick from, then one built properly.

## 3. Decisions already made (don't reopen unless Paolo does)

| Topic | Decision |
|---|---|
| Colours | Cream `#fff8ee`, plum `#51394f`, deep plum `#3f243b`, coral `#e87c61`; flat cream ground with a slight grain |
| Fonts | Headlines Instrument Serif, text and small titles Figtree (Paolo, 26 December, from pictures of four free fonts on the real pages; before: Fraunces Soft). Patients' words always in italic |
| Logo name | Instrument Serif, the same files as the headlines |
| Numbers | Beside the credentials, no longer in the hero (Paolo, 24 December). +300 patients and +100 reviews **confirmed**; 4 = "Fasi verso l'autonomia" (phases) |
| Credentials | UniSI, Siena, **+300 pazienti** (Paolo, 25 December). The row of numbers under them keeps +100 and 4. The Monash certificate is about irritable bowel: it left the site with the gut. There is no training on ovaio policistico to put there |
| Patient stories | The before/after photos: one ribbon and a ring for each person, each ring closed in its own way (Paolo, 26 December; it replaces the horizontal gallery kept on the 25th). The videos stay as they are |
| Missing answers | Hidden until they are written; the list stays with the checker |
| Hero on phones | Option B: Riccardo wrapped in the ribbon, all the symptoms on it |
| Hero | «Ovaio policistico, senza diete impossibili.» with four symptoms: Ciclo irregolare, Acne, Peso, Poca energia (Paolo, 25 December) |
| Studio in Siena | Chapter 05 of the home: Siena's skyline in one line (Paolo, 25 December) |
| Portrait in the home's opening | Riccardo in the open white coat, whole figure, behind the ribbon (Paolo, 26 December, "Photo 6 my pick") |
| Ovaio policistico, «Cosa ricevi» | Riccardo with the tablet on the plum card «Riccardo, ogni settimana», his head out of the card (Paolo, 26 December). Only on this page |
| Studio photo on the home | One tall window under the skyline, without an address (Paolo left this one to us, 26 December) |
| Come funziona, «A Siena o da casa» | The caliper and the laptop on one ribbon (left to us, 26 December) |
| Chi sono | Opens on the desk, with the laptop on the ribbon (Paolo, 26 December). The story is a picture and words side by side, from his own notes (he approves the shortened text) |
| Ovaio policistico page | First of the paths everywhere; it opens on the ring that settles (Paolo, 25 December) |
| Way into «Ti riconosci?» | The ribbon comes in from the left, loops over itself on the right and swells into the chapter's plum, after the two26 site. Coral where it comes in, plum by the loop: confirmed; the wave of words that stood there is gone (Paolo, 25 December). The one before the last section stays |
| Icons in circles | Centred for the eye, not by the box |
| Pages cut | Contatti, Storie reali, Domande frequenti and Guide: their links go to home sections |
| Online page | Shares the cream design; its own plum identity was dropped |
| Benefits, main review, videos | On the ribbon, without boxes; Maria V. as one large quotation, the sentence about being looked after set large; three portraits on a ribbon, never moving by themselves (24 December). The turning cube is gone |
| Credentials | Before the headline of the reviews (Paolo, 25 December) |
| The four steps on the home | Stay as they are: four stops on the page's ribbon. Two mock-ups, an index with a photo and one line with four stops, were not chosen (Paolo, 26 December) |
| One scene per pathway | Ovaio policistico: the ring that settles. Ormoni: a nervous wave that settles. Online: Italy in one line, above the four steps (Paolo, 25 December) |
| Not chosen | The ribbon ending as a thin line in the footer (passed over twice; the R that fills the last screen was chosen on 26 December); patient stories along the ribbon (passed over twice); the ribbon between before and after; the «dopo» sliding out from behind the «prima» (26 December); Siena as the hero's background, the ring as the home's hero, Piazza del Campo in place of the skyline |
| Opening | About 700 ms, once per visit, the logo's ribbon becomes the hero's |
| Paths | Two: Ovaio policistico, then Ormoni e dimagrimento. Online stays a page of its own; calls are on Google Meet (Riccardo, 26 December) |
| Repeat visits | Finished hero straight away; scrolling is never locked after the opening |

## 4. Where everything is

Static HTML, CSS and JavaScript. Visitors need no build step, but the inner pages are generated.

| File | What it does |
|---|---|
| `index.html` | The home page, **edited by hand** (except header, menu and footer) |
| `content/pages.mjs` | Text of all inner pages. **Edit here**, never in the generated files |
| `content/riccardo.mjs` | What only Riccardo can say, for the home: the studio, his Google profile and reviews, the first visit, the videos' names. Fill a line, run the builder, and it appears |
| `tools/build-pages.mjs` | Writes the inner pages, `404.html` and `sitemap.xml`, and puts the shared header, menu and footer into every page, home and privacy included |
| `css/styles.css` | All styles; colours, fonts and sizes are variables at the top |
| `js/04-ribbon.js` | The home page's ribbon, hero, videos and questionnaire |
| `js/03-rest.js` | Where a pinned scene comes to rest: stop between two whole pictures and what is shown goes on to the nearest one, while the page stays where it is. Used by 05, 09 and 10, so it loads first |
| `js/05-ache.js` | "Ti riconosci?" scroll story, the ribbon that turns into its ground, and the closing marquee |
| `js/09-solution.js` | "La soluzione": one ribbon that becomes the ring round Riccardo and then the four promises, with its way in and out |
| `js/10-stories.js` | The before/after photos: the four rings, drawn on a canvas from the scroll alone |
| `js/11-reviews.js` | The four Google reviews: a list that opens, and the small ribbon over an open row |
| `js/12-player.js` | The video player's own controls: play, the way along, time, sound, subtitles, full screen |
| `js/06-motion.js` | The opening, page transitions, menu, smooth scroll, reveals, route map |
| `js/07-page.js` | The inner pages |
| `tools/scenes.mjs`, `js/08-scenes.js` | The scenes (ring, wave, Italy, and Siena on the home): the first draws them into the page, the second moves them and loads only there. The builder writes the skyline into `index.html` between `skyline:start` and `skyline:end`. Styles at the foot of `css/styles.css` |
| `privacy.html`, `brand.html` | Privacy notice; brand guide (hidden from Google) |
| `tests/*.cjs` | Five test files: the four rings, the questionnaire, the four reviews, the resting places and the player's controls (`rest-player`), and the videos' previews and player (`voices-media`, which tests `initGallery` in `js/04-ribbon.js`) |
| `tools/check-placeholders.sh` | Lists everything that still blocks launch |
| `set-domain.sh` | Puts the real domain in every file (done on 1 January 2027; it only replaces the placeholder, so to change domain edit `SITE` in `tools/build-pages.mjs` and replace the old one) |

**Pages:** home, `ovaio-policistico/`, `ormoni-dimagrimento/`, `come-funziona/`, `online/`, `chi-sono/`, privacy, brand, 404.

**Home sections, in order:** hero → `#fiducia` (reviews) → `#problema` (Ti riconosci?) → `#casi` (before/after) → `#metodo` → `#come-iniziare` → `#studio` (In studio) → `#recensioni` (videos) → `#domande` → `#parliamone` (the ribbon writes the R).

**Questionnaire** (`initQuiz` and `quizMessage` in `js/04-ribbon.js`): what brings the person here and for how long; then studio or online, the name and the consent; then the WhatsApp message, shown before it goes. No phone or email: the message comes from the person's own number. **The answers about symptoms are left out of the message** unless the person ticks «Aggiungi anche le mie risposte», which is also their consent for health data. Nothing is stored or sent by the site. `privacy.html` describes exactly this: change the two together. `tests/questionnaire.test.cjs` guards the promise.

### The hero, where to adjust it

- **Ribbon shape, symptoms, portrait:** the `HERO` object near the top of `js/04-ribbon.js`, with `desktop` and `mobile` versions (ring size, label height, points, widths).
- **Copy:** `.hero` and `.hero__title` in `css/styles.css`. Wide layout starts at 1180px and scales with the hero's width (`cqi` units).
- **Values now (wide):** copy at left 48.6%, top 29.35%, width 50cqi; headline 7.2cqi at every width; portrait `[-26.7, 141.8, 474.8, 569.7]` (phones `[-7.3, 9, 345.3, 414.3]`); icon rings 31.
- **Three ways the ribbon starts** (`window.heroRibbon`):
  - `hold()` then `land()`: first visit, the logo unfurls into it (`unfurl` in `js/06-motion.js`, on a canvas).
  - `show()`: repeat visit or return from an inner page, everything finished at once.
  - `play()`: first visit where the ribbon isn't on the first screen (tablets); it draws itself, scrolling stays free.
- **Riccardo's entrance:** on wide screens he is visible only inside the ribbon's loop as it opens (`uncover`); on phones he rises from behind the front band (`rise`).
- **Final reveal:** `cascade()`, 60 ms per element (`STEP`), in the order the ribbon reaches them.
- **States on `<html>`:** `is-opening`, `is-set`, `is-unfurling`, `is-landed`, `is-fading`, `is-covering` (page transition), `is-again` (repeat visit, page held back until scripts run, 1.5 s at most), `is-finished`.
- Add `?intro` to the address to replay the opening.

## 5. Done on 23 December

1. **Fonts:** Fraunces Soft and Figtree across the site.
2. **Preloader:** shorter, no wait after 100%, its ribbon becomes the hero's.
3. **Portrait entrance:** the ribbon uncovers Riccardo.
4. **Proportions:** at 1440px the headline went from 45 to 52px, icons from 79 to 71px, and the headline now sits about 75px from both his shoulder and the ribbon. The numbers share one left edge with the "+" hanging outside. Phone sizes were left alone because Paolo spoke of the wide view.
5. **Final reveal:** the 60 ms sequence.
6. **Repeat visits:** finished hero at once (reload 2.2 s → 0.45 s, return from an inner page 4.9 s → 0.75 s in the test browser), scroll lock removed.

Checked in Chromium at phone, tablet and desktop sizes: all five tests pass, no script errors, no sideways scrolling.

### Awards pass, later the same day
Paolo wants to enter the site for Awwwards (Site of the Day, then the Developer Award) and CSS Winner. Only Site of the Day winners reach the Awwwards developer jury.

1. **Black flash:** real, and fixed. In a dark-mode browser the tab stayed black until the stylesheet arrived. The page colour is now in each page's `<head>` and the stylesheet link is the first thing in `<body>`: keep both there.
2. **Phone freeze** on Intestino and Ormoni: 12 to 15 s at a 4x slowdown, now about 0.1 s. The method's ribbon is worked out from the curve's own numbers (`js/07-page.js`), same shape within 0.2px.
3. **Nearly empty screens:** 57 on desktop, now 6 (none on the home page). Stacked rows have larger titles and less space; in «Ti riconosci?» the symptoms arrive as the words leave.
4. **Accessibility:** names and small-text contrast corrected on every page, `brand.html` included. Small coral text uses `--coral-text`, never `--coral-ink`.
5. **Release step:** `tools/release.mjs` (section 7). Lighthouse on it, phone: home 94, Intestino 100; desktop home 91 to 99 over three runs; accessibility, best practices and SEO 100.
6. **Five design moves** were mocked up for Paolo to choose from. He picked four (24 December); the fifth, before/after photos in pairs, was not picked: the gallery stays as it is.

### The four design moves (24 December)
1. **«Ti riconosci?» is a sheet of deep plum, and the light opens with the thread** (`js/05-ache.js`, `.ache` in the styles). The chapter has its own palette; `.ache__day` is a cream copy of it (hidden from screen readers) clipped to a growing circle, and once it covers the screen the chapter itself turns cream (`is-day`). The header, the chapter rail and the browser's own bar follow: `is-night` and `is-rail-night` on `<html>`.
2. **A thread you can pull.** The symptoms hang on one string of 180 points (canvas) that gives way to the cursor. Pulling it, by mouse or with a finger moving sideways, scrolls the page on, so hand and scroll are never out of step; a finger moving up and down scrolls as usual. The string becomes the ribbon the gallery picks up. The drawing stops when the string is still. The hint «Tira il filo» is new copy: Riccardo has to approve it.
3. **Credentials as big words** (`.creds`): UniSI, Monash, Siena over the ribbon; on phones the ribbon winds between them. It replaces the flat banner (`drawBanner` is gone).
4. **Headlines at full size.** Three sizes: `--fs-display` («Quattro passi», «Il primo passo» on every page), `--fs-statement` (chapter headlines), `--fs-h2` (the rest, larger than before). The heroes keep their sizes.

With reduced motion or without scripts the plum chapter simply stands in order, thread drawn, nothing moving.

### After the second review (24 December)
A strict review put the site at 6.98/10 and «Ti riconosci?» at 9. What needed no decision is done:
- **Pace.** The last call to action is 18% closer on desktop (19,695 to 16,147 px) and 13% on phones (17,184 to 14,970), with nothing removed. The chapter lengths are `--ache-run` in the styles and `RUN` in `js/10-stories.js`; the hero's and the credentials' extra scroll are the two `slowStretch` calls in `js/04-ribbon.js`. Chapters are timed by progress from 0 to 1, so changing a length changes the pace and nothing else.
- **The thread's handle** (`.ache__bead`): a coral bead that tugs the string up to three times while «Tira il filo» is showing. Touch grabs reach 72 px round the thread. The words not yet lit are at 3.8:1.
- **The four steps**: larger titles, closer together, steps not yet reached in a solid colour instead of faded. **The questions**: larger than their answers, less empty room.
- **Declined:** buttons to jump between the four steps. All four fit in about two screens, so they would only add keyboard stops.

### The next four moves (24 December)
Paolo chose four of six mock-ups. Built, all in `index.html`, `css/styles.css` and `js/04-ribbon.js`:
1. **A calmer opening.** One large headline, portrait clear of the band, quieter dividers and flow lines. The numbers (`.tally`) moved to `#fiducia`, beside the credentials, and count up when they come on screen.
2. **Benefits on the ribbon.** Each benefit has a ring (`.stop`) on the hero's own band; it wakes when the ribbon reaches it. Phones and tablets have a separate band (`initStops`). The stops are measured **before** the stretch below the hero shifts the page: don't subtract `pin.shift` from them.
3. **One review first** (`.praise`). Maria V.'s words are unchanged; «[…]» stands where the headline sentence was lifted from. The four empty cards run in one row under it.
4. **Videos along the ribbon** (`initReel`). One number, `pos`, says which portrait is in the middle; place, size and shade follow from it. Arrows, a click on a side portrait, or a drag move them. They never move alone, so there is no pause button to provide. Only the middle one can be reached with the keyboard.

Also fixed: between 1180 and about 1195px, with a classic scrollbar, the styles drew the desktop and the script the tablet; both now ask `wideScreen()`. The hero's headline shows without scripts. The ribbon's shadow fades at the tip instead of ending square.

Page length now: last call to action at 16,135 px on desktop, 15,392 on phones (about 420 more than before these moves). Phone speed unchanged: 94 to 95 in three runs each of the build before and after, run in turn.

### The turn into «Ti riconosci?» (25 December)
Paolo sent two films of the two26 site: a ribbon loops over itself and swells until it is the next section. He asked for it mirrored (in from the left) and with a full loop, not a turn. Built in place of the wave of words (`turn` in `js/05-ache.js`, `.turn` in the styles, one empty `<svg class="turn">` at the end of `#fiducia`):
- One line: in from the left beside the review, where the credentials' ribbon went out (so coral at first, plum by the loop), down the margin, across to the right, round a full loop below the cards and away to the side. It is set out in the code as if from the right; `add()` mirrors it. The scroll decides how much is drawn and how wide it is, so it runs backwards too. It lives inside `#fiducia`, so it never slips against the page.
- All its timings hang on one number, `foot`: where the bottom of the cards stands on the screen. `when` says which point is reached when, `from` and `to` when it swells. Two sets: from 1000px up, and below.
- Until it fills the screen the chapter is invisible (`is-turning`); then its ground is there at once, on the same `#3f243b`, and its words fade in. If the chapter's plum ever changes, change the `.turn` stroke and the `::after` cover with it.
- Without scripts or with reduced motion there is no turn: the chapter comes up as a sheet with rounded corners, as before.
- The shared gradient `#marquee-ribbon` now lives in the closing marquee.

The page is 93px longer on desktop and 220 on phones. The ribbon adds about 4 ms to a frame of 45 (desktop, software rendering).

### After the third review (25 December)
It scored the site 7.50/10 (6.98 before): design 8.1, usability 7.4, creativity 8.2, content 4.0, and about 7.9 once the texts are in. It read the 24 December version, before the loop. It approves and freezes palette, type, hero composition, benefits on the ribbon, «Ti riconosci?», the videos, the four steps and the desktop length.
- **Done without asking:** the text under the three benefits is larger on wide screens (16 to 18px at 1440) with a third more room between the columns; the credentials on phones are 59px shorter (the ribbon redrawn at 88% of its height, words unchanged in size).
- **Mocked up for Paolo to choose** (awards plan page, 25 December): the ribbon between before and after; four stories along the ribbon; Intestino, the ribbon draws the gut; Ormoni, the wave that settles; Online, Italy in one line; the ribbon ends in the R; credentials before the reviews. He chose four of the seven: next section.
- **Left alone:** the four links beside the Menu button (the menu also holds the pages they do not reach) and the hero icons.

### One scene per pathway (25 December)
Paolo's choice of four from the seven mock-ups. The other three stay unbuilt.
- **Credentials before the reviews:** order only. The hero's slow stretch is as long as before (855px at 1440) and starts about 110px sooner.
- *(The gut drawing on Intestino and on the four condition pages was built here too; it left the site on 26 December.)*
- **Ormoni, the wave:** drawn on a canvas from one formula, written twice: `still` in `tools/scenes.mjs` (the picture without script) and `at` in `js/08-scenes.js`. Change both. It trembles only while the page moves. On phones it runs down the page and draws only what is on screen.
- **Online, Italy:** outline from Natural Earth (public domain), smoothed. The dots are decoration, not cities. A thread follows the pointer over the land with the word «Tu», the only new word on the site. The plum twirl beside «In breve» is gone: it crossed Italy's line.
- **Without script, with reduced motion or in very low windows** all three stand finished and nothing is held.
- **Also fixed:** at 125% screen scaling a dark hairline ran down the side of every page (the footer behind showing at the edge). `main` is now a pixel wider each side.
- **Measured** on the release build: Lighthouse 100 in all categories on the three pages (phone). Home, speed: 90 to 94 on phones in four runs, the same as the version before it run in turn; 98 to 99 on desktop; 100 for the rest. No accessibility violations on the 13 pages. Chromium only.

### Ovaio policistico and Siena in front (25 December)
Paolo's choice from the mock-ups: the ribbon with new words, the skyline, the page with the ring, new words for «Ti riconosci?».
- **Home, words:** hero, its four icons (`ICONS` in `js/04-ribbon.js`), «Ti riconosci?» with its tags and the seven words on the thread (`SYMS` in `js/05-ache.js`), title and description, the questionnaire's first choices. The credentials now read UniSI, Siena, Monash. Words that spoke only to men («da solo») are now neutral.
- **«In studio»** (`#studio`, chapter 05): one line, `SIENA` in `tools/scenes.mjs`, drawn left to right while the screen is held for 50vh (90 until 26 December). It runs at the pen's own pace, so the tower takes its time. The hills go on past both edges for wide screens. On phones the drawing stands above the text and nothing is held.
- **`ovaio-policistico/`:** the ribbon comes in from the right, uneven, goes round once in 2.1 s and shows the four symptoms as it passes them. Scrolling (held for 70vh on wide screens) it calms down, takes in its own tail and is left as a circle. One formula written twice: `stillRing` in `tools/scenes.mjs` (without script) and `ring` in `js/08-scenes.js`. Change both. The page's phases are the ones of Ormoni; everything about the condition itself waits for Riccardo.
- **In front everywhere:** first link in the header (in place of «Percorsi»; the menu still lists every path), first in the menu, the footer, the lost page and the list on Online.
- **The share picture** says «Nutrizionista» in place of the gut, and lost a cream strip at its right edge.
- **Measured** on the release build: `ovaio-policistico/` 100 in every Lighthouse category, phone and desktop. Home: phone 89 to 94 in three runs (86 and 90 before, same machine), desktop 99 as before. axe: no violations on 14 pages at two sizes, nor halfway through the scenes. 827 internal links, none broken. Nothing above the new section moved on desktop. Chromium only.

Page length now: the last chapter starts at 17,960px on desktop (16,322 before «In studio»), 16,468 on phones (15,552).

### After the fourth review (25 December)
A pasted review asked for the whole site, not only the opening, to speak of ovaio policistico. Done without a decision from Paolo; all the new words are drafts for Riccardo to approve:
- **Home:** the line under the headline; the caption under Monash («Per l'intestino: certificato IBS»); the second beat of «Ti riconosci?» («Non sei tu a doverti adattare alla dieta.»), where his own gut story stood; two questions about ovaio policistico first in the «Domande» (six in all, two pairs merged). The story moved to Chi sono, reworded around listening.
- **Maria V.'s review:** same words, another sentence set large. The «[…]» marks where it was taken from.
- **Videos:** the one that fits the site's focus best comes first, with a better cover. The files keep their old numbers, so `video-3` is the first on the page.
- **`ovaio-policistico/`:** its two empty questions are now the home's two drafts (`FAQ_PCOS` in `content/pages.mjs`): two marked gaps left.
- **Faults found on tablets and big phones, fixed:** between 421 and 479px the name in the header went onto two lines and Menu ran off the edge; the ribbon crossed the text of «In breve» below 1000px; the drawings ran through the captions of the condition cards below 1100px; the first benefit sat on the ribbon between 960 and 1180px; headlines on tablets were smaller than on phones. The ring's names are larger on phones; nothing is set under 12px.
- **Checked:** five tests, axe on 14 pages at two sizes, 828 links, sideways scrolling at six widths, the header at 23 widths, the home before and after with motion on.
- **Measured** on the release build: `ovaio-policistico/` and `chi-sono/` 100 in every Lighthouse category on a phone; home 99 on desktop. Home on a phone: 81 to 91 in five runs, taken in turn with the previous version (74 to 84). The test machine varies a lot from hour to hour, so only compare versions run in turn.

### Paolo's choice on the four mock-ups (25 December)
- **Patient stories:** nothing changes.
- **+300 pazienti** is the third credential on the home. The gut pages say Monash instead (the band on Intestino, the method's line on the IBS page).
- **The studio's address:** built and switched off until the street is in `STUDIO` (`content/riccardo.mjs`). It then writes the «Dove» line, the «Apri in Google Maps» link (an ordinary link, nothing loads from Google), a pin that drops on the skyline's little house, the address on the privacy page and the one in the structured data. `map` takes his own Google Maps link if there is one.
- **Nothing empty on the site.** The builder leaves out a question, a list item or a whole section when all it has is a gap (`filled()` in `tools/build-pages.mjs`). Two sections keep going with the site's own words (`until`): «La diagnosi la fa il medico» and Ormoni's «Quando il peso non cambia». The link under a page's title now follows whichever section comes first.
- **The ribbon's turn into «Ti riconosci?»** used the review cards as its clock. With none it uses Maria V.'s review, which has more room under it for that (`.praise:has(+ .turn)`). Cards that come back take over again by themselves.
- **Checked:** five tests, axe on 14 pages at two sizes, 823 links, sideways scrolling at five widths, the home before and after with motion on, the turn down and up on desktop and phone, and a copy of the site with stand-in answers in every home gap (kept out of the repo).

### After the fifth review (25 December)
Scored 7.37. Done at once, because Paolo asked for it: under 1000px the inner pages have the same margin on both sides (24px; the right one was 64px, the lane of an earlier ribbon). On tablets the plum loop beside the questions is gone, since it would have crossed the bubbles.

**Fixed the same day:**
- Phone hero: the shoulder now passes behind the ribbon. The clip follows the band's inner edge the whole way (`heroDecor` in `js/04-ribbon.js`, and `rise` in `js/06-motion.js` for the opening); picking the upper edge point by point had jumped sides where the band turns.
- The chapter rail has a stop for the questions (06, the first step is 07), and its «La soluzione» goes to `#metodo`, the title that says it, not to the gallery's first frame.
- The rail's label is smaller under 1520px, and the outer credentials sit at 20.5% and 79.5%, so the two never touch.
- In-page links honour a section's own `scroll-margin-top` when it asks for more than the header.

**Then, as mock-ups on the plan page:** two openings, the ending in two colours, a shorter home and a new questionnaire. Paolo's choice is the next section.

**Not so:** the number of patients is confirmed; the domain has been in the pages since 1 January 2027.

### Paolo's four choices (26 December)
- **Opening A:** the same scene with the headline almost a third larger (68px on a 1280px laptop) and smaller symptom rings. Phones are unchanged.
- **The ending on plum** (`.ending` in `index.html` and at the end of the CSS, `ending` in `js/08-scenes.js`): the last marquee ribbon is the edge where cream turns plum (`.marquee__ground`, drawn in `js/05-ache.js` from the same curve); a ribbon then climbs from the foot of the window, half as fast again as the page, and while the screen is held it writes the R. Its last stroke points at the button; the lead and the button wait for it. On phones the words come in once the ribbon's tail has gone up out of their way. A link to `#parliamone` lands where the R is finished (a negative `scroll-margin-top`, which `js/06-motion.js` honours).
  - The plum runs into the footer, so on the home the page does not lift off the footer (`has-reveal` stays off) and the footer's own headline and button are hidden, since they would repeat the ones just above.
  - The header and the chapter rail change colour through `window.rlGround(what, who, on)` in `js/05-ache.js`: each chapter that brings plum says when it is under them.
- **The shorter home:** «Ti riconosci?» is held for 175vh instead of 310, the gallery for 110 instead of 180, In studio for 50 instead of 90; tighter gaps; the gallery opens with the first patient already in view; the answers on length and cost are folded behind their question (`<details>`). With the new ending included the home is 20.6 screens on a 1280×720 laptop (it was 24.1) and 19.2 on a 390px phone (21.5). A 330px hole above the footer is gone too: a rule meant for Intestino's `.journey` was reaching the home's.
- **The new questionnaire:** see "Questionnaire" in section 4. The privacy page was rewritten to match, and now also says that WhatsApp gets the text as soon as it is opened, and that the site keeps two technical notes for the animations until the tab is closed.

### Instrument Serif in place of Fraunces (26 December)
- Paolo found Fraunces boring and chose from pictures of four free fonts on the real pages (Imbue, Bricolage Grotesque, Instrument Serif, Syne; Canela was tried first and needs a paid licence in the client's name). The roles and the sizes are in the "Type" note of the README and at the top of `css/styles.css`.
- **Large only:** the serif is thin, so steps, questions, cards and the labels on the ring and on the gut are Figtree 600. The patients' words are always in italic.
- **Longest lines decide the size:** the coral line of the hero (8.06em) and of the ending (7em) must stay on one line; so must the numbered titles (`--type` in `.rules`), which run beside their text. When a text changes, check these first.
- The coral words of an `h2` are `inline-block`: they stay together, or go to a new line together.
- The share picture (`tools/og-share.html`) now has the hero's words. The 404 page has its left margin back on wide screens.

### «La soluzione»: one ribbon, four promises (26 December)
Paolo found the section flat and chose version A of three mock-ups, with two requests: the photo leaning out of its circle, and a way in and out like the one of «Ti riconosci?». This replaces the note of 5 December that wanted no ribbon here.
- **The scene** (`#metodo` in `index.html`, `.solution` / `.sol__*` / `.prom` in the styles, `js/09-solution.js`): the gallery's last ring, in coral, swells until it is the ground (`window.lastStoryRing` says where it stands; `LEAD` is how early it starts). A cream ribbon closes round Riccardo, then the same ribbon is a clock (24 to 48 hours), two strands that go together (never alone), seven strands (more foods), a path with four checks (progress). It ends in a loop that swells to cream, and «Come iniziare» is already there.
- **How it is drawn:** `render(p)` depends only on the scroll (p in screens from the gallery's end), so it runs the same backwards. Every figure has the same number of points per strand (`N`), so one becomes the next by moving points. Times are in `T`; the length of the section is `--hold`, written by the script.
- **The photo leans out** because `.sol__cut` is a circle a little larger than the ring, open at the top: the jacket is cut at the foot, the head by nothing. A new photo needs a transparent background with the head whole.
- **Without motion** (reduced motion, no JavaScript, windows lower than 480px) it is a plain section: photo, text and the four promises, each with its finished drawing (no drawings without JavaScript).
- On coral every word is deep plum (about 5:1); cream on coral is only 2.65:1, so it is for drawings, never for words. The header turns coral through `rlGround("coral", …)`.
- `#metodo` lands on the finished scene through a negative `scroll-margin-top`. «Come iniziare» comes up under the last loop by a negative margin (`-62svh`) and stays hidden until the cream is full (`.is-held`).
- **The printed ribbons in «Come iniziare» are gone from the home** (two ribbons side by side right after this scene); the pathway pages keep theirs.
- **Photo:** `riccardo-studio-01.webp`, cut out on this machine from one of the nine photos Riccardo sent on 26 December. Six of the nine are on the site (next two parts), two of them in two places: the one with the laptop here and on Come funziona, the one that opens the home also beside the story on Chi sono. The scale, the leaf and the empty desk are not used and not in this repository.

### Riccardo's photos in three places, and the sixth review (26 December)
- **Home, «Entra pure.»**: built that day, taken out on Paolo's word the same evening (see "In studio, one scene" below).
- **Come funziona, section 4:** type `pair` in `content/pages.mjs` (two photos, two captions, one ribbon).
- **Chi sono:** the opening has `desk: true` (portrait on the text ribbon); «La mia storia» is type `bio`. Its `body` is still a gap, so for now it shows only the line that was already on the site.
- **Photos:** `studio-plicometro`, `riccardo-online-01`, `riccardo-scrivania-01`, `riccardo-storia-01`, all in one light grade. The laptop's screen shows the site's own questionnaire. The certificates on the walls are too small to read: keep it so when larger originals arrive.
- **The promises rest longer:** each one stands still for about a third of a screen (it was between 0.08 and 0.18). Times at the top of `js/09-solution.js`. All four are now read by screen readers from the start.
- **One smoothing instead of two:** with a mouse wheel Lenis already smooths the scroll, so the scenes' own delay is halved there (`soft` in `js/08-scenes.js`, and the same idea in 04, 07 and 09). On touch nothing changed.
- **The coral italic** is no longer in every headline: about half are now in one colour (the rule starts with `.approach__title em`).
- **The questionnaire** says before starting that answers are optional and that the visitor sends the message.
- **Length of the home:** 22.3 screens (20.9 before): the window adds one, the slower promises the rest. Both mock-ups of the four steps would have given one back; Paolo kept the steps as they are.
- **Kept on purpose:** Instrument Serif, the ribbon, the ending. Splitting `js/04-ribbon.js` into modules is planned for the Developer Award.
- **Checked:** the six tests; axe on 14 pages at two sizes; 828 internal links; no script errors and nothing loaded from outside on six pages; no sideways scroll from 320 to 2560px, nor on a phone held sideways; the new sections without motion and without JavaScript. Chromium only.

### A new portrait in the opening, and Riccardo on the card (26 December, later)
- **The portrait** (`hero-portrait-01.webp`; cut again on 1 January, see below): its sleeve has a real outline and the arm fades in the file itself, so the script and the opening no longer mask it. The ribbon alone hides the foot. The same picture is on the share image (`tools/og-share.html`) and on the brand page.
- **Tablets** (760–1179px): the photo is an `<img>` in front of the ribbon's layer. `portraitFoot` in `js/04-ribbon.js` cuts it along the band's upper edge (`foot` in `HERO.mobile`) and shows it as the band goes by. The photo coming on screen is what starts the ribbon there. Without JavaScript it fades at the foot as before.
- **The card:** `RICEVI_PCOS` in `content/pages.mjs` is the usual stack with a `shot` on its second card. Two files, same pixels: the photo inside the card, and the head laid over it above the edge (`.stack__shot`, `.stack__head`). The certificates on the wall are softened on purpose, until Riccardo confirms them.
- **Stacked cards, all pages:** a card taller than the screen now stops higher (`--over`, `lift()` in `js/07-page.js`), so its last line can be read on a small or sideways phone.
- **A fault found and fixed:** on phones and tablets the opening's «Parliamone» did not answer a tap, because the empty layer of the three stops (`.stops`) lay over it. It had been so since 24 December. Every link and button on 14 pages was then tried at 390, 820 and 1440px.
- **Checked:** the six tests; axe on 14 pages at two sizes; 830 internal links; no script errors; 12 widths from 320 to 2560px; sideways phone; without motion; without JavaScript. Chromium only.

### The gut leaves the site; Riccardo's answers go in (26 December, last)
- **Removed:** Intestino and its four condition pages, their menus and links, the gut drawing, the four small drawings (`tools/illus.mjs`), the winding method ribbon of those pages, the back pill, the questionnaire's choice, the Monash certificate, the sentence of Maria V.'s review about her gut (a «[…]» stands for it), and the portrait's old file name (`riccardo-camice-01.webp` now). All of it is in the history: commit `e06c4a5` is the last with it.
- **Removed with it, already unused:** the selector of the old four phases (Intestino / Ormoni), with `js/03-programme-geometry.js` and its two tests. The styles went from 254 to 210 KB, the ribbon's script lost 330 lines. The home was compared section by section with the version before, on a computer and a phone: only the shorter quotation moves it.
- **Written from his answers, for his approval:** who the ovaio policistico page is for; the new name (PCOS is now called PMOS: *The Lancet*, 12 May 2026; both names are in use until 2028, and Italian sources translate it in different ways, so it stands as initials); how he works with a gynaecologist; his story on Chi sono; calls on Google Meet; the first call lasts 45 minutes; the register of dietitians, number 79 (Chi sono, the last line of every page, privacy, structured data).
- **The link to his Google profile** is on the home, under Maria V.
- **The address** is not shown, so the map link, the pin on the skyline and the facts beside the studio's photo are gone from the builder. The privacy page keeps one gap for the professional's legal address, which need not be the studio: the law on websites (D.Lgs. 70/2003, art. 7) asks for a domicile or registered office, the professional body with the number, and the title. Someone qualified decides.
- **Two headings put right:** the story on Chi sono starts below the ribbon at every width; «a distanza» on Online stays on one line.
- **The edge twirls** beside the text ran behind the coral words of the headline on Ovaio policistico (new there) and on Ormoni (since it was built). They now curl in on the empty side and clear every word by at least 39px, from 1000 to 2560px.
- **Checked:** the four tests; axe on 9 pages at two sizes; 440 internal links; no script errors; on a phone size, every button the fast sweep listed was then tapped one by one by a script and answered (the one left, «Salta le storie», is for the keyboard only and works once focused). Lighthouse on the release build, phone: home 85 to 87, Chi sono 96, 100 in the other categories; the version before measured 83 on the same machine the same hour (98 on a faster day), so compare only runs made side by side. Chromium only.

### Four real reviews and the opening hours (26 December, evening)
- **The reviews** (Paolo copied them from the Google profile) are in `content/riccardo.mjs`: Chiara B., Silvia R., Arianna M., Redi V. Passages word for word, checked against the originals by a script; `[…]` marks every cut inside one. First name and initial only, no stars (not all came with a rating). Left out: weight, the cycle, other professionals, the gut.
- **How they looked** (until later that night, see «The reviews, a list that opens»): four quotations standing still, two by two, without boxes; one row to swipe on phones. They took the place of the drifting cards the row was built with, which cut every review after three lines and gave each one five stars by itself.
- **Maria V.'s smaller line** is now the part of her review about ovaio policistico.
- **One large quotation** each on Ovaio policistico (after the four phases) and on Online (after «In breve»): `voice` on a section in `content/pages.mjs`.
- **The ribbon into «Ti riconosci?»** now starts from the foot of the Google link and turns only below the reviews (`y0` in `js/05-ache.js`): at least 37px from every word from 1000 to 2560px, until it swells.
- **Opening hours** (`HOURS`): beside the skyline and on Chi sono. Confirmed as the usual ones by Paolo, 26 December. The address stays off the site.
- **Length of the home:** 22.1 to 22.9 screens at 1440x900, 22.1 to 22.7 at 390x844.
- **Checked:** the four tests; axe on 9 pages at two sizes; 440 internal links; no script errors; the section with reduced motion, without JavaScript, by keyboard on a phone size. Chromium only.

### In studio, one scene (26 December, night)
- **«Entra pure.» is gone** (Paolo: cut it, and put everything next to the skyline). The first visit and the opening hours now stand in the skyline's own column, between the headline and the button (`.siena__copy`, `.siena__hours`). The window, its line and its photo went with it: the drawing fills that side, a photo would sit on top of it.
- **Length of the home:** 22.9 to 22.0 screens at 1440x900, 22.7 to 21.8 at 390x844.
- **Checked:** the words against the drawing at twelve sizes from 320 to 2560px (nearest 27px on phones, 56px on wide screens); no motion, no JavaScript; the four tests; axe on 9 pages at two sizes; 439 internal links; no script errors. Chromium only.

### A ring for each person (26 December, night)
Paolo chose the rings over the sliding photographs, and asked for four different movements instead of one repeated four times.
- **The four** (`#casi` in `index.html`, `.tale*` in the styles, `js/10-stories.js`): the ribbon climbs and goes round, and its tip paints the picture; it draws an eight, before in one ring and after in the other; a loop wider than the screen is pulled tight while the two halves come in from below and above and meet; it winds in from outside, in coral, and the picture opens from the seam. That last ring swells into the ground of «La soluzione».
- **How it is drawn:** `draw(u)` depends only on the scroll (u in screens from where the section takes hold), so it runs the same backwards and nothing moves by itself. Sizes and places are in `layout()`, the times in `T`, the camera and the tip in `g.cam` and `g.tip`. On tall screens the eight stands up. The chapter mark steps aside when the ribbon passes over it.
- **Which piece of each photo shows** is in `CROP`: shoulders and hips stand at the same height before and after.
- **The photos** were taken on different days. `tools/match_stories.py` brings them to one light, measured on the grey wall behind; no shapes, no skin, no marks. The files before it are in `7ac546f`. Don't run it on files it has already matched.
- **Names:** `STORIES` in `content/riccardo.mjs`, a first name and one sentence of theirs for each. Empty for now, so nothing shows.
- **Still versions:** reduced motion, no JavaScript and screens lower than 480px get the four finished rings, in order.
- **`js/04-ribbon.js`** lost everything it did for the old gallery: 129 to 78 KB. The new script is 19.
- **Speed**, processor slowed, old and new one after the other: on a phone the same (median 16.7 ms a frame); on desktop 33 ms a frame against 100, with software drawing.
- **Length of the home:** 22.0 to 23.1 screens at 1440x900, 21.8 to 22.9 at 390x844.
- **Checked:** the new gallery test (1,264 frames at eight sizes) and the other three; axe on 9 pages at two sizes, and on the gallery at five moments; 436 internal links; no script errors; wheel down and back up, keyboard, links straight into the chapters, turning a phone midway; hero and «Ti riconosci?» against the version before. Chromium only.
- **Deleted** (Paolo, the same day), used by no page: `js/02-offer-testimonials.js` with its test `voices-motion`, and `studio-siena-01.webp`. They are in git at `0a737f5`.
- **Seen, not touched:** on the inner pages the small drawn sprig above the last headline never shows (`.sprig` in the styles stays clipped). It only leaves a little air.

### The reviews, a list that opens (26 December, night)
Paolo: on desktop the four reviews looked like huge blocks of text. Of three mock-ups he chose B, a list that opens.
- **A row** is a name and one line of that person's own words; it opens on the whole passage, where the same words are marked. The four passages are the same as before. (Since 1 January one is open at a time.) Silvia R.'s is open from the start, to show what the rows do (`open` in `content/riccardo.mjs`).
- **The words:** `line` in `content/riccardo.mjs`. The builder stops if a line is not, word for word, in its own passage.
- **The ribbon:** the rule of an open row is a small ribbon, a straight line that ends on a ring, the same in all four. It draws once, when the row opens; with a mouse a closed row shows the first bit of it. Nothing moves by itself. The first version had a different one for each person (threads, stitches, ring, wave: in git at `69f65da`); Paolo found that it felt unintentional: one only.
- **Plain `<details>`:** they work without the script and from the keyboard. With reduced motion they open at once.
- **The page doesn't move:** `opened()` in `js/04-ribbon.js` takes the open passages off the heights it measures. Without it, every click rebuilt the page's ribbon (40 to 70 ms) and recalculated the slow stretch.
- **Length of the home:** 23.1 to 23.2 screens at 1440x900, 22.9 to 23.4 at 390x844.
- **Checked:** the new test (the ribbon at five widths) and the other three; axe on 9 pages at two sizes, and on this section with every row open; 437 internal links; no script errors; clicks in a hurry, keyboard, reduced motion, no JavaScript, 320 to 2560px; the big ribbon at least 37px from every word, rows open or closed; the chapters below look the same with the rows open. Chromium only.

### After the review of version 23 (1 January)
Paolo's answers: the photo session has not happened yet; nothing yet from the patients; the reviews stay a list, tighter.
- **Before and after: nobody stands alone.** Each of the four now has a line of Riccardo's beside the ring (above it on phones), so no half of the screen is empty. Two of the lines are new and wait for his approval: «Nessuna si misura solo allo specchio.» and «E il resto, in foto, non si vede.» The name and the sentence of each person have their own place (`STORIES`), drawn only when both are there.
- **The pinned scenes are shorter**, by 15 to 20%: «Ti riconosci?» 245vh (`--ache-run`), the four rings 2.1 screens (`RUN`), the promises likewise, and the slow stretch beside the reviews. The home went from 23.2 to 21.0 screens at 1440x900 and from 23.8 to 21.5 at 390x844.
- **Every stop is a whole picture** (`js/03-rest.js`): in each scene `rest.gaps` lists the stretches between two whole pictures. If the page stands still there for 130 ms, what is shown moves on to the nearest one; the page itself is never moved, and scrolling gives the difference back. The words of these scenes play through by themselves as soon as they come in (state classes), so none is ever half written.
- **The opening.** The portrait is a new cut from the original photo, 900 x 1080, 74 KB: hair strand by strand, a clean coat edge, a little warmer. The face is not altered. `shade()` in `js/04-ribbon.js` lays a soft shadow of the ribbon on his coat, and on phones `hero-portrait-shade.webp` is that of his head on the band behind. Under the button: «Prima call gratuita · 45 minuti · Senza impegno».
- **The videos.** One light for all three and a still chosen for each (`assets/video/SOURCES.md`). Each card says something of its own, how long it takes, until there is a name and a sentence (`VIDEOS`). The play mark is in the corner, off the faces. The player has the site's own controls; in full screen the browser's. Subtitles: put an approved `.vtt` in `captions` in `VIDEOS`, run the builder, and the button appears.
- **Reviews:** one open at a time, less air. If the one that closes is above, and the chosen row would end up under the header, the page goes along (`only()` in `js/11-reviews.js`).
- **Smaller:** a larger headline for «Il mio approccio»; the questions have a wider column and even margins on phones; the last screen says what the questionnaire asks for before you start it.
- **Checked:** the five test files (15 tests, among them 140 places to stop in the gallery); axe on 9 pages at two sizes, no violations; 439 internal links; 9 pages at seven sizes from 320 to 2560px, no script errors, nothing loaded from outside, no sideways scroll; the opening filmed; without motion and without JavaScript; every button of the player with a playing video. Chromium only.

---

## 6. Still open

### Waiting for Riccardo
Everything is asked for in one Word file in Italian, to fill in, sent to Paolo with version 24.

`tools/check-placeholders.sh` lists these. None of them shows on the site until it is written: the home's go in `content/riccardo.mjs`, the inner pages' in `content/pages.mjs`, the privacy page's in `privacy.html`.

- **Home:** the go-ahead of the people quoted in the reviews (they speak of their health); a name and one sentence for each video, and for each of the four people in the photos; length of the first visit; his approval of the "Domande" answers, which are drafts based on what the site already says; the same goes for the two about ovaio policistico, used on that page too.
- **In studio (home):** whether to say that the address comes with the appointment.
- **Ovaio policistico:** his approval of the new text (who it is for, PMOS, the gynaecologist).
- **His approval** of the new words on the home (hero, «Ti riconosci?», the last screen's «Il primo passo lo facciamo insieme.», the questionnaire), of the line that opens Chi sono, and of the four phases on the ovaio policistico page.
- **Chi sono:** his approval of the story; which Ordine holds number 79; and the title he wants on the site, checked with the Ordine: it says «Nutrizionista» in the headlines and «Dietista, albo n. 79» in Chi sono and at the foot.
- **The photos:** his approval of the six on the site and of where they stand (the opening of the home first), the original files (these came through a chat, in small size), and a date for the photo session: none has happened yet.
- **Certificates seen in the photos** (ISAK level one, and the degree's exact title): he must confirm them before they are written on the site.
- **Ormoni:** who the pathway is for and when a doctor is needed.
- **Privacy:** legal address (not necessarily the studio) and email, how long data is kept, who else can read it, hosting provider.
- **Online:** the word «Tu» on the map.

### Before going online
- [ ] Write the missing answers, run the builder (the domain, `https://www.riccardoluciolinutrizione.it`, is set since 1 January 2027 and a rebuild keeps it)
- [ ] `sh tools/check-placeholders.sh` must report nothing
- [ ] **The address is in use.** Seen on 1 January 2027: a one-page WordPress site on Aruba answers there, and the address without www already leads to the one with it. Before replacing it: access to the Aruba account, a full backup (files and database), the mailboxes on the domain left as they are, and a look at what plan it is (the release needs plain web space with `.htaccess`). Its only other pages are WordPress's own samples («Hello world!» and its category), so no redirects are needed
- [ ] Once the new site is up, verify the address again in Search Console (the old site had Google's Site Kit plugin) and send `sitemap.xml`
- [ ] In `privacy.html`, change `noindex` to `index,follow`
- [ ] **Written consent from the patients** in the videos and before/after photos, for this site and for health data. Riccardo is asking for it (26 December): the site doesn't go online with them before. With the gut off the site, he also says whether all three videos stay
- [ ] Have someone qualified check the privacy text **with the questionnaire beside it** (rewritten on 26 December) and the advertising rules for health professionals (before/after photos, claims)
- [ ] Subtitles for the three videos: the drafts (`tools/make-captions.py`) wait for approval, and stay out of this repo until then. The player is ready for them
- [ ] Decide whether the form should confirm the visitor is over 18: it doesn't ask
- [ ] Try the site on a **real iPhone, a real Android phone and Safari**. The old chat could only test in Chromium
- [ ] Egida's delivery promises (from Paolo's notes): domain in the client's name, client admin login, Google profile and Search Console connected, full backup, short how-to video, real-phone test, list of running costs

### Small known points
- In the test browser, which has no graphics card, the desktop icon sequence ran at about 40 frames per second and phones at 60. Paolo was asked to watch it once on a real computer.

## 7. How to work on it

```bash
# view it (from the repo folder)
python3 -m http.server 8766            # then http://localhost:8766/

# after changing content/riccardo.mjs, content/pages.mjs, or the shared header, menu or footer
node tools/build-pages.mjs

# tests: each must exit 0
for t in tests/*.cjs; do node $t >/dev/null 2>&1; echo "$t $?"; done
```

**Update the preview** (keep the same link):
1. Commit, then `bash stage.sh <empty folder>` (appendix). It copies the tracked files and spells out folder links, which the preview host needs.
2. Get the live version with `get_artifact`, slug `3e9a503e-2957-4e0c-acde-7d6e8dd1f68b` (it changes with every update).
3. Send only the changed files with `publish_files`, using that version as `base_version`. Files not listed are kept.

The preview follows the site's own rule: opening once per visit. To see it again, open a new tab.

**Put it online:** `npm i --no-save esbuild`, commit, then `node tools/release.mjs <empty folder>` and upload that folder. It minifies the styles and scripts, gives them a version in their address and writes the cache rules (`_headers`, `.htaccess`). It reads the last commit, not unsaved changes.

**Make the client zip:** `bash zip.sh <previous zip> <YYYY-MM-DD>` (appendix). It takes `LEGGIMI.txt`, the Italian note for Riccardo, from the previous zip because that note is not in the repo. Update its date and its "Cosa manca" list when they change.

## 8. Traps already met

- **Don't limit `.journey__ribbon` to inner pages** in the CSS. It looks wrong but the home relies on it; "fixing" it moved the ribbon 75px and broke the sections below.
- **Compare the whole page before and after** hero changes, not only the hero. The ribbon runs through everything.
- Wait for lazy images before a full-page screenshot, or photos look missing.
- To ask whether the screen is wide, use `wideScreen()` in the script, never the page's own width: a scrollbar makes the two differ.
- Film motion **one run at a time**: parallel runs distort the timing.
- Don't fade the header itself during the opening: the fixed footer shows through. Fade what is inside it.
- Flow lines are shown as one layer at the end: revealing them piece by piece made the sequence stutter.
- The hero's lead must stay on three lines on wide screens.
- `getPointAtLength` in loops stalls slow phones; the opening computes its curves directly.
- An unused, nearly empty repo called `riccardo-website` also exists. Paolo asked to undo its clone: leave it alone.

---
- **Checks with reduced motion miss `.has-reveal`.** The script adds that class only when motion is on, so a rule under it can break every inner page while the reduced-motion checks stay green (25 December: side margins lost for one commit). Compare layouts with motion on too.

## Appendix: scripts

These lived in the old chat's temporary folder. Save each under its name in the new chat's scratch folder and run them from there with the server on port 8766. Set `REPO` if the repo is elsewhere.

### `stage.sh`

```bash
#!/bin/bash
# stage.sh OUTDIR : copy the site for the preview, with folder links spelled out
set -e; REPO=${REPO:-/home/user/Florist-website-}; O=$(realpath -m "$1")
[ -n "$1" ] || { echo "usage: stage.sh OUTDIR"; exit 1; }
[ -z "$(ls -A "$O" 2>/dev/null)" ] || { echo "$O is not empty"; exit 1; }
mkdir -p "$O"; cd "$REPO"
git ls-files | grep -vE '^(tests|tools|content)/|\.md$|^set-domain|^\.gitattributes|^robots|^sitemap' | while read -r f; do mkdir -p "$O/$(dirname "$f")"; cp "$f" "$O/$f"; done
python3 - "$O" <<'PY'
import re,os,sys
def fix(m):
    h=m.group(1)
    if re.match(r'(https?:|mailto:|tel:|#|data:)',h): return m.group(0)
    p,x=(h.split('#',1)+[''])[:2]
    p=p.lstrip('/')
    if p=='' or p.endswith('/'): p+='index.html'
    return 'href="%s%s"'%(p,('#'+x) if x else '')
for d,_,fs in os.walk(sys.argv[1]):
    for f in fs:
        if f.endswith('.html'):
            q=os.path.join(d,f); t=open(q,encoding='utf8').read(); open(q,'w',encoding='utf8').write(re.sub(r'href="([^"]*)"',fix,t))
PY
echo "staged $(find "$O" -type f | wc -l) files in $O"
```

### `zip.sh`

```bash
#!/bin/bash
# zip.sh PREVIOUS.zip YYYY-MM-DD : client zip from the last commit
set -e; REPO=${REPO:-/home/user/Florist-website-}; P=$(realpath "$1"); D=$2; N=riccardo-lucioli-sito
[ -n "$D" ] || { echo "usage: zip.sh PREVIOUS.zip YYYY-MM-DD"; exit 1; }
W=$(mktemp -d); OUT=$PWD/$N-$D.zip
[ -e "$OUT" ] && { echo "$OUT already exists"; exit 1; }
mkdir -p "$W/$N/sito"; unzip -p "$P" "$N/LEGGIMI.txt" > "$W/$N/LEGGIMI.txt"
git -C "$REPO" archive HEAD | tar -x -C "$W/$N/sito"
(cd "$W/$N/sito" && rm -rf tools tests content README.md HANDOFF.md set-domain.sh .gitattributes)
(cd "$W" && zip -qr -X "$OUT" "$N"); unzip -tq "$OUT"; sed -n 2p "$W/$N/LEGGIMI.txt"
```

### `film.cjs`

```js
// film.cjs W H OUTDIR first|reload|return : film an arrival on the home page, one JPEG per painted frame
const {chromium}=require('playwright'),fs=require('fs');const [,,W,H,out,mode='first']=process.argv,U='http://localhost:8766/';
(async()=>{const b=await chromium.launch(),m=+W<700,p=await b.newPage({viewport:{width:+W,height:+H},isMobile:m,hasTouch:m});
p.on('pageerror',e=>console.log('ERR',e.message));const c=await p.context().newCDPSession(p);
if(mode==='reload'){await p.goto(U);await p.waitForTimeout(2600)}else{await p.goto(U+(mode==='return'?'chi-sono/':'404.html'));await p.waitForTimeout(1000)}
const fr=[];c.on('Page.screencastFrame',f=>{fr.push([f.metadata.timestamp,f.data]);c.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
await c.send('Page.startScreencast',{format:'jpeg',quality:70,maxWidth:+W,maxHeight:+H,everyNthFrame:1});
if(mode==='reload')p.reload().catch(()=>{});else if(mode==='return')p.evaluate(()=>document.querySelector('.brand').click()).catch(()=>{});else p.goto(U).catch(()=>{});
await p.waitForTimeout(3800);await c.send('Page.stopScreencast');fs.mkdirSync(out,{recursive:true});const t0=fr[0][0];
fr.forEach(f=>fs.writeFileSync(`${out}/${String(Math.round((f[0]-t0)*1000)).padStart(5,'0')}.jpg`,Buffer.from(f[1],'base64')));
console.log(out,fr.length,'frames');await b.close()})();
```

### `sheet.py`

```python
# sheet.py DIR TILEWIDTH COLUMNS TILES FROMMS TOMS : contact sheet of a film, saved as DIR.png
import sys,glob,os
from PIL import Image,ImageDraw
d,w,cols,n,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6])
fs=sorted(glob.glob(d+'/*.jpg')); T=[int(os.path.basename(f)[:5]) for f in fs]
pick=[]
for i in range(n):
    t=a+(b-a)*i/(n-1); j=min(range(len(T)),key=lambda k:abs(T[k]-t))
    if j not in pick: pick.append(j)
ims=[Image.open(fs[j]).convert('RGB') for j in pick]; h=int(ims[0].height*w/ims[0].width)
rows=-(-len(ims)//cols); s=Image.new('RGB',(cols*(w+6),rows*(h+6)),'red'); D=ImageDraw.Draw(s)
for i,im in enumerate(ims):
    x,y=(i%cols)*(w+6),(i//cols)*(h+6); s.paste(im.resize((w,h)),(x,y)); D.text((x+6,y+h-16),str(T[pick[i]]),fill='black')
s.save(d+'.png'); print(len(ims),[T[j] for j in pick])
```

### `arrivals.cjs`

```js
// arrivals.cjs : every way to reach the home page must end on the finished hero, with no script errors
const {chromium}=require('playwright'),U='http://localhost:8766/';
const state=()=>{const s=[...document.querySelectorAll('#journey .seg')];return{icons:s.filter(x=>x.classList.contains('is-in')).length+'/'+s.length,copy:getComputedStyle(document.querySelector('.hero__cta')).opacity,numbers:[...document.querySelectorAll('.tally .count')].map(x=>x.textContent).join('/'),drawn:document.getElementById('journey').classList.contains('is-drawn'),canvasGone:!document.querySelector('.opening__ribbon'),left:document.documentElement.className.replace(/(has-\S+|lenis\S*|is-finished)\s*/g,'').trim(),y:Math.round(scrollY)}};
(async()=>{const b=await chromium.launch(),err=[];const go={
first:async p=>{await p.goto(U)},
skip:async p=>{await p.goto(U,{waitUntil:'commit'});await p.waitForSelector('.opening__ch',{state:'attached'});await p.mouse.click(300,300)},
reload:async p=>{await p.goto(U);await p.waitForTimeout(2500);await p.reload()},
return:async p=>{await p.goto(U+'chi-sono/');await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('.brand').click());await p.waitForURL(/8766\/(index.html)?$/)},
section:async p=>{await p.goto(U+'#domande')},
resize:async p=>{await p.goto(U);await p.waitForFunction(()=>document.documentElement.classList.contains('is-unfurling'));await p.waitForTimeout(400);await p.setViewportSize({width:1200,height:760})},
reduced:async p=>{await p.goto(U)}};
const jobs=[[1440,900],[390,844]].flatMap(([w,h])=>Object.keys(go).filter(k=>w>700||k!=='resize').map(k=>[k,w,h]));
for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(async([k,w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700,reducedMotion:k==='reduced'?'reduce':null});c.on('weberror',e=>err.push(k+': '+e.error().message));const p=await c.newPage();
try{await go[k](p);await p.waitForTimeout(5000);console.log(w,k,JSON.stringify(await p.evaluate(state)))}catch(e){console.log(w,k,'FAIL',e.message.slice(0,150))}await c.close()}));
console.log('errors',err);await b.close()})();
```

### `overflow.cjs`

```js
// overflow.cjs WIDTH : pages that scroll sideways, and text cut off, at one width (try 320 360 390 768 1180 1440 1920)
const {chromium}=require('playwright'),w=+process.argv[2]||390,U='http://localhost:8766/';
(async()=>{const b=await chromium.launch();let bad=0;
for(const u of ['','ovaio-policistico/','chi-sono/','online/','come-funziona/','ormoni-dimagrimento/','privacy.html','brand.html','404.html']){
const p=await b.newPage({viewport:{width:w,height:w<700?800:900},isMobile:w<700,reducedMotion:'reduce'});await p.goto(U+u);await p.waitForTimeout(700);
const r=await p.evaluate(()=>{const o=[],d=document.documentElement;if(d.scrollWidth>d.clientWidth+1)o.push('PAGE '+d.scrollWidth);
document.querySelectorAll('h1,h2:not(.sr-only),h3,.btn,.eyebrow,.lead,blockquote,.tally span').forEach(e=>{const q=e.getBoundingClientRect(),s=getComputedStyle(e);if(!q.width||s.visibility==='hidden')return;if(q.right>innerWidth+1&&q.left>=0&&q.left<innerWidth||e.scrollWidth>e.clientWidth+3&&s.display!=='inline')o.push(e.textContent.trim().slice(0,30))});return o});
if(r.length){bad++;console.log(w,u||'home',r.slice(0,5).join(' | '))}await p.close()}
console.log(w,bad?bad+' page(s) to look at':'all fine');await b.close()})();
```

