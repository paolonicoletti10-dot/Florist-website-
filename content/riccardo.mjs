// What only Riccardo can say, for the home. Write the answer in place of its
// ph("…"), run `node tools/build-pages.mjs`, and it appears on the site.
//
// Until then nothing is drawn (Paolo's choice, 2026-12-25): no yellow label, no
// empty card, and no heading left alone over nothing. The inner pages follow
// the same rule: their gaps are the ph("…") lines in content/pages.mjs.
// tools/check-placeholders.sh lists every gap still open and blocks the launch.

export const ph = (what) => `[DA COMPLETARE: ${what}]`;
export const isGap = (v) => !v || String(v).includes("[DA COMPLETARE");

// The studio (the home's «In studio», the privacy page, the structured data).
// With the street in place the link to Google Maps and the pin on the skyline
// come with it. The link is an ordinary one: nothing loads from Google.
export const STUDIO = {
  street: ph("via e numero dello studio"), // "Via … 12"
  postcode: "",                            // "53100", if he wants it shown
  when: ph("giorni e orari in cui riceve"),
  how: ph("come arrivare: a piedi, parcheggio"),
  map: "",                                 // his own Google Maps link; without it, the address is searched for
};

// His Google profile, and real reviews copied from it word for word, with the
// name as shown there. From one review up they drift past under Maria V.'s.
export const GOOGLE = {
  profile: ph("link al profilo Google"),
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
