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
      "N-VA, MR, CD&V en Open VLD (nu Anders): de regering-Michel (2014–2018). Geel, blauw en een kruis, zoals de Zweedse vlag.",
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
  oppositie: {
    term: "Oppositie",
    short:
      "De partijen in het parlement die niet in de regering zitten. Ze controleren de regering en stellen er vragen aan.",
  },

  // Political positions, as on the party cards.
  linksRechts: {
    term: "Links en rechts",
    short:
      "De bekendste manier om partijen te ordenen. Links legt de nadruk op gelijkheid en een sterke overheid, rechts op vrijheid, eigen verantwoordelijkheid en een kleinere overheid.",
    more: "De woorden komen uit de Franse Revolutie: wie de koning wilde inperken zat links in de vergaderzaal, wie hem steunde rechts. Op de partijkaarten in Formateur is ‘algemeen’ een ruwe samenvatting van alle thema's samen.",
  },
  economischLinksRechts: {
    term: "Economisch links en rechts",
    short:
      "Hoeveel de overheid in de economie moet doen. Economisch links: meer belastingen, meer herverdeling en openbare diensten. Economisch rechts: lagere belastingen, minder regels, meer vrije markt.",
    more: "Een partij kan economisch en maatschappelijk ergens anders staan. Vlaams Belang is in het algemeen extreemrechts, maar economisch dichter bij het centrum.",
  },
  progressiefConservatief: {
    term: "Progressief en conservatief",
    short:
      "Hoe een partij naar verandering in de samenleving kijkt. Progressief: individuele vrijheid, diversiteit, ruimte voor euthanasie of het homohuwelijk. Conservatief: traditie, gemeenschap, nationale identiteit, orde en gezag.",
    more: "Dat staat los van economie: Anders (het vroegere Open VLD) is economisch rechts maar maatschappelijk progressief.",
  },
  centrum: {
    term: "Centrum",
    short:
      "Partijen tussen links en rechts, die compromissen zoeken tussen beide. In België vaak de partijen die in veel coalities passen.",
  },
  radicaal: {
    term: "Radicaal en extreem",
    short:
      "Partijen aan de uiteinden van links en rechts, die het bestel grondig willen veranderen. ‘Extreem’ gebruikt men meestal voor partijen die ingaan tegen gelijke rechten of de rechtsstaat.",
    more: "Welke partij radicaal of extreem heet, is soms omstreden. Formateur volgt de gangbare indeling in politicologisch onderzoek.",
  },
  populisme: {
    term: "Populisme",
    short:
      "Politiek die ‘het gewone volk’ tegenover ‘de elite’ zet en zegt de echte wil van het volk te vertegenwoordigen. Bestaat links en rechts.",
  },

  // Political families.
  marxisme: {
    term: "Marxisme en socialisme",
    short:
      "Stromingen die de tegenstelling tussen arbeid en kapitaal centraal zetten en streven naar gelijkheid, met een grote rol voor de overheid en de vakbonden.",
  },
  sociaaldemocratie: {
    term: "Sociaaldemocratie",
    short:
      "Gematigd links: de markteconomie behouden, maar met een sterke sociale zekerheid, goede openbare diensten en herverdeling via belastingen.",
  },
  groenePolitiek: {
    term: "Groene politiek",
    short:
      "Politiek rond klimaat, natuur en milieu, meestal samen met sociale gelijkheid en een open samenleving.",
  },
  christendemocratie: {
    term: "Christendemocratie",
    short:
      "Een stroming die vertrekt van christelijke waarden: de familie, het middenveld (zoals ziekenfondsen en vakbonden) en een sociale markteconomie.",
  },
  centrisme: {
    term: "Centrisme",
    short:
      "Bewust in het midden staan en het beste van links en rechts willen combineren. Les Engagés noemt zich zo sinds het afscheid van de christelijke naam cdH.",
  },
  liberalisme: {
    term: "Liberalisme",
    short:
      "Een stroming die vrijheid van het individu centraal zet: vrije markt, lagere belastingen, ondernemerschap en persoonlijke keuzes.",
  },
  sociaalLiberalisme: {
    term: "Sociaal-liberalisme",
    short:
      "Liberalisme met meer aandacht voor sociale bescherming en gelijke kansen.",
  },
  conservatisme: {
    term: "Conservatisme",
    short:
      "Een stroming die traditie, orde en geleidelijke verandering belangrijk vindt, en wantrouwig staat tegenover snelle hervormingen.",
  },
  vlaamsNationalisme: {
    term: "Vlaams-nationalisme",
    short:
      "De overtuiging dat Vlaanderen meer zelf moet beslissen, tot een onafhankelijke staat toe. N-VA wil confederalisme, Vlaams Belang onafhankelijkheid.",
  },
  rechtsPopulisme: {
    term: "Rechts-populisme",
    short:
      "Populisme dat zich richt tegen migratie, de Europese Unie en de gevestigde partijen, en de nadruk legt op nationale identiteit en veiligheid.",
  },
  francofonie: {
    term: "Francofonie",
    short:
      "Opkomen voor de Franstaligen en hun taal en cultuur. DéFI doet dat vooral in Brussel en in de Vlaamse Rand.",
  },
  gemeenschapspartij: {
    term: "Gemeenschapspartij",
    short:
      "Een partij die zich vooral richt tot één groep in de samenleving, zoals Team Fouad Ahidar tot veel Brusselaars met een migratieachtergrond.",
  },

  // Themes and other words on the party cards.
  confederalisme: {
    term: "Confederalisme",
    short:
      "Een staat waarin de deelstaten (Vlaanderen, Wallonië) bijna alles zelf beslissen en alleen afspreken wat ze nog samen doen. Het grote doel van N-VA.",
  },
  nationalePartij: {
    term: "Nationale partij",
    short:
      "Een partij die in heel België opkomt, aan beide kanten van de taalgrens. Sinds de splitsing van de grote partijen in de jaren 1970 is PVDA-PTB daar het bekendste voorbeeld van.",
  },
  miljonairstaks: {
    term: "Miljonairstaks",
    short:
      "Een belasting op grote vermogens, bijvoorbeeld boven een miljoen euro. Een kernvoorstel van PVDA-PTB.",
  },
  laiciteit: {
    term: "Laïciteit",
    short:
      "Een strikte scheiding tussen kerk en staat: de overheid is neutraal en religie hoort bij het privéleven.",
  },
  vlaamseRand: {
    keepCase: true,
    term: "Vlaamse Rand",
    short:
      "De Vlaamse gemeenten rond Brussel. In sommige wonen veel Franstaligen, en in zes ervan zijn er taalfaciliteiten.",
  },

  // Government roles and portfolios.
  eersteMinister: {
    term: "Eerste minister",
    short:
      "De premier: leidt de federale regering, zit de ministerraad voor en vertegenwoordigt België, bijvoorbeeld op Europese toppen.",
  },
  viceEersteminister: {
    term: "Vice-eersteminister",
    short:
      "Meestal levert elke coalitiepartij één vicepremier. Samen met de premier vormen zij het ‘kern’-overleg waar de grote knopen worden doorgehakt.",
    more: "Een vicepremier is ook gewoon minister van een eigen beleidsdomein, maar spreekt daarnaast in naam van zijn of haar partij in de regering.",
  },
  ministerPresident: {
    term: "Minister-president",
    short:
      "De ‘premier’ van een gewest of gemeenschap: leidt de Vlaamse, Waalse of Brusselse regering.",
  },
  viceministerPresident: {
    term: "Viceminister-president",
    short:
      "Het regionale equivalent van een vicepremier: de topminister van een coalitiepartij in een deelstaatregering.",
  },
  staatssecretaris: {
    term: "Staatssecretaris",
    short:
      "Een regeringslid onder een minister, met een kleiner eigen bevoegdheidspakket. Staatssecretarissen zitten niet altijd mee aan tafel in de ministerraad.",
    more: "De federale regering-De Wever heeft geen staatssecretarissen. De Brusselse regering telt er volgens de wet drie, van wie minstens één Nederlandstalige.",
  },
  bevoegdheid: {
    term: "Bevoegdheid",
    short:
      "Een beleidsdomein waarvoor een minister verantwoordelijk is, zoals onderwijs of justitie. Welke overheid waarvoor bevoegd is, legt de grondwet vast.",
    more: "In België zijn bevoegdheden verdeeld tussen het federale niveau en de gemeenschappen en gewesten. Onderwijs en welzijn zijn bijvoorbeeld Vlaams, justitie en defensie federaal.",
  },
  beliris: {
    keepCase: true,
    term: "Beliris",
    short:
      "Een samenwerking tussen de federale overheid en het Brussels Gewest: met federaal geld worden grote werken in Brussel betaald, zoals tunnels, metro en parken.",
  },
  regieDerGebouwen: {
    keepCase: true,
    term: "Regie der Gebouwen",
    short:
      "Beheert de gebouwen van de federale overheid: ministeries, rechtbanken, gevangenissen en ambassades.",
  },
  maatschappelijkeIntegratie: {
    term: "Maatschappelijke integratie",
    short:
      "Beleid voor mensen die uit de boot dreigen te vallen, met onder meer het leefloon via de OCMW's.",
  },
  grootstedenbeleid: {
    term: "Grootstedenbeleid",
    short:
      "Federale steun aan de grote steden voor problemen die daar sterker spelen, zoals armoede en verloedering van wijken.",
  },
  onroerendErfgoed: {
    term: "Onroerend erfgoed",
    short:
      "Monumenten, historische gebouwen, landschappen en archeologie: wat beschermd wordt en hoe het wordt onderhouden.",
  },
  facilitairManagement: {
    term: "Facilitair management",
    short:
      "De ondersteunende diensten van de Vlaamse overheid zelf: gebouwen, schoonmaak, catering en aankopen.",
  },
  handhaving: {
    term: "Handhaving",
    short:
      "Zorgen dat regels ook echt worden nageleefd: controles, boetes en sancties, bijvoorbeeld bij milieu- of bouwovertredingen.",
  },
  omgeving: {
    term: "Omgeving",
    short:
      "In Vlaanderen het samengevoegde domein van ruimtelijke ordening, milieu en natuur: waar mag gebouwd worden en onder welke voorwaarden.",
  },
  binnenland: {
    term: "Binnenland",
    short:
      "In Vlaanderen het toezicht op en de regels voor de lokale besturen: gemeenten, OCMW's en provincies.",
  },
  inburgering: {
    term: "Inburgering",
    short:
      "Het traject voor nieuwkomers in Vlaanderen: Nederlandse les, maatschappelijke oriëntatie en begeleiding naar werk.",
  },
  socialeEconomie: {
    term: "Sociale economie",
    short:
      "Bedrijven en organisaties die werk bieden aan mensen die moeilijk een gewone job vinden, zoals maatwerkbedrijven.",
  },
  lokaleBesturen: {
    term: "Lokale besturen",
    short:
      "De gemeenten, OCMW's en provincies. Het gewest legt hun regels vast, houdt toezicht en geeft hen geld.",
  },
  overheidsbedrijven: {
    term: "Overheidsbedrijven",
    short:
      "Bedrijven waarvan de overheid (mede-)eigenaar is, zoals de NMBS, bpost en Proximus.",
  },

  // Groups in the European Parliament.
  europeseFractie: {
    term: "Europese fractie",
    short:
      "In het Europees Parlement werken partijen uit verschillende landen samen in fracties. Zo zie je welke politieke familie een Belgische partij in Europa kiest.",
  },
  theLeft: {
    keepCase: true,
    term: "The Left",
    short:
      "De radicaal-linkse fractie in het Europees Parlement. PVDA-PTB zit erin.",
  },
  sd: {
    keepCase: true,
    term: "S&D",
    short:
      "Socialisten en Democraten: de sociaaldemocratische fractie in het Europees Parlement, met PS en Vooruit.",
  },
  groenenEva: {
    keepCase: true,
    term: "Groenen/EVA",
    short:
      "De groene fractie in het Europees Parlement, samen met de Europese Vrije Alliantie van regionalisten. Groen en Ecolo zitten erin.",
  },
  renew: {
    keepCase: true,
    term: "Renew Europe",
    short: "De liberale fractie in het Europees Parlement, met MR en Anders.",
  },
  evp: {
    keepCase: true,
    term: "EVP",
    short:
      "De Europese Volkspartij: de grootste fractie in het Europees Parlement, van christendemocraten en centrumrechts. CD&V en Les Engagés zitten erin.",
  },
  ecr: {
    keepCase: true,
    term: "ECR",
    short:
      "Europese Conservatieven en Hervormers: een rechtse, eurokritische fractie in het Europees Parlement, met N-VA.",
  },
  patriotten: {
    keepCase: true,
    term: "Patriotten voor Europa",
    short:
      "Een radicaal-rechtse fractie in het Europees Parlement, opgericht in 2024, met Vlaams Belang en onder meer het Franse Rassemblement National.",
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;
