// The inner pages' content (site plan, steps 4 and 5; 2026-12-02).
// `node tools/build-pages.mjs` turns this file into <slug>/index.html.
// Copy comes from what the site already says; everything only Riccardo can
// say is ph("…"): a gap, which is not drawn (its question, its list item, or the
// whole section when nothing else is in it), and which tools/check-placeholders.sh
// blocks launch on. `until`: the site's own words, standing in for a gap that
// would take its section with it.
// Prices are not shown, by choice.
import { ph, ALBO, HOURS, VOICE_PCOS, VOICE_ONLINE } from "./riccardo.mjs";

// A page title held to ~60 characters (what Google shows): the name only where it fits.
const fit = (t) => (t + " · Riccardo Lucioli").length <= 60 ? t + " · Riccardo Lucioli" : t;

// The four phases of Ormoni and Ovaio policistico.
const ORMONI_STEPS = [
  { title: "Avviare il percorso", body: "Una prima fase mirata, sulla tua situazione." },
  { title: "Stabilizzare e adattare", body: "Il piano si adatta a come rispondi." },
  { title: "Proseguire con gradualità", body: "Un ritmo più sostenibile, indicazioni aggiornate." },
  { title: "Consolidare nel tempo", body: "L’alimentazione, gestita nel tempo." },
];
const RICEVI = [
  { h: "All’inizio", items: ["La prima dieta entro 24–48 ore", "Note e protocollo di integrazione", "Una call per spiegarti tutto, dopo la consegna", "Assistenza continua", "In studio a Siena o online: lo stesso percorso"] },
  { h: "Durante il percorso", items: ["Almeno un contatto a settimana con Riccardo", "Una visita o call al mese", "WhatsApp 24/6, con risposta entro 24 ore", "Un’app dedicata al monitoraggio", "Call e revisioni quando servono", "Il supporto del team: Lisa, con 2 messaggi e 1 call a settimana"] },
];
// «Cosa ricevi, in pratica» as stacking cards (Ormoni and Online).
const RICEVI_STACK = [
  { tone: "cream", when: "All’inizio", title: "Il tuo piano, <em>in 24–⁠48 ore.</em>", items: ["La prima dieta entro 24–⁠48 ore", "Note e protocollo di integrazione", "Una call per spiegarti tutto, dopo la consegna"] },
  { tone: "plum", when: "Durante il percorso", title: "Riccardo, <em>ogni settimana.</em>", items: ["Almeno un contatto a settimana con Riccardo", "Una visita o call al mese", "Call e revisioni quando servono"] },
  { tone: "coral", when: "Durante il percorso", title: "Sempre <em>raggiungibile.</em>", items: ["WhatsApp 24/6, con risposta entro 24 ore", "Un’app dedicata al monitoraggio", "Assistenza continua"] },
  { tone: "blush", when: "Durante il percorso", title: "Mai <em>da soli.</em>", items: ["Il supporto del team: Lisa, con 2 messaggi e 1 call a settimana", "In studio a Siena o online: lo stesso percorso"] } ];
