// The inner pages' content (site plan, steps 4 and 5; 2026-12-02).
// `node tools/build-pages.mjs` turns this file into <slug>/index.html.
// Copy comes from what the site already says; everything only Riccardo can
// say is ph("…"): a highlighted [DA COMPLETARE: …] that tools/check-placeholders.sh
// blocks launch on. Prices and the studio address are not shown, by choice.

export const ph = (what) => `<mark class="ph">[DA COMPLETARE: ${what}]</mark>`;

const INTESTINO_STEPS = [
  { title: "Individuare i trigger", body: "Individuazione dei fattori alimentari coinvolti e modifiche iniziali personalizzate." },
  { title: "Reintrodurre e osservare", body: "Reintroduzioni guidate per osservare la risposta ai diversi alimenti e preparare la fase successiva." },
  { title: "Ampliare e consolidare", body: "Combinazioni alimentari e aumento graduale delle fibre, adattati alla risposta individuale." },
  { title: "Stabilizzare e gestire", body: "Consolidamento del percorso e indicazioni per gestire l’alimentazione nella quotidianità con maggiore autonomia." },
];
const ORMONI_STEPS = [
  { title: "Avviare il percorso", body: "Una prima fase alimentare mirata al dimagrimento, definita sulla situazione individuale." },
  { title: "Stabilizzare e adattare", body: "Una fase di stabilizzazione, con adattamenti del piano in base alla risposta individuale." },
  { title: "Proseguire con gradualità", body: "Il percorso di dimagrimento prosegue con un ritmo più sostenibile e indicazioni aggiornate." },
  { title: "Consolidare nel tempo", body: "Una fase dedicata alla stabilizzazione e alla gestione dell’alimentazione nel tempo." },
];
const RICEVI = [
  { h: "All’inizio", items: ["La prima dieta entro 24–48 ore", "Note e protocollo di integrazione", "Una call per spiegarti tutto, dopo la consegna", "Assistenza continua", "In studio a Siena o online: lo stesso percorso"] },
  { h: "Durante il percorso", items: ["Almeno un contatto a settimana con Riccardo", "Una visita o call al mese", "WhatsApp 24/6, con risposta entro 24 ore", "Un’app dedicata al monitoraggio", "Call e revisioni quando servono", "Il supporto del team: Lisa, con 2 messaggi e 1 call a settimana"] },
];
const FAQ_BASE = [
  ["Posso fare il percorso online?", "Sì. Seguo persone in studio a Siena e online in tutta Italia: si parte allo stesso modo, dal questionario e da una prima call."],
  ["Cosa succede dopo il questionario?", "Mi arriva su WhatsApp quando premi invia: prima non parte nulla. Ti ricontatto e ci sentiamo in una prima call, gratuita, per capire la tua situazione e decidere insieme come procedere."],
  ["La prima call è gratuita?", "Sì, gratuita e senza impegno. Capiamo la tua situazione e poi decidi tu se iniziare."],
  ["Quanto dura un percorso?", "Dipende da te. Il percorso ha quattro fasi, dall’individuare i trigger fino a stabilizzare e gestire da solo: ogni cambiamento ha il suo ritmo."],
  ["Quanto costa?", "Dipende dal percorso che ti serve: te lo dico chiaramente nella prima call, che è gratuita, prima di iniziare."],
];
const PERCORSI = { href: "intestino/", label: "Percorso Intestino" };

function condition(slug, name, full, kw, about) {
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  return {
    slug: `intestino/${slug}`,
    title: `Nutrizionista per ${name} a Siena e online · Riccardo Lucioli`,
    description: `Riccardo Lucioli, nutrizionista a Siena e online: un percorso alimentare su misura per ${full.toLowerCase()}, passo dopo passo.`,
    keyword: kw,
    crumbs: [PERCORSI, { label: name }],
    eyebrow: full,
    h1: `Nutrizionista per ${name}, <em>a Siena e online.</em>`,
    lead: "Ti aiuto a capire cosa scatena i sintomi e a costruire un’alimentazione su misura, passo dopo passo.",
    sticker: "Siena e online",
    sections: [
      { type: "text", eyebrow: "In breve", title: `${Name}: <em>cosa sapere.</em>`, body: [ph(`3–5 righe con parole tue su ${full.toLowerCase()}: cos’è, i sintomi più comuni, per chi è questa pagina`)] },
      { type: "steps", eyebrow: "Il percorso", title: "Quattro passi per <em>fare chiarezza.</em>", lead: "Un percorso guidato, costruito sulla tua situazione e adattato nel tempo.", steps: INTESTINO_STEPS },
      { type: "text", eyebrow: "Insieme al medico", title: "La diagnosi <em>la fa il medico.</em>", body: [ph("come lavori con il medico o il gastroenterologo, e quando mandi qualcuno da loro")] },
      { type: "chat", eyebrow: "Domande", title: `Le domande ${about}.`, items: [[ph(`una domanda frequente su ${full.toLowerCase()}`), ph("la tua risposta")], [ph("una seconda domanda"), ph("la tua risposta")]] },
    ],
  };
}

