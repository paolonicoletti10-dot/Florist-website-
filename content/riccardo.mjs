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

// His Google profile, and real reviews copied from it word for word, with the
// name as shown there. From one review up they drift past under Maria V.'s.
export const GOOGLE = {
  profile: "https://share.google/SkNcYR6xEV2RQZKPS",
  reviews: [
    { name: "", text: ph("quattro recensioni Google vere, meglio se sull’ovaio policistico") },
  ],
};

// How long the first visit takes: a sentence for step 03 of «Come iniziare».
export const FIRST_VISIT = ph("durata della prima visita, in una frase");

// The videos, by file: the name to show and one line, with the person's consent.
export const VIDEOS = {
  "video-3": { name: ph("nome, video 3"), line: "" },
  "video-2": { name: ph("nome, video 2"), line: "" },
  "video-1": { name: ph("nome, video 1"), line: "" },
};
