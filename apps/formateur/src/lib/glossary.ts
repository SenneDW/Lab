/**
 * Plain-language explanations of election and government jargon (user-facing, Dutch).
 * Used by the <Term> hovercard and the /begrippen page.
 */
export interface GlossaryEntry {
  term: string;
  /** One or two sentences, shown in the hovercard. */
  short: string;
  /** Optional extra detail, shown on the /begrippen page. */
  more?: string;
  /** Proper noun: keep the capital inside a sentence. */
  keepCase?: boolean;
}

export const glossary = {
  meerderheid: {
    term: "Meerderheid",
    short:
      "Meer dan de helft van de zetels: de helft plus één. In de Kamer zijn dat 76 van de 150 zetels.",
    more: "Een regering heeft een meerderheid nodig om wetten te stemmen en het vertrouwen van het parlement te krijgen. Een minderheidsregering kan bestaan, maar moet voor elke stemming steun buiten de eigen partijen zoeken.",
  },
  coalitie: {
    term: "Coalitie",
    short:
      "Een samenwerking van partijen die samen een meerderheid hebben en samen regeren. In België haalt geen enkele partij alleen een meerderheid.",
  },
  kleinsteMeerderheid: {
    term: "Kleinste meerderheid",
    short:
      "Een coalitie waarin elke partij nodig is: haal er één partij uit en de meerderheid is weg.",
    more: "Formateur toont onder ‘Mogelijke meerderheden’ alle zulke coalities. Een coalitie met een partij te veel kan ook, maar dan moet je meer posten en programmapunten delen.",
  },
  formateur: {
    term: "Formateur",
    short:
      "De persoon die de koning (federaal) of het parlement aanstelt om een regering te vormen: hij of zij onderhandelt over het regeerakkoord en de verdeling van de ministerposten.",
    more: "Meestal wordt de formateur ook premier of minister-president. Bart De Wever was formateur van de federale regering die in februari 2025 aantrad.",
  },
  informateur: {
    term: "Informateur",
    short:
      "Komt vóór de formateur: polst bij alle partijen welke coalities mogelijk zijn en brengt verslag uit aan de koning.",
  },
  regeerakkoord: {
    term: "Regeerakkoord",
    short:
      "Het programma waarover de coalitiepartijen het eens zijn geworden: wat de regering de komende jaren wil doen.",
  },
  cordonSanitaire: {
    term: "Cordon sanitaire",
    short:
      "De afspraak van de andere partijen om niet met Vlaams Belang samen te werken of te regeren.",
    more: "Het cordon sanitaire bestaat sinds 1989. Het is een politieke afspraak, geen wet. In Formateur kun je het aan- of uitzetten.",
  },
  arizona: {
    keepCase: true,
    term: "Arizona",
    short:
      "De federale coalitie van N-VA, MR, Les Engagés, Vooruit en CD&V: de regering-De Wever, sinds februari 2025. De naam komt van de kleuren van de vlag van de Amerikaanse staat Arizona.",
  },
  vivaldi: {
    keepCase: true,
    term: "Vivaldi",
    short:
      "De vorige federale coalitie (2020–2025) van zeven partijen: socialisten, liberalen, groenen en CD&V. Vier politieke families, zoals De Vier Jaargetijden van Vivaldi.",
  },
  zweedseCoalitie: {
    keepCase: true,
    term: "Zweedse coalitie",
    short:
      "N-VA, MR, CD&V en Open VLD: de regering-Michel (2014–2018). Geel, blauw en een kruis, zoals de Zweedse vlag.",
  },
  kamer: {
    keepCase: true,
    term: "Kamer van volksvertegenwoordigers",
    short:
      "Het federale parlement met 150 zetels. De federale regering heeft er een meerderheid nodig.",
  },
  vlaamsParlement: {
    keepCase: true,
    term: "Vlaams Parlement",
    short:
      "124 zetels: 118 verkozen in Vlaanderen en 6 door Nederlandstalige kiezers in Brussel. Het kiest de Vlaamse regering.",
  },
  waalsParlement: {
    keepCase: true,
    term: "Waals Parlement",
    short: "75 zetels, verkozen in Wallonië. Het kiest de Waalse regering.",
  },
  brusselsParlement: {
    keepCase: true,
    term: "Brussels Parlement",
    short:
      "89 zetels: 72 voor Franstalige en 17 voor Nederlandstalige lijsten. Het kiest de Brusselse regering.",
  },
  taalgroep: {
    term: "Taalgroep",
    short:
      "In het Brussels Parlement zitten de verkozenen in een Franstalige (72) of een Nederlandstalige (17) groep, volgens de lijst waarop ze verkozen werden.",
    more: "Een Brusselse regering heeft een meerderheid nodig in elke taalgroep: minstens 37 van de 72 Franstalige en 9 van de 17 Nederlandstalige zetels. Daarom zoeken beide kanten elk hun eigen partners.",
  },
  kieskring: {
    term: "Kieskring",
    short:
      "Het gebied waarin je stemt en waar de zetels verdeeld worden. Voor de Kamer zijn dat de tien provincies en Brussel.",
    more: "Elke kieskring heeft een vast aantal zetels, volgens het aantal inwoners: Antwerpen 24, Luxemburg 4. Je kunt alleen stemmen op de lijsten van je eigen kieskring.",
  },
  kiesdrempel: {
    term: "Kiesdrempel",
    short:
      "Een partij moet in een kieskring minstens 5% van de geldige stemmen halen om er zetels te krijgen.",
    more: "Daardoor krijgen kleine partijen soms geen zetel, ook al haalden ze samen veel stemmen. Hun stemmen tellen dan niet mee voor de zetelverdeling.",
  },
  dhondt: {
    keepCase: true,
    term: "D'Hondt",
    short:
      "De rekenmethode om de zetels van een kieskring over de partijen te verdelen. Grote partijen krijgen er iets meer zetels door dan hun stemmenaandeel.",
    more: "De stemmen van elke partij worden gedeeld door 1, 2, 3, … en de zetels gaan naar de grootste uitkomsten. Samen met de kiesdrempel verklaart dat waarom zetels en stemmen niet precies gelijk lopen.",
  },
  geldigeStemmen: {
    term: "Geldige stemmen",
    short:
      "Stemmen voor een lijst of kandidaat. Alleen die tellen mee voor de percentages en de zetels.",
  },
  blanco: {
    term: "Blanco en ongeldig",
    short:
      "Een leeg stembiljet (blanco) of een fout ingevuld (ongeldig). Ze worden geteld, maar tellen niet mee voor de zetels.",
  },
  opkomst: {
    term: "Opkomst",
    short:
      "Hoeveel procent van de kiesgerechtigden effectief gestemd heeft, blanco en ongeldig inbegrepen.",
  },
  opkomstplicht: {
    term: "Opkomstplicht",
    short:
      "Voor de federale, Europese en regionale verkiezingen moet je gaan stemmen. Voor de gemeenteraadsverkiezingen van 2024 gold dat in Vlaanderen niet meer.",
  },
  kiesgerechtigde: {
    term: "Kiesgerechtigde",
    short:
      "Iemand die mag stemmen: voor de Kamer Belgen vanaf 18 jaar die ingeschreven zijn in een Belgische gemeente of als Belg in het buitenland.",
  },
  buitenland: {
    keepCase: true,
    term: "Belgen in het buitenland",
    short:
      "Belgen die in het buitenland wonen, kunnen stemmen voor de Kamer. Hun stemmen tellen mee in de kieskring die ze kozen, niet in een gemeente.",
  },
  voorkeurstem: {
    term: "Voorkeurstem",
    short:
      "Een stem op een of meer kandidaten van één lijst, in plaats van alleen op de lijst (lijststem). Voorkeurstemmen bepalen mee wie verkozen wordt.",
  },
  gemeenteraad: {
    term: "Gemeenteraad",
    short:
      "Het parlement van de gemeente, verkozen voor zes jaar. Het aantal zetels hangt af van het aantal inwoners.",
  },
  burgemeester: {
    term: "Burgemeester",
    short:
      "Het hoofd van het gemeentebestuur. Komt meestal uit de grootste partij van de meerderheid.",
    more: "In Vlaanderen wordt sinds 2024 in principe de verkozene met de meeste voorkeurstemmen van de grootste fractie in de meerderheid burgemeester. In Wallonië en Brussel stellen de partijen van de meerderheid de burgemeester voor.",
  },
  schepen: {
    term: "Schepen",
    short:
      "Een lid van het dagelijks bestuur van de gemeente, bevoegd voor een domein zoals mobiliteit of onderwijs. De schepenen komen uit de meerderheid.",
  },
  college: {
    term: "College van burgemeester en schepenen",
    short:
      "Het dagelijks bestuur van de gemeente: de burgemeester en de schepenen. Een soort gemeentelijke regering.",
  },
  bestuursmeerderheid: {
    term: "Bestuursmeerderheid",
    short:
      "De lijsten die samen meer dan de helft van de gemeenteraad hebben en het college vormen. De andere lijsten vormen de oppositie.",
  },
  kartel: {
    term: "Kartel",
    short:
      "Een gezamenlijke lijst van twee of meer partijen, zoals ‘CD&V-Vooruit’. Bij gemeenteraadsverkiezingen komt dat vaak voor.",
  },
  lokaleLijst: {
    term: "Lokale lijst",
    short:
      "Een lijst die alleen in één gemeente opkomt, los van de nationale partijen, vaak rond een burgemeester of een thema.",
  },
  fusie: {
    term: "Gemeentefusie",
    short:
      "Op 1 januari 2025 smolten in Vlaanderen meerdere gemeenten samen. België telt sindsdien 565 gemeenten in plaats van 581.",
    more: "De gemeenteraadsverkiezingen van oktober 2024 gebeurden al in de nieuwe, gefuseerde gemeenten. De verkiezingen van juni 2024 nog in de 581 oude gemeenten.",
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;
