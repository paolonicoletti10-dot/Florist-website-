// The inner pages' content (site plan, steps 4 and 5; 2026-12-02).
// `node tools/build-pages.mjs` turns this file into <slug>/index.html.
// Copy comes from what the site already says; everything only Riccardo can
// say is ph("…"): a gap, which is not drawn (its question, its list item, or the
// whole section when nothing else is in it), and which tools/check-placeholders.sh
// blocks launch on. `until`: the site's own words, standing in for a gap that
// would take its section with it.
// Prices are not shown, by choice.
import { ph } from "./riccardo.mjs";

// A page title held to ~60 characters (what Google shows): the name only where it fits.
const fit = (t) => (t + " · Riccardo Lucioli").length <= 60 ? t + " · Riccardo Lucioli" : t;

// The method's four steps, in full (the condition pages' stacking rows).
const INTESTINO_STEPS = [
  { title: "Individuare i trigger", body: "Individuazione dei fattori alimentari coinvolti e modifiche iniziali personalizzate." },
  { title: "Reintrodurre e osservare", body: "Reintroduzioni guidate per osservare la risposta ai diversi alimenti e preparare la fase successiva." },
  { title: "Ampliare e consolidare", body: "Combinazioni alimentari e aumento graduale delle fibre, adattati alla risposta individuale." },
  { title: "Stabilizzare e gestire", body: "Consolidamento del percorso e indicazioni per gestire l’alimentazione nella quotidianità con maggiore autonomia." },
];
// The four phases of Ormoni and Ovaio policistico.
const ORMONI_STEPS = [
  { title: "Avviare il percorso", body: "Una prima fase mirata, sulla tua situazione." },
  { title: "Stabilizzare e adattare", body: "Il piano si adatta a come rispondi." },
  { title: "Proseguire con gradualità", body: "Un ritmo più sostenibile, indicazioni aggiornate." },
  { title: "Consolidare nel tempo", body: "L’alimentazione, gestita nel tempo." },
];
// The method's four steps, short (the ribbon pages).
const INTESTINO_SHORT = [
  { title: "Individuare i trigger", body: "Capiamo quali alimenti scatenano i sintomi." },
  { title: "Reintrodurre e osservare", body: "Reintroduzioni guidate, una alla volta." },
  { title: "Ampliare e consolidare", body: "Più varietà e più fibre, al tuo ritmo." },
  { title: "Stabilizzare e gestire", body: "La quotidianità, con più autonomia." },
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
  ["La prima call è gratuita?", "Sì, gratuita e senza impegno. Capiamo la tua situazione e poi decidi tu se iniziare."],
  ["Quanto dura un percorso?", "Dipende da te. Il percorso ha quattro fasi, dai primi passi fino a gestire tutto in autonomia: ogni cambiamento ha il suo ritmo."],
  ["Quanto costa?", "Dipende dal percorso che ti serve: te lo dico chiaramente nella prima call, che è gratuita, prima di iniziare."],
];
// (Drafts from what the site already says, for Riccardo to approve; the home has them too.)
const FAQ_PCOS = [
  ["Ho l’ovaio policistico: da dove partiamo?", "Dalla tua storia: il ciclo, la pelle, il peso, l’energia e le diete che hai già provato. La diagnosi resta al medico: io costruisco il piano alimentare sulla tua situazione, e lo adattiamo passo dopo passo."],
  ["Devo rinunciare a quello che mi piace?", "L’idea è il contrario: più cibi, non meno. Il piano si allarga nel tempo, un passo alla volta, per tornare a mangiare con serenità."],
];
const PERCORSI = { href: "intestino/", label: "Percorso Intestino" };

// (Drafts from the site's own words, until Riccardo says how he works with the doctor.)
const MEDICO = ["Io costruisco il piano alimentare sulla tua situazione, e lo adattiamo passo dopo passo."];

// The four conditions under Intestino: their cards (on /intestino and, as
// "the others", at the foot of each condition's page).
// (In the order of the tract, from the stomach down.)
const CONDITIONS = [
  { href: "intestino/gastrite/", short: "Gastrite", title: "Gastrite e reflusso", body: "Acidità, bruciore, digestione lenta" },
  { href: "intestino/sibo/", short: "SIBO", title: "SIBO", body: "Sovracrescita batterica dell’intestino tenue" },
  { href: "intestino/colon-irritabile/", short: "IBS", title: "Colon irritabile", body: "Sindrome dell’intestino irritabile" },
  { href: "intestino/mici/", short: "MICI", title: "MICI", body: "Malattie infiammatorie croniche intestinali" },
];

