// What only Riccardo can say, for the home. Write the answer in place of its
// ph("…"), run `node tools/build-pages.mjs`, and it appears on the site.
//
// Until then nothing is drawn (Paolo's choice, 2026-12-25): no yellow label, no
// empty card, and no heading left alone over nothing. The inner pages follow
// the same rule: their gaps are the ph("…") lines in content/pages.mjs.
// tools/check-placeholders.sh lists every gap still open and blocks the launch.

export const ph = (what) => `[DA COMPLETARE: ${what}]`;
export const isGap = (v) => !v || String(v).includes("[DA COMPLETARE");

// His number on the dietitians' register (Riccardo, 2026-12-26): Chi sono and
// every page's last line.
export const ALBO = "79";

// (The studio's address is not shown on the site: Riccardo, 2026-12-26.)

// When the studio is open (his Google profile, passed on by Paolo, 2026-12-26).
export const HOURS = [["Lunedì–venerdì", "9–19"], ["Sabato", "8–12"]];

// His Google profile, and real reviews copied from it word for word (Paolo,
// 2026-12-26). «[…]» marks every cut inside a passage; one that starts or ends at
// a comma or a colon gets its capital or its full stop. First name and initial only; no stars,
// since not all of them came with their rating. What is left out: results
// (weight, the cycle), other people's work, and the gut, which is off the site.
// Each one is a row that opens (js/11-reviews.js). `line`: what the row says when
// closed, words of that same passage (the builder stops if they are not in it).
// `ribbon`: how its rule is drawn, after what it says: threads, stitches, ring,
// wave. `open`: the one that is open when the page loads.
export const GOOGLE = {
  profile: "https://share.google/SkNcYR6xEV2RQZKPS",
  reviews: [
    { name: "Chiara B.", line: "Disponibile, empatico <em>e comprensivo.</em>", ribbon: "threads",
      text: "Soffro di PCOS, una condizione che mi ha sempre messa a disagio, nonostante le molteplici diete, e non mi ha mai fatta sentire capita e ascoltata al 100%. […] Sin da subito si è mostrato disponibile, empatico e comprensivo." },
    { name: "Silvia R.", line: "Una dieta <em>cucita su misura</em> per voi.", ribbon: "stitches", open: true,
      text: "Il percorso è stato strutturato passo dopo passo, riadattato al bisogno e rivisto nelle differenti fasi, con confronti settimanali costanti. Pertanto non aspettatevi una dieta “per tutti”, ma una dieta cucita su misura per voi." },
    { name: "Arianna M.", line: "Non lascia mai <em>nulla al caso.</em>", ribbon: "ring",
      text: "Mi hanno incuriosito i suoi video perché parlava proprio dei problemi che stavo affrontando io in quel momento, cioè di PCOS […]. Mi è piaciuto subito il modo in cui lavora in modo davvero attento e professionale non lascia mai nulla al caso." },
    { name: "Redi V.", line: "Mi ha insegnato ad <em>ascoltare il mio corpo.</em>", ribbon: "wave",
      text: "Spiega tutto in maniera precisa ma allo stesso tempo semplice, e ti aiuta a capire il perché delle cose. Attraverso il cibo mi ha insegnato ad ascoltare il mio corpo e a capire di cosa avesse realmente bisogno." },
  ],
};
// One large on each of two inner pages, other words of the same reviews.
export const VOICE_PCOS = { name: "Chiara B.", text: "Mi sono sentita a mio agio, <em>mai giudicata e sempre ascoltata.</em>" };
export const VOICE_ONLINE = { name: "Silvia R.", text: "Nonostante le centinaia di km che ci separano, <em>il suo è stato un monitoraggio costante e scrupoloso.</em>" };

// The four people of the gallery, in the order they appear: first name (with
// their consent) and one line in plain words on what changed in their daily
// life. No kilos, no promises.
export const STORIES = [
  { name: ph("nome, storia 1"), line: ph("che cosa è cambiato, storia 1") },
  { name: ph("nome, storia 2"), line: ph("che cosa è cambiato, storia 2") },
  { name: ph("nome, storia 3"), line: ph("che cosa è cambiato, storia 3") },
  { name: ph("nome, storia 4"), line: ph("che cosa è cambiato, storia 4") },
];

// How long the first visit takes: a sentence for step 03 of «Come iniziare».
export const FIRST_VISIT = ph("durata della prima visita, in una frase");

// The videos, by file: the name to show and one line, with the person's consent.
export const VIDEOS = {
  "video-3": { name: ph("nome, video 3"), line: "" },
  "video-2": { name: ph("nome, video 2"), line: "" },
  "video-1": { name: ph("nome, video 1"), line: "" },
};