// On Ovaio policistico Riccardo is on the second card, with the tablet (Paolo's
// choice, 2026-12-26). `head` is the same photo's head, cut out: it comes out of
// the card's top edge.
const RICEVI_PCOS = RICEVI_STACK.map((c, i) => (i === 1 ? { ...c, shot: { src: "riccardo-tablet-01.webp", w: 900, h: 858, head: "riccardo-tablet-testa-01.webp", alt: "Riccardo Lucioli in studio, con il tablet in mano" } } : c));
const FAQ_BASE = [
  ["Posso fare il percorso online?", "Sì. Seguo persone in studio a Siena e online in tutta Italia: si parte allo stesso modo, dal questionario e da una prima call."],
  ["Cosa succede dopo il questionario?", "Mi arriva su WhatsApp quando premi invia: prima non parte nulla. Ti ricontatto e ci sentiamo in una prima call, gratuita, per capire la tua situazione e decidere insieme come procedere."],
  ["La prima call è gratuita?", "Sì, gratuita e senza impegno. Dura 45 minuti: capiamo la tua situazione e poi decidi tu se iniziare."],
  ["Quanto dura un percorso?", "Dipende da te. Il percorso ha quattro fasi, dai primi passi fino a gestire tutto in autonomia: ogni cambiamento ha il suo ritmo."],
  ["Quanto costa?", "Dipende dal percorso che ti serve: te lo dico chiaramente nella prima call, che è gratuita, prima di iniziare."],
];
// (Drafts from what the site already says, for Riccardo to approve; the home has them too.)
const FAQ_PCOS = [
  ["Ho l’ovaio policistico: da dove partiamo?", "Dalla tua storia: il ciclo, la pelle, il peso, l’energia e le diete che hai già provato. La diagnosi resta al medico: io costruisco il piano alimentare sulla tua situazione, e lo adattiamo passo dopo passo."],
  ["Devo rinunciare a quello che mi piace?", "L’idea è il contrario: più cibi, non meno. Il piano si allarga nel tempo, un passo alla volta, per tornare a mangiare con serenità."],
];
export const pages = [
  {
    slug: "chi-sono",
    title: "Chi sono · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Riccardo Lucioli, nutrizionista a Siena e online, laureato in Dietistica all’Università di Siena. Ovaio policistico, ormoni e peso: si parte dall’ascolto.",
    // (Structured data: the page is about Riccardo; only what the page states.)
    person: { alumniOf: "Università di Siena" },
    crumbs: [{ label: "Chi sono" }],
    eyebrow: "Nutrizionista a Siena e online",
    lead: "So cosa significa sentirsi dire che non è niente. Per questo, qualunque sia il sintomo, parto dall’ascolto.",
    ctaMarquee: true,
    // (Paolo, 2026-12-26: a picture of its own, Riccardo at the computer
    // with the printed band for a desk.)
    big: { words: ["Riccardo", "Lucioli."], sub: "Prima di tutto, ascolto.", photo: "riccardo-scrivania-01.webp", w: 770, h: 720, desk: true,
      alt: "Riccardo Lucioli, nutrizionista, al lavoro al computer",
      band: "Dietistica, Università di Siena • Iscritto all’albo dei dietisti • Siena e online • Prima di tutto, ascolto • " },
    sections: [
      { type: "bio", eyebrow: "La mia storia", title: "Da paziente <em>a nutrizionista.</em>", body: [ // (His own answers, shortened; for him to approve.)
          "Quando ne avevo bisogno, l’attenzione e la comprensione che cercavo non le ho trovate. Ho scelto questa strada per darle agli altri.",
          "Sono una persona semplice: mi è sempre piaciuto aiutare e sentirmi utile. Nel lavoro non mi fermo alla superficie, scavo per capire davvero come agire.",
          "Prima di dare la colpa a te, cerco la soluzione giusta. E se serve, cambio il piano." ], say: "So cosa significa non sentirsi ascoltati.",
        photo: "riccardo-storia-01.webp", w: 900, h: 1076, alt: "Riccardo Lucioli, in camice, nel suo studio" },
      { type: "list", eyebrow: "Formazione", title: "Cosa ho studiato, <em>dove ricevo.</em>", columns: [
        { h: "Formazione", items: ["Laurea in Dietistica, Università di Siena", `Dietista, iscritto all’albo dei dietisti: n. ${ALBO}`] },
        { h: "Dove ricevo", items: [`In studio a Siena: ${HOURS.map(([d, t]) => `${d.toLowerCase()} ${t}`).join(", ")}`, `<a href="online/">Online in tutta Italia</a>`] } ] },
      { type: "rules", label: "Come lavoro", eyebrow: "Come lavoro", title: "Dal sintomo <em>a un nuovo equilibrio.</em>", lead: `Capiamo insieme cosa scatena il problema e costruiamo un percorso nutrizionale sostenibile, nel tempo. Due percorsi: <a href="ovaio-policistico/">ovaio policistico</a> e <a href="ormoni-dimagrimento/">ormoni e dimagrimento</a>.`, steps: [
        { title: "Analisi personalizzata", body: "Ascolto la tua storia e analizzo le tue abitudini." },
        { title: "Piano su misura", body: "Un percorso nutrizionale adatto ai tuoi obiettivi e al tuo stile di vita." },
        { title: "Più serenità", body: "Sollievo, meno disagio, una quotidianità più tranquilla." } ] },
    ],
  },
  {
    slug: "come-funziona",
    title: "Come funziona il percorso · Riccardo Lucioli, nutrizionista",
    description: "Dal questionario alla prima call, fino al piano su misura: come funziona il percorso con Riccardo Lucioli, nutrizionista a Siena e online.",
    crumbs: [{ label: "Come funziona" }],
    eyebrow: "Il percorso, passo dopo passo",
    lead: "Un percorso guidato, costruito sulla tua situazione e adattato nel tempo. Ecco cosa succede, un passo alla volta.",
    ctaMarquee: true,
    // (Paolo, 2026-12-08: the big hero; the pointing picture in full and
    // mirrored, so it isn't Ormoni's crop again.)
    big: { words: ["Come", "funziona."], sub: "Dal primo messaggio in\u00a0poi.", photo: "final-photo-01.webp", w: 417, h: 708, flip: true,
      alt: "Riccardo Lucioli, nutrizionista, indica in alto",
      band: "Bastano pochi minuti • Il questionario • La prima call gratuita • Il tuo piano in 24–48 ore • Siena e online • " },
    sections: [
      { type: "rules", label: "Il primo passo", eyebrow: "Il primo passo", title: "Dal questionario <em>alla prima call.</em>", steps: [
        { title: "Compili il questionario", body: "Bastano pochi minuti: cosa ti porta qui, da quanto tempo, e se preferisci lo studio o online." },
        { title: "Me lo mandi su WhatsApp", body: "Le risposte partono solo quando premi invia su WhatsApp. Le leggo di persona." },
        { title: "Una call gratuita", body: "45 minuti, senza impegno: capiamo la tua situazione e poi decidi tu se iniziare." },
        { title: "Inizia il percorso", body: "La prima dieta entro 24–48 ore, poi una call per spiegarti tutto." } ] },
      { type: "list", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", columns: RICEVI },
      { type: "text", eyebrow: "Costi", title: "E i costi? <em>Te li dico prima di iniziare.</em>", body: ["Il costo dipende dal percorso che ti serve. Nella prima call, che è gratuita e senza impegno, ti spiego tutto chiaramente, prima di iniziare."] },
      { type: "pair", eyebrow: "In studio o online", title: "A Siena o da casa: <em>lo stesso percorso.</em>", lead: "Si parte allo stesso modo, dal questionario e da una prima call.", items: [
        { photo: "studio-plicometro.webp", w: 760, h: 950, alt: "Il plicometro sulla scrivania dello studio", title: "In studio, a Siena", note: "Ci vediamo di persona." },
        { photo: "riccardo-online-01.webp", w: 960, h: 1200, alt: "Riccardo Lucioli mostra il questionario sullo schermo del computer", title: "Da casa, online", note: "Seguo persone in tutta Italia.", link: { href: "online/", label: "Come funziona online" } } ] },
    ],
  },
  // (Paolo's choice, 2026-12-25: the first path. The ring that settles is
  // tools/scenes.mjs `ring`; the four phases are the ones of Ormoni.)
  {
    slug: "ovaio-policistico",
    title: "Nutrizionista per ovaio policistico (PCOS) a Siena e online",
    description: "Riccardo Lucioli, nutrizionista a Siena e online: un percorso alimentare su misura per l’ovaio policistico (PCOS, ora PMOS), passo dopo passo.",
    condition: { name: "Sindrome dell’ovaio policistico", alternateName: ["PCOS", "PMOS", "Polyendocrine Metabolic Ovarian Syndrome"] },
    service: { name: "Percorso nutrizionale per l’ovaio policistico", serviceType: "Consulenza nutrizionale", areaServed: "Italia" },
    crumbs: [{ label: "Ovaio policistico" }],
    eyebrow: "Sindrome dell’ovaio policistico (PCOS, ora PMOS)",
    h1: "Nutrizionista per l’ovaio policistico, <em>a Siena e online.</em>",
    lead: "Ti aiuto a capire cosa scatena i sintomi e a costruire un’alimentazione su misura, passo dopo passo.",
    ctaMarquee: true,
    ring: { word: "PCOS" },
    sections: [
      { type: "text", twirl: ["r", "blush"], eyebrow: "In breve", title: "Ovaio policistico: <em>cosa sapere.</em>", body: [ // (Riccardo's answer of 2026-12-26, for him to approve. The new name: The Lancet, 12 May 2026; Italian sources differ on how to translate it, so it stands as initials.)
        "È un percorso per le donne che hanno i sintomi dell’ovaio policistico: ciclo irregolare, peli in eccesso, acne, peso in più, difficoltà a restare incinta.",
        "La PCOS ha un nome nuovo: dal 2026 si chiama PMOS, perché riguarda gli ormoni e il metabolismo, non solo le ovaie. Per qualche anno troverai tutti e due i nomi." ], link: { href: "online/", label: "Il percorso anche online" } },
      { type: "rules", eyebrow: "Il mio metodo", title: "Quattro fasi, <em>al tuo ritmo.</em>", label: "Il mio metodo",
        lead: "Non una dieta lampo: un percorso in quattro fasi, costruito sulla tua situazione e adattato nel tempo.", link: { href: "come-funziona/", label: "Come funziona il percorso" },
        steps: ORMONI_STEPS, voice: VOICE_PCOS },
      { type: "stack", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", lead: `Cosa succede, concretamente, quando inizi: dalla prima dieta al supporto di ogni settimana, in studio a Siena o <a href="online/">online</a>.`, cards: RICEVI_PCOS },
      { type: "text", twirl: ["r", "plum"], eyebrow: "Insieme al medico", title: "La diagnosi <em>la fa il medico.</em>", body: ["Io costruisco il piano alimentare sulla tua situazione, e lo adattiamo passo dopo passo. Se la tua ginecologa o il tuo ginecologo vuole collaborare, lavoriamo insieme."] },
      { type: "chat", layout: "stack", twirl: ["l", "blush"], eyebrow: "Domande", title: "Prima di scrivermi, <em>le domande di tutti.</em>", items: [...FAQ_PCOS, ...FAQ_BASE.slice(0, 2)] },
      { type: "cross", href: "ormoni-dimagrimento/", title: "Ormoni e <em>dimagrimento?</em>", body: "Un percorso di dimagrimento costruito sulla tua situazione, con un ritmo sostenibile.", photo: "riccardo-ormoni.webp", w: 417, h: 590 },
    ],
  },
  {
    slug: "ormoni-dimagrimento",
    title: "Nutrizionista per ormoni e dimagrimento a Siena e online",
    description: "Un percorso di dimagrimento costruito sulla tua situazione, con un ritmo sostenibile: Riccardo Lucioli, nutrizionista a Siena e online.",
    service: { name: "Percorso nutrizionale per ormoni e dimagrimento", serviceType: "Consulenza nutrizionale", areaServed: "Italia" },
    crumbs: [{ label: "Ormoni e dimagrimento" }],
    eyebrow: "Nutrizionista a Siena e online",
    lead: "Un percorso di dimagrimento costruito sulla tua situazione individuale, con un ritmo sostenibile e indicazioni aggiornate.",
    // (Paolo, 2026-12-07: a world of its own;
    // «Cosa ricevi» as cards stacking one over the other on scroll.)
    ctaMarquee: true,
    // (Paolo, 2026-12-08: the big hero, tools/build-pages.mjs bigHero.)
    big: { words: ["Ormoni e", "dimagrimento."], sub: "Con gradualità.", photo: "riccardo-ormoni.webp", w: 417, h: 590, alt: "Riccardo Lucioli, nutrizionista, in camice, indica in alto",
      band: "Ritmo sostenibile • Su misura • Gradualità • Siena e online • Un’app dedicata • " },
    sections: [
      // (Paolo's choice, 2026-12-25: a nervous wave that settles.)
      { type: "wave", eyebrow: "Il mio metodo", title: "Quattro fasi, <em>un ritmo sostenibile.</em>",
        lead: "Non una dieta lampo: un percorso in quattro fasi, costruito sulla tua situazione e adattato nel tempo.",
        steps: ORMONI_STEPS },
      { type: "stack", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", lead: `Cosa succede, concretamente, quando inizi: dalla prima dieta al supporto di ogni settimana, in studio a Siena o <a href="online/">online</a>.`, cards: RICEVI_STACK },
      { type: "text", twirl: ["r", "blush"], eyebrow: "Per chi è", title: "Quando il peso <em>non cambia.</em>", body: [ph("per chi è questo percorso: quali situazioni ormonali segui e quando serve il medico")], link: { href: "ovaio-policistico/", label: "Hai l’ovaio policistico? La sua pagina" }, until: ["Un ciclo che salta, la pelle che cambia, un peso che non si muove. E nessuno che ti spieghi perché."] },
      { type: "chat", layout: "stack", twirl: ["l", "plum"], eyebrow: "Domande", title: "Prima di scrivermi, <em>le domande di tutti.</em>", items: FAQ_BASE.slice(0, 3) },
      { type: "cross", href: "ovaio-policistico/", title: "Ovaio <em>policistico?</em>", body: "Ciclo irregolare, acne, peli in eccesso, peso: un percorso pensato per la PCOS, ora PMOS.", photo: "riccardo-camice-01.webp", w: 680, h: 961 },
    ],
  },
  {
    slug: "online",
    // (Paolo, 2026-12-08: more dedication and SEO. Searches: «nutrizionista
    // online», «consulenza nutrizionale online», «dieta online
    // personalizzata». Copy only from what the site already says.)
    title: "Nutrizionista online in tutta Italia · Riccardo Lucioli",
    description: "Consulenza nutrizionale online con Riccardo Lucioli: prima call gratuita, piano su misura in 24–48 ore, un contatto ogni settimana. In tutta Italia.",
    crumbs: [{ label: "Online in tutta Italia" }],
    eyebrow: "In tutta Italia, da Siena",
    lead: "Lo stesso percorso dello studio di Siena, a distanza. Si parte dal questionario e da una prima call gratuita, ovunque tu sia.",
    ctaMarquee: true,
    // (The big hero, as on the two paths; Riccardo at his desk, as on a call.)
    big: { words: ["Nutrizionista", "online."], sub: "Ovunque tu sia.", photo: "desk-riccardo-01.webp", w: 541, h: 447, wide: true,
      alt: "Riccardo Lucioli, nutrizionista online, alla scrivania",
      band: "Da casa tua • In pausa pranzo • Dal divano • In viaggio • In tutta Italia • " },
    // (Structured data: the service, offered online across Italy.)
    faqSchema: true,
    service: { name: "Consulenza nutrizionale online", serviceType: "Consulenza nutrizionale", areaServed: "Italia" },
    sections: [
      { type: "text", eyebrow: "In breve", title: "Una consulenza nutrizionale online, <em>come in studio.</em>", body: [
        "Seguo persone in studio a Siena e online in tutta Italia. Se abiti lontano, hai poco tempo per spostarti o sei spesso in viaggio, puoi fare il percorso da casa tua: cambia solo il luogo, non il percorso.",
        "Il questionario, la prima call gratuita, il piano alimentare su misura e il contatto di ogni settimana sono gli stessi. Il percorso si costruisce sulla tua situazione e sui tuoi tempi, non su una dieta uguale per tutti." ], voice: VOICE_ONLINE },
      // (Paolo's choice, 2026-12-25: Italy in one line before the steps.)
      { type: "rules", scene: "italy", eyebrow: "Come funziona online", title: "Lo stesso percorso, <em>a distanza.</em>", lead: "In studio a Siena e online in tutta Italia: cambia solo il luogo.", label: "Online", steps: [
        { title: "Il questionario", body: "Bastano pochi minuti; me lo mandi su WhatsApp." },
        { title: "La prima call, gratuita", body: "45 minuti su Google Meet, senza impegno: capiamo la tua situazione e decidiamo insieme come procedere." },
        { title: "Il tuo piano", body: "La prima dieta entro 24–48 ore, poi una call per spiegarti tutto." },
        { title: "Il contatto nel tempo", body: "Almeno un contatto a settimana, WhatsApp e un’app dedicata al monitoraggio." } ] },
      { type: "stack", eyebrow: "Cosa ricevi", title: "Anche online, <em>tutto il percorso.</em>", lead: "Cosa succede, concretamente, quando inizi da casa: dalla prima dieta al supporto di ogni settimana.", cards: RICEVI_STACK },
      { type: "cards", eyebrow: "I percorsi online", title: "Cosa seguo, <em>anche a distanza.</em>", lead: "Ogni percorso si può fare in studio a Siena oppure online.", cards: [
        { href: "ovaio-policistico/", title: "Ovaio policistico (PCOS)", body: "Ciclo irregolare, acne, peso, poca energia" },
        { href: "ormoni-dimagrimento/", title: "Ormoni e dimagrimento", body: "Un percorso con un ritmo sostenibile" } ] },
      { type: "chat", layout: "stack", twirl: ["r", "plum"], eyebrow: "Domande", title: "Le domande <em>sull’online.</em>", items: [
        ["La consulenza online funziona come quella in studio?", "Sì: è lo stesso percorso. Si parte allo stesso modo, dal questionario e da una prima call, e il contatto nel tempo è lo stesso."],
        FAQ_BASE[1], FAQ_BASE[2],
        ["In quanto tempo ricevo il piano?", "La prima dieta arriva entro 24–48 ore, insieme a note e protocollo di integrazione. Poi ci sentiamo in una call per spiegarti tutto."],
        ["Come ci sentiamo durante il percorso?", "Almeno un contatto a settimana con me, una visita o call al mese, WhatsApp 24/6 con risposta entro 24 ore e un’app dedicata al monitoraggio."],
        ["Con quale app ci sentiamo?", "Con Google Meet: apri un link dal telefono o dal computer, e ci siamo."],
        FAQ_BASE[4] ] },
    ],
  },
];