// A condition's page (Paolo, 2026-12-08: in the design of the Percorsi,
// with a way back to Intestino always at hand). It opens on the
// gut as Intestino draws it, with its own stretch lit; then what to know, the method's
// ribbon, the doctor, the questions, and the other three conditions.
function condition(slug, name, full, kw, about, credit = "") {
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const me = CONDITIONS.find((c) => c.href === `intestino/${slug}/`);
  return {
    slug: `intestino/${slug}`,
    // (SEO pass, 2026-12-08: titles held to ~60 characters; the name is
    // added only where it fits.)
    title: fit(`Nutrizionista per ${name} a Siena e online`),
    description: `Riccardo Lucioli, nutrizionista a Siena e online: un percorso alimentare su misura per ${full.charAt(0).toLowerCase() + full.slice(1)}.`,
    keyword: kw,
    crumbs: [PERCORSI, { label: me.title }],
    eyebrow: full,
    h1: `Nutrizionista per ${name}, <em>a Siena e online.</em>`,
    lead: "Ti aiuto a capire cosa scatena i sintomi e a costruire un’alimentazione su misura, passo dopo passo.",
    ctaMarquee: true, back: PERCORSI,
    // (Structured data: the page is about this condition; schema.org MedicalCondition.)
    condition: { name: full.replace(/ \(.*\)$/, ""), ...(full.match(/\((.*)\)$/) ? { alternateName: full.match(/\((.*)\)$/)[1] } : {}) },
    tract: { cards: CONDITIONS, slug },
    sections: [
      { type: "text", twirl: ["l", "blush"], eyebrow: "In breve", title: `${Name}: <em>cosa sapere.</em>`, body: [ph(`3–5 righe con parole tue su ${full.toLowerCase()}: cos’è, i sintomi più comuni, per chi è questa pagina`)], link: { href: "online/", label: "Il percorso anche online" } },
      // (Paolo, 2026-12-08: not the ribbon path again on every page; the four
      // steps as rows stacking over each other.)
      { type: "rules", eyebrow: "Il mio metodo", title: "Quattro passi, <em>al tuo ritmo.</em>", label: "Il mio metodo",
        lead: `Lo stesso metodo del percorso Intestino, costruito sui tuoi sintomi e sui tuoi tempi.${credit}`, link: { href: "intestino/#s1", label: "Il percorso intero" },
        steps: INTESTINO_STEPS },
      { type: "text", twirl: ["r", "plum"], eyebrow: "Insieme al medico", title: "La diagnosi <em>la fa il medico.</em>", body: [ph("come lavori con il medico o il gastroenterologo, e quando mandi qualcuno da loro")], until: MEDICO },
      { type: "chat", layout: "stack", twirl: ["l", "blush"], eyebrow: "Domande", title: `Le domande ${about}.`, items: [[ph(`una domanda frequente su ${full.toLowerCase()}`), ph("la tua risposta")], [ph("una seconda domanda"), ph("la tua risposta")]] },
      { type: "tiles", eyebrow: "Gli altri disturbi", title: "Non è il tuo? <em>Guarda gli altri.</em>", lead: "Oppure torna al percorso Intestino, con il metodo e tutti i disturbi.",
        cards: CONDITIONS.filter((c) => c !== me).concat([{ href: "intestino/", short: "Tutti", title: "Percorso Intestino", body: "Il metodo e tutti i disturbi" }]) },
    ],
  };
}