export const pages = [
  {
    slug: "chi-sono",
    title: "Chi sono · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Riccardo Lucioli, nutrizionista a Siena e online, laureato in Dietistica all’Università di Siena. Per anni ha avuto problemi gastrointestinali: sa cosa significa non sentirsi ascoltati.",
    crumbs: [{ label: "Chi sono" }],
    eyebrow: "Chi sono",
    h1: "Sono Riccardo, <em>e ci sono passato anch’io.</em>",
    lead: "Nutrizionista a Siena e online. Per anni ho avuto problemi gastrointestinali: so cosa significa raccontare i propri sintomi e sentirsi dire che non è niente.",
    photo: { src: "assets/img/hero-portrait-01.webp", w: 456, h: 640, alt: "Riccardo Lucioli, nutrizionista" },
    sections: [
      { type: "text", eyebrow: "La mia storia", title: "Da paziente <em>a nutrizionista.</em>", body: [ph("la tua storia in 4–6 righe: quando sono iniziati i disturbi, cosa non ha funzionato, perché hai scelto questo lavoro")], quote: { text: "So cosa significa non sentirsi ascoltati.", by: "Riccardo Lucioli" } },
      { type: "list", eyebrow: "Formazione", title: "Cosa ho studiato, <em>dove ricevo.</em>", columns: [
        { h: "Formazione", items: ["Laurea in Dietistica, Università di Siena", "Certificato Monash per l’IBS", ph("iscrizione all’albo e numero, se previsto")] },
        { h: "Dove ricevo", items: ["In studio a Siena", "Online in tutta Italia"] } ] },
      { type: "steps", eyebrow: "Come lavoro", title: "Dal sintomo <em>a un nuovo equilibrio.</em>", lead: "Capiamo insieme cosa scatena il problema e costruiamo un percorso nutrizionale sostenibile, nel tempo.", steps: [
        { title: "Analisi personalizzata", body: "Ascolto la tua storia e analizzo le tue abitudini." },
        { title: "Piano su misura", body: "Un percorso nutrizionale adatto ai tuoi obiettivi e al tuo stile di vita." },
        { title: "Più serenità", body: "Sollievo, meno disagio per gonfiore e peso, una quotidianità più tranquilla." } ] },
    ],
  },
  {
    slug: "come-funziona",
    title: "Come funziona il percorso · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Dal questionario alla prima call, fino al piano su misura: come funziona il percorso con Riccardo Lucioli, nutrizionista a Siena e online.",
    crumbs: [{ label: "Come funziona" }],
    eyebrow: "Come funziona",
    h1: "Come funziona, <em>dal primo messaggio in poi.</em>",
    lead: "Un percorso guidato, costruito sulla tua situazione e adattato nel tempo. Ecco cosa succede, un passo alla volta.",
    sticker: "Bastano pochi minuti",
    sections: [
      { type: "steps", eyebrow: "Il primo passo", title: "Dal questionario <em>alla prima call.</em>", steps: [
        { title: "Compili il questionario", body: "Bastano pochi minuti: il disturbo principale, da quanto tempo, quanto incide sulla tua giornata." },
        { title: "Me lo mandi su WhatsApp", body: "Le risposte partono solo quando premi invia su WhatsApp. Le leggo di persona." },
        { title: "Una call gratuita", body: "Senza impegno: capiamo la tua situazione e poi decidi tu se iniziare." },
        { title: "Inizia il percorso", body: "La prima dieta entro 24–48 ore, poi una call per spiegarti tutto." } ] },
      { type: "list", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", columns: RICEVI },
      { type: "text", eyebrow: "Costi", title: "E i costi? <em>Te li dico prima di iniziare.</em>", body: ["Il costo dipende dal percorso che ti serve. Nella prima call, che è gratuita e senza impegno, ti spiego tutto chiaramente, prima di iniziare."] },
      { type: "text", eyebrow: "In studio o online", title: "A Siena o da casa: <em>lo stesso percorso.</em>", body: ["Seguo persone in studio a Siena e online in tutta Italia: si parte allo stesso modo, dal questionario e da una prima call."], link: { href: "online/", label: "Come funziona online" } },
    ],
  },
  {
    slug: "contatti",
    title: "Contatti · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Scrivi a Riccardo Lucioli, nutrizionista a Siena e online: il questionario, WhatsApp e Instagram.",
    crumbs: [{ label: "Contatti" }],
    eyebrow: "Contatti",
    h1: "Scrivimi, <em>ti rispondo io.</em>",
    lead: "Il modo più semplice è il questionario: bastano pochi minuti e mi arriva su WhatsApp. Se preferisci, scrivimi direttamente.",
    sections: [
      { type: "list", eyebrow: "Dove trovarmi", title: "Tre modi <em>per scrivermi.</em>", columns: [
        { h: "Scrivimi", items: ['<a href="https://wa.me/393513123512" target="_blank" rel="noopener">WhatsApp +39 351 312 3512</a>', '<a href="https://www.instagram.com/dottor_glutine/" target="_blank" rel="noopener">Instagram @dottor_glutine</a>', ph("indirizzo email")] },
        { h: "Dove ricevo", items: ["In studio a Siena: l’indirizzo te lo do quando fissiamo l’appuntamento.", "Online in tutta Italia", ph("conferma la frase sull’indirizzo; giorni e orari, se vuoi indicarli")] } ] },
    ],
  },
  {
    slug: "intestino",
    title: "Nutrizionista per intestino e digestione a Siena e online · Riccardo Lucioli",
    description: "Gonfiore, colon irritabile, SIBO, gastrite, MICI: Riccardo Lucioli, nutrizionista a Siena e online, costruisce con te un percorso alimentare su misura per intestino e digestione.",
    crumbs: [{ label: "Percorso Intestino" }],
    eyebrow: "Percorso Intestino",
    h1: "Intestino e digestione, <em>un passo alla volta.</em>",
    lead: "Gonfiore, digestione difficile, stipsi o diarrea: quando i sintomi si ripetono, i consigli generici spesso non bastano. Capiamo insieme cosa li scatena.",
    sticker: "Siena e online",
    sections: [
      { type: "cards", eyebrow: "Per chi è", title: "Il tuo disturbo, <em>la tua pagina.</em>", cards: [
        { href: "intestino/colon-irritabile/", title: "Colon irritabile (IBS)", body: "Sindrome dell’intestino irritabile" },
        { href: "intestino/sibo/", title: "SIBO", body: "Sovracrescita batterica dell’intestino tenue" },
        { href: "intestino/gastrite/", title: "Gastrite e reflusso", body: "Acidità, bruciore, digestione lenta" },
        { href: "intestino/mici/", title: "MICI", body: "Malattie infiammatorie croniche intestinali" } ] },
      { type: "steps", eyebrow: "Il percorso", title: "Quattro passi per <em>fare chiarezza.</em>", lead: "Un percorso guidato, costruito sulla tua situazione e adattato nel tempo.", steps: INTESTINO_STEPS, programme: "intestino" },
      { type: "text", eyebrow: "Una storia", title: "Ogni storia parte <em>da un punto diverso.</em>", body: [ph("la storia di un paziente con un disturbo intestinale, con il suo consenso scritto")], quote: { text: "So cosa significa non sentirsi ascoltati.", by: "Riccardo Lucioli" } },
      { type: "chat", eyebrow: "Domande", title: "Prima di scrivermi, <em>le domande di tutti.</em>", items: FAQ_BASE.slice(0, 3) },
    ],
  },
  condition("colon-irritabile", "il colon irritabile", "Sindrome dell’intestino irritabile (IBS)", "nutrizionista colon irritabile", "sul colon irritabile"),
  condition("sibo", "la SIBO", "Sovracrescita batterica dell’intestino tenue (SIBO)", "nutrizionista sibo", "sulla SIBO"),
  condition("gastrite", "gastrite e reflusso", "Gastrite e reflusso", "nutrizionista gastrite", "su gastrite e reflusso"),
  condition("mici", "le MICI", "Malattie infiammatorie croniche intestinali (MICI)", "nutrizionista mici", "sulle MICI"),
  {
    slug: "ormoni-dimagrimento",
    title: "Ormoni e dimagrimento · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Un percorso di dimagrimento costruito sulla tua situazione, con un ritmo sostenibile: Riccardo Lucioli, nutrizionista a Siena e online.",
    crumbs: [{ label: "Ormoni e dimagrimento" }],
    eyebrow: "Ormoni e dimagrimento",
    h1: "Ormoni e dimagrimento, <em>con gradualità.</em>",
    lead: "Un percorso di dimagrimento costruito sulla tua situazione individuale, con un ritmo sostenibile e indicazioni aggiornate.",
    sections: [
      { type: "text", eyebrow: "Per chi è", title: "Quando il peso <em>non cambia.</em>", body: [ph("per chi è questo percorso: quali situazioni ormonali segui e quando serve il medico")] },
      { type: "steps", eyebrow: "Il percorso", title: "Quattro fasi, <em>un ritmo sostenibile.</em>", lead: "Un percorso guidato, costruito sulla tua situazione e adattato nel tempo.", steps: ORMONI_STEPS, programme: "ormoni" },
      { type: "list", eyebrow: "In pratica", title: "Cosa ricevi, <em>in pratica.</em>", columns: RICEVI },
    ],
  },
  {
    slug: "online",
    title: "Nutrizionista online in tutta Italia · Riccardo Lucioli",
    description: "Il percorso con Riccardo Lucioli, nutrizionista, anche online in tutta Italia: lo stesso percorso dello studio di Siena, dal questionario alla prima call.",
    crumbs: [{ label: "Online in tutta Italia" }],
    eyebrow: "Online in tutta Italia",
    h1: "Nutrizionista online, <em>in tutta Italia.</em>",
    lead: "In studio a Siena o online: lo stesso percorso. Si parte dal questionario e da una prima call, ovunque tu sia.",
    sticker: "Da casa tua",
    sections: [
      { type: "steps", eyebrow: "Come funziona online", title: "Lo stesso percorso, <em>a distanza.</em>", steps: [
        { title: "Il questionario", body: "Bastano pochi minuti; me lo mandi su WhatsApp." },
        { title: "La prima call, gratuita", body: "Capiamo la tua situazione e decidiamo insieme come procedere, senza impegno." },
        { title: "Il tuo piano", body: "La prima dieta entro 24–48 ore, poi una call per spiegarti tutto." },
        { title: "Il contatto nel tempo", body: "Almeno un contatto a settimana, WhatsApp e un’app dedicata al monitoraggio." } ] },
      { type: "text", eyebrow: "Gli strumenti", title: "Cosa ti serve: <em>poco.</em>", body: [ph("con quale app fai le videochiamate e cosa serve al paziente")] },
    ],
  },
  {
    slug: "storie",
    title: "Storie reali · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Persone reali, percorsi diversi: le storie dei pazienti di Riccardo Lucioli, nutrizionista a Siena e online.",
    crumbs: [{ label: "Storie reali" }],
    eyebrow: "Storie reali",
    h1: "Persone reali. <em>Percorsi diversi.</em>",
    lead: "Una cosa in comune: trovare ciò che funziona davvero per sé.",
    sections: [
      { type: "stories", eyebrow: "Prima e dopo", title: "Ogni cambiamento <em>ha il suo ritmo.</em>", note: ph("conferma il consenso scritto di ogni paziente e la verifica con il tuo ordine professionale sulle immagini prima/dopo"), stories: [1, 2, 3, 4] },
    ],
  },
  {
    slug: "domande-frequenti",
    title: "Domande frequenti · Riccardo Lucioli, nutrizionista a Siena e online",
    description: "Online o in studio, cosa succede dopo il questionario, quanto dura un percorso: le domande frequenti a Riccardo Lucioli, nutrizionista a Siena e online.",
    crumbs: [{ label: "Domande frequenti" }],
    eyebrow: "Domande frequenti",
    h1: "Domande frequenti, <em>risposte chiare.</em>",
    lead: "Se la tua non c’è, scrivimela nel questionario: rispondo a tutte.",
    sections: [
      { type: "chat", eyebrow: "Prima di iniziare", title: "Le domande <em>di tutti.</em>", items: FAQ_BASE.concat([
        ["Nutrizionista o dietista: che differenza c’è?", ph("la tua risposta")],
        ["Devo portare esami alla prima visita?", ph("la tua risposta")],
        ["Lavori insieme al mio medico?", ph("la tua risposta")] ]) },
    ],
  },
  {
    slug: "guide",
    title: "Guide per intestino e digestione · Riccardo Lucioli, nutrizionista",
    description: "Guide chiare su intestino irritabile, dieta low FODMAP e gonfiore, scritte da Riccardo Lucioli, nutrizionista a Siena e online.",
    crumbs: [{ label: "Guide" }],
    eyebrow: "Guide",
    h1: "Guide chiare, <em>scritte da me.</em>",
    lead: "Risposte alle domande che mi fate più spesso. Ogni caso è diverso: una guida aiuta a capire, il percorso a cambiare.",
    sections: [
      { type: "cards", eyebrow: "In arrivo", title: "Le prime <em>tre guide.</em>", cards: [
        { title: "Intestino irritabile: cosa mangiare", body: "In arrivo" },
        { title: "Dieta low FODMAP: cos’è e quando serve", body: "In arrivo" },
        { title: "Gonfiore dopo i pasti: da dove partire", body: "In arrivo" } ] },
      { type: "text", eyebrow: "Le tue domande", title: "Cosa vuoi sapere?", body: [ph("le tre domande che ti fanno più spesso: diventano le prime guide")] },
    ],
  },
];
