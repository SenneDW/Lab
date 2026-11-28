/**
 * Plain-language explanations of payslip jargon (user-facing, Dutch).
 * Used by the <Term> hovercard and the /begrippen page.
 */
export interface GlossaryEntry {
  term: string;
  /** One or two sentences, shown in the hovercard. */
  short: string;
  /** Optional extra detail, shown on the /begrippen page. */
  more?: string;
}

export const glossary = {
  bruto: {
    term: "Brutoloon",
    short:
      "Je loon zoals het in je contract staat, vóór sociale bijdragen en belastingen.",
  },
  netto: {
    term: "Nettoloon",
    short:
      "Wat er elke maand echt op je rekening komt: je brutoloon min RSZ, bedrijfsvoorheffing en de bijzondere bijdrage.",
  },
  rsz: {
    term: "RSZ",
    short:
      "Je persoonlijke bijdrage aan de sociale zekerheid: 13,07 % van je brutoloon. Daarmee betaal je mee aan pensioenen, ziekte- en werkloosheidsuitkeringen en kinderbijslag.",
    more: "Voor arbeiders wordt de RSZ berekend op 108 % van het brutoloon. Dat compenseert dat hun vakantiegeld apart via het vakantiefonds betaald wordt. Je werkgever betaalt bovenop je brutoloon nog een eigen, grotere bijdrage.",
  },
  werkbonus: {
    term: "Werkbonus",
    short:
      "Een korting op je RSZ voor lage lonen. Hoe lager je loon, hoe groter de korting. Boven een bepaald loon valt ze helemaal weg.",
    more: "De werkbonus bestaat uit twee delen (A en B) die elk afbouwen naarmate je loon stijgt. Omdat die korting verdwijnt als je meer verdient, hou je in die loonzone weinig over van een opslag. Bovenop de korting op je RSZ krijg je ook een belastingvermindering: de fiscale werkbonus.",
  },
  fiscaleWerkbonus: {
    term: "Fiscale werkbonus",
    short:
      "Een belastingvermindering voor wie een werkbonus krijgt: een percentage van die werkbonus gaat ook nog van je bedrijfsvoorheffing af.",
  },
  bedrijfsvoorheffing: {
    term: "Bedrijfsvoorheffing",
    short:
      "Het voorschot op je personenbelasting dat je werkgever elke maand inhoudt en aan de fiscus doorstort.",
    more: "Het is een voorschot, geen eindafrekening. Je echte belasting wordt een jaar later berekend via je belastingaangifte. Daar komen ook de gemeentebelasting en aftrekken zoals kinderopvang of pensioensparen bij. Daardoor kan je geld terugkrijgen of moeten bijbetalen.",
  },
  bbsz: {
    term: "Bijzondere bijdrage",
    short:
      "De bijzondere bijdrage voor de sociale zekerheid: een kleine extra inhouding per maand, die afhangt van je loon en je gezinsinkomen.",
  },
  belastbaar: {
    term: "Belastbaar loon",
    short:
      "Je brutoloon min de RSZ. Op dit bedrag wordt je bedrijfsvoorheffing berekend.",
  },
  belastingvrijeSom: {
    term: "Belastingvrije som",
    short:
      "Het deel van je inkomen waarop je geen belasting betaalt. Iedereen heeft er een; voor kinderen ten laste komt er een stuk bij.",
  },
  beroepskosten: {
    term: "Forfaitaire beroepskosten",
    short:
      "Een vast bedrag dat de fiscus aftrekt voor de kosten die je maakt om te werken, zoals verplaatsingen. Je hoeft er niets voor te bewijzen.",
  },
  huwelijksquotient: {
    term: "Huwelijksquotiënt",
    short:
      "Een belastingvoordeel voor koppels waarvan één partner (bijna) geen inkomen heeft: een deel van het loon wordt fiscaal aan die partner toegewezen en lager belast.",
  },
  marginaal: {
    term: "Marginaal tarief",
    short:
      "Hoeveel je inlevert op de laatste euro die je verdient. Bij een marginaal tarief van 53 % hou je van € 100 opslag € 47 over.",
    more: "Dat is iets anders dan je gemiddelde tarief: het deel van je hele loon dat naar RSZ en belastingen gaat. Het marginale tarief is altijd hoger, en het is het getal dat telt bij een opslag.",
  },
  loonval: {
    term: "Loonval",
    short:
      "Een loonzone waarin je bijna niets overhoudt van een opslag, omdat tegelijk de werkbonus afbouwt en de belasting stijgt.",
  },
  maaltijdcheques: {
    term: "Maaltijdcheques",
    short:
      "Elektronische cheques om eten te kopen. Je werkgever betaalt het grootste deel, jij een klein stuk. Ze zijn vrij van RSZ en belastingen als de wettelijke voorwaarden kloppen.",
  },
  ecocheques: {
    term: "Ecocheques",
    short:
      "Cheques voor milieuvriendelijke producten, zoals een fiets of zuinige toestellen. Tot een vast bedrag per jaar vrij van RSZ en belastingen.",
  },
  bedrijfswagen: {
    term: "Voordeel van alle aard",
    short:
      "De waarde van iets wat je van je werkgever krijgt in plaats van geld, zoals een bedrijfswagen. Je betaalt er belasting op alsof het loon was, maar je krijgt het niet uitbetaald.",
    more: "Op je loonstrook staat het daarom twee keer: één keer erbij (voor de bedrijfsvoorheffing) en één keer eraf (je krijgt de wagen, geen geld). Wat je netto merkt, is de extra belasting. Het bedrag hangt af van de cataloguswaarde, de leeftijd en de CO₂-uitstoot van de wagen.",
  },
  onkostenvergoeding: {
    term: "Onkostenvergoeding",
    short:
      "Geld van je werkgever voor kosten die je maakt voor je werk, zoals thuiswerk, internet of parking. Binnen de grenzen van de fiscus is het vrij van RSZ en belastingen.",
    more: "Het is een terugbetaling van kosten, geen loon. Daarom telt het niet mee voor je pensioen, vakantiegeld of eindejaarspremie.",
  },
  vakantiegeld: {
    term: "Dubbel vakantiegeld",
    short:
      "Een extra bedrag dat bedienden één keer per jaar krijgen, meestal in mei of juni: ongeveer 92 % van een maandloon. Het wordt anders belast dan je gewone loon.",
  },
  eindejaarspremie: {
    term: "Eindejaarspremie",
    short:
      "Je dertiende maand, meestal uitbetaald in december. Ze wordt belast met een apart, vast percentage.",
  },
  loonkost: {
    term: "Loonkost",
    short:
      "Wat je kost voor je werkgever: je brutoloon plus de werkgeversbijdragen aan de sociale zekerheid (ongeveer een kwart extra).",
  },
  bediende: {
    term: "Bediende",
    short:
      "Een werknemer met een bediendencontract, meestal kantoorwerk. Krijgt het vakantiegeld van de werkgever zelf.",
  },
  arbeider: {
    term: "Arbeider",
    short:
      "Een werknemer met een arbeiderscontract, meestal handenarbeid. Betaalt RSZ op 108 % van het brutoloon en krijgt het vakantiegeld via een vakantiefonds.",
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;