export const pages = [
  {
    slug: "chi-sono",
    title: "Chi sono · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Riccardo Lucioli, nutrizionista a Siena e online, laureato in Dietistica all’Università di Siena. Ovaio policistico, intestino, ormoni: si parte dall’ascolto.",
    // (Structured data: the page is about Riccardo; only what the page states.)
    person: { alumniOf: "Università di Siena" },
    crumbs: [{ label: "Chi sono" }],
    eyebrow: "Nutrizionista a Siena e online",
    lead: "So cosa significa sentirsi dire che non è niente: per anni ho avuto problemi gastrointestinali. Per questo, qualunque sia il sintomo, parto dall’ascolto.",
    ctaMarquee: true,
    // (Paolo, 2026-12-26: a picture of its own, Riccardo at the computer
    // with the printed band for a desk.)
    big: { words: ["Riccardo", "Lucioli."], sub: "Ci sono passato anch’io.", photo: "riccardo-scrivania-01.webp", w: 770, h: 720, desk: true,
      alt: "Riccardo Lucioli, nutrizionista, al lavoro al computer",
      band: "Dietistica, Università di Siena • Certificato Monash per l’IBS • Siena e online • Ci sono passato anch’io • " },
    sections: [
      { type: "bio", eyebrow: "La mia storia", title: "Da paziente <em>a nutrizionista.</em>", body: [ph("la tua storia in 4–6 righe: quando sono iniziati i disturbi, cosa non ha funzionato, perché hai scelto questo lavoro")], say: "So cosa significa non sentirsi ascoltati.",
        photo: "riccardo-storia-01.webp", w: 900, h: 1076, alt: "Riccardo Lucioli, in camice, nel suo studio" },
      { type: "list", eyebrow: "Formazione", title: "Cosa ho studiato, <em>dove ricevo.</em>", columns: [
        { h: "Formazione", items: ["Laurea in Dietistica, Università di Siena", "Certificato Monash per l’IBS", ph("iscrizione all’albo e numero, se previsto")] },
        { h: "Dove ricevo", items: ["In studio a Siena", `<a href="online/">Online in tutta Italia</a>`] } ] },
      { type: "rules", label: "Come lavoro", eyebrow: "Come lavoro", title: "Dal sintomo <em>a un nuovo equilibrio.</em>", lead: `Capiamo insieme cosa scatena il problema e costruiamo un percorso nutrizionale sostenibile, nel tempo. Tre percorsi: <a href="ovaio-policistico/">ovaio policistico</a>, <a href="intestino/">intestino e digestione</a> e <a href="ormoni-dimagrimento/">ormoni e dimagrimento</a>.`, steps: [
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
        { title: "Una call gratuita", body: "Senza impegno: capiamo la tua situazione e poi decidi tu se iniziare." },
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
    description: "Riccardo Lucioli, nutrizionista a Siena e online: un percorso alimentare su misura per la sindrome dell’ovaio policistico (PCOS), passo dopo passo.",
    condition: { name: "Sindrome dell’ovaio policistico", alternateName: "PCOS" },
    service: { name: "Percorso nutrizionale per l’ovaio policistico", serviceType: "Consulenza nutrizionale", areaServed: "Italia" },
    crumbs: [{ label: "Ovaio policistico" }],
    eyebrow: "Sindrome dell’ovaio policistico (PCOS)",
    h1: "Nutrizionista per l’ovaio policistico, <em>a Siena e online.</em>",
    lead: "Ti aiuto a capire cosa scatena i sintomi e a costruire un’alimentazione su misura, passo dopo passo.",
    ctaMarquee: true,
    ring: { word: "PCOS" },
    sections: [
      { type: "text", twirl: ["l", "blush"], eyebrow: "In breve", title: "Ovaio policistico: <em>cosa sapere.</em>", body: [ph("3–5 righe con parole tue sull’ovaio policistico: cos’è, i sintomi più comuni, per chi è questa pagina")], link: { href: "online/", label: "Il percorso anche online" } },
      { type: "rules", eyebrow: "Il mio metodo", title: "Quattro fasi, <em>al tuo ritmo.</em>", label: "Il mio metodo",
        lead: "Non una dieta lampo: un percorso in quattro fasi, costruito sulla tua situazione e adattato nel tempo.", link: { href: "come-funziona/", label: "Come funziona il percorso" },
        steps: ORMONI_STEPS },
      { type: "stack", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", lead: `Cosa succede, concretamente, quando inizi: dalla prima dieta al supporto di ogni settimana, in studio a Siena o <a href="online/">online</a>.`, cards: RICEVI_PCOS },
      { type: "text", twirl: ["r", "plum"], eyebrow: "Insieme al medico", title: "La diagnosi <em>la fa il medico.</em>", body: [ph("come lavori con il ginecologo o il medico di base, e quando mandi qualcuno da loro")], until: MEDICO },
      { type: "chat", layout: "stack", twirl: ["l", "blush"], eyebrow: "Domande", title: "Prima di scrivermi, <em>le domande di tutti.</em>", items: [...FAQ_PCOS, ...FAQ_BASE.slice(0, 2)] },
      { type: "cross", href: "intestino/", title: "Intestino e <em>digestione?</em>", body: "Gonfiore, stipsi, digestione lenta, reflusso: un percorso per intestino e digestione.", photo: "riccardo-intestino.webp", w: 680, h: 961 },
    ],
  },
  {
    slug: "intestino",
    title: "Nutrizionista per intestino e digestione a Siena e online",
    description: "Gonfiore, colon irritabile, SIBO, gastrite, MICI: un percorso alimentare su misura per intestino e digestione con Riccardo Lucioli, a Siena e online.",
    service: { name: "Percorso nutrizionale per intestino e digestione", serviceType: "Consulenza nutrizionale", areaServed: "Italia" },
    crumbs: [{ label: "Percorso Intestino" }],
    eyebrow: "Nutrizionista a Siena e online",
    lead: "Un percorso nutrizionale per chi convive con gonfiore, digestione difficile o irregolarità intestinale.",
    ctaMarquee: true,
    // (Paolo, 2026-12-08: the hero as in his sketch; tools/build-pages.mjs bigHero.)
    big: { words: ["Intestino e", "digestione."], sub: "Un passo alla volta.", photo: "riccardo-intestino.webp", w: 680, h: 961, alt: "Riccardo Lucioli, nutrizionista, in camice",
      band: "Gonfiore • Stipsi • Digestione lenta • Reflusso • Certificato Monash per l’IBS • Siena e online • " },
    sections: [
      { type: "journey", mirror: true, eyebrow: "Il mio metodo", title: "Quattro passi, <em>al tuo ritmo.</em>",
        lead: "Non una lista di cibi vietati: un percorso in quattro fasi, costruito sui tuoi sintomi e sui tuoi tempi.",
        tapes: ["Un passo alla volta • Intestino e digestione • Al tuo ritmo", "Il mio metodo • Siena e online • Quattro passi"],
        steps: INTESTINO_SHORT },
      // (Paolo's choice, 2026-12-25: the ribbon draws the gut. The conditions
      // follow it down, from the stomach on.)
      { type: "gut", eyebrow: "Per chi è", title: "Il tuo disturbo, <em>la tua pagina.</em>", lead: `Quattro disturbi, quattro pagine: cosa sapere e come lavoriamo, per ognuno. Tutti anche <a href="online/">online, in tutta Italia</a>.`, cards: CONDITIONS },
      { type: "chat", layout: "stack", twirl: ["l", "blush"], eyebrow: "Domande", title: "Prima di scrivermi, <em>le domande di tutti.</em>", items: FAQ_BASE.slice(0, 3) },
      { type: "cross", href: "ormoni-dimagrimento/", title: "Ormoni e <em>dimagrimento?</em>", body: "Un percorso di dimagrimento costruito sulla tua situazione, con un ritmo sostenibile.", photo: "riccardo-ormoni.webp", w: 417, h: 590 },
    ],
  },
  condition("colon-irritabile", "il colon irritabile", "Sindrome dell’intestino irritabile (IBS)", "nutrizionista colon irritabile", "sul colon irritabile", " Per l’IBS ho il certificato Monash."),
  condition("sibo", "la SIBO", "Sovracrescita batterica dell’intestino tenue (SIBO)", "nutrizionista sibo", "sulla SIBO"),
  condition("gastrite", "gastrite e reflusso", "Gastrite e reflusso", "nutrizionista gastrite", "su gastrite e reflusso"),
  condition("mici", "le MICI", "Malattie infiammatorie croniche intestinali (MICI)", "nutrizionista mici", "sulle MICI"),
  {
    slug: "ormoni-dimagrimento",
    title: "Nutrizionista per ormoni e dimagrimento a Siena e online",
    description: "Un percorso di dimagrimento costruito sulla tua situazione, con un ritmo sostenibile: Riccardo Lucioli, nutrizionista a Siena e online.",
    service: { name: "Percorso nutrizionale per ormoni e dimagrimento", serviceType: "Consulenza nutrizionale", areaServed: "Italia" },
    crumbs: [{ label: "Ormoni e dimagrimento" }],
    eyebrow: "Nutrizionista a Siena e online",
    lead: "Un percorso di dimagrimento costruito sulla tua situazione individuale, con un ritmo sostenibile e indicazioni aggiornate.",
    // (Paolo, 2026-12-07: built like Intestino, same world, own story;
    // «Cosa ricevi» as cards stacking one over the other on scroll.)
    ctaMarquee: true,
    // (Paolo, 2026-12-08: the same hero as Intestino, another picture.)
    big: { words: ["Ormoni e", "dimagrimento."], sub: "Con gradualità.", photo: "riccardo-ormoni.webp", w: 417, h: 590, alt: "Riccardo Lucioli, nutrizionista, in camice, indica in alto",
      band: "Ritmo sostenibile • Su misura • Gradualità • Siena e online • Un’app dedicata • " },
    sections: [
      // (Paolo's choice, 2026-12-25: a nervous wave that settles.)
      { type: "wave", eyebrow: "Il mio metodo", title: "Quattro fasi, <em>un ritmo sostenibile.</em>",
        lead: "Non una dieta lampo: un percorso in quattro fasi, costruito sulla tua situazione e adattato nel tempo.",
        steps: ORMONI_STEPS },
      { type: "stack", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", lead: `Cosa succede, concretamente, quando inizi: dalla prima dieta al supporto di ogni settimana, in studio a Siena o <a href="online/">online</a>.`, cards: RICEVI_STACK },
      { type: "text", twirl: ["l", "blush"], eyebrow: "Per chi è", title: "Quando il peso <em>non cambia.</em>", body: [ph("per chi è questo percorso: quali situazioni ormonali segui e quando serve il medico")], link: { href: "ovaio-policistico/", label: "Hai l’ovaio policistico? La sua pagina" }, until: ["Un ciclo che salta, la pelle che cambia, un peso che non si muove. E nessuno che ti spieghi perché."] },
      { type: "chat", layout: "stack", twirl: ["r", "plum"], eyebrow: "Domande", title: "Prima di scrivermi, <em>le domande di tutti.</em>", items: FAQ_BASE.slice(0, 3) },
      { type: "cross", href: "intestino/", title: "Intestino e <em>digestione?</em>", body: "Gonfiore, stipsi, digestione lenta, reflusso: un percorso per intestino e digestione.", photo: "riccardo-intestino.webp", w: 680, h: 961 },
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
        "Il questionario, la prima call gratuita, il piano alimentare su misura e il contatto di ogni settimana sono gli stessi. Il percorso si costruisce sulla tua situazione e sui tuoi tempi, non su una dieta uguale per tutti." ] },
      // (Paolo's choice, 2026-12-25: Italy in one line before the steps.)
      { type: "rules", scene: "italy", eyebrow: "Come funziona online", title: "Lo stesso percorso, <em>a distanza.</em>", lead: "In studio a Siena e online in tutta Italia: cambia solo il luogo.", label: "Online", steps: [
        { title: "Il questionario", body: "Bastano pochi minuti; me lo mandi su WhatsApp." },
        { title: "La prima call, gratuita", body: "Capiamo la tua situazione e decidiamo insieme come procedere, senza impegno." },
        { title: "Il tuo piano", body: "La prima dieta entro 24–48 ore, poi una call per spiegarti tutto." },
        { title: "Il contatto nel tempo", body: "Almeno un contatto a settimana, WhatsApp e un’app dedicata al monitoraggio." } ] },
      { type: "stack", eyebrow: "Cosa ricevi", title: "Anche online, <em>tutto il percorso.</em>", lead: "Cosa succede, concretamente, quando inizi da casa: dalla prima dieta al supporto di ogni settimana.", cards: RICEVI_STACK },
      { type: "cards", eyebrow: "I percorsi online", title: "Cosa seguo, <em>anche a distanza.</em>", lead: "Ogni percorso si può fare in studio a Siena oppure online.", cards: [
        { href: "ovaio-policistico/", title: "Ovaio policistico (PCOS)", body: "Ciclo irregolare, acne, peso, poca energia" },
        { href: "intestino/", title: "Intestino e digestione", body: "Gonfiore, stipsi, digestione lenta, reflusso" },
        { href: "intestino/colon-irritabile/", title: "Colon irritabile (IBS)", body: "Sindrome dell’intestino irritabile" },
        { href: "intestino/sibo/", title: "SIBO", body: "Sovracrescita batterica dell’intestino tenue" },
        { href: "intestino/gastrite/", title: "Gastrite e reflusso", body: "Acidità, bruciore, digestione lenta" },
        { href: "intestino/mici/", title: "MICI", body: "Malattie infiammatorie croniche intestinali" },
        { href: "ormoni-dimagrimento/", title: "Ormoni e dimagrimento", body: "Un percorso con un ritmo sostenibile" } ] },
      { type: "chat", layout: "stack", twirl: ["r", "plum"], eyebrow: "Domande", title: "Le domande <em>sull’online.</em>", items: [
        ["La consulenza online funziona come quella in studio?", "Sì: è lo stesso percorso. Si parte allo stesso modo, dal questionario e da una prima call, e il contatto nel tempo è lo stesso."],
        FAQ_BASE[1], FAQ_BASE[2],
        ["In quanto tempo ricevo il piano?", "La prima dieta arriva entro 24–48 ore, insieme a note e protocollo di integrazione. Poi ci sentiamo in una call per spiegarti tutto."],
        ["Come ci sentiamo durante il percorso?", "Almeno un contatto a settimana con me, una visita o call al mese, WhatsApp 24/6 con risposta entro 24 ore e un’app dedicata al monitoraggio."],
        [ph("una domanda sulle call online: quale app usi, cosa serve al paziente"), ph("la tua risposta")],
        FAQ_BASE[4] ] },
    ],
  },
];
