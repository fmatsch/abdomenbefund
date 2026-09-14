// Formular-Definition: Organe, Messwerte, Auswahlmöglichkeiten und Standard-Textbausteine.
// Wird im Renderer (als Global `AbdSchema`) und in Node (require) verwendet.
//
// Jede Auswahl ist [Bezeichnung, Befundtext, Diagnose]:
// - Befundtext: Satz im organweisen Befund (leer = entfällt)
// - Diagnose: Kurzform für Zusammenfassung und Diagnosen (leer = unauffällig, erscheint dort nicht)
// Platzhalter: {m} Messwerte des Feldes | {m:ID} ein bestimmter Messwert | {seite} rechts/links/beidseits |
//   {Einzahl|Mehrzahl} je nachdem, ob eine Seite oder beide betroffen sind | {feld:ID} Einschub eines anderen Feldes
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.AbdSchema = m;
})(typeof self !== 'undefined' ? self : this, function () {
  // Seitenangaben: 'r' rechts, 'l' links, 'b' beidseits
  const SIDE_LABEL = { r: 'rechts', l: 'links', b: 'beidseits' };

  // Zusatzmodule, die pro Befund ein- und ausgeblendet werden können
  const MODULES = [
    { id: 'becken', label: 'Harnblase & kleines Becken' },
    { id: 'darm', label: 'Darm' },
  ];

  // Messwerte. section: Organkarte | pair: Links/Rechts-Messung (IDs pair+'R' / pair+'L') | derived: berechnet
  // abbr: Kürzel im Befundtext ('' = nur Zahl) | text: Bezeichnung in Messwertliste und Verlaufsvergleich
  const MEASURES = [
    { id: 'leberMcl', section: 'leber', label: 'MCL', abbr: 'MCL', text: 'Leber (MCL)', unit: 'cm', dec: 1 },
    { id: 'pfortader', section: 'leber', label: 'V. portae', abbr: 'V. portae', text: 'V. portae', unit: 'mm', dec: 0 },
    { id: 'leberRfMax', section: 'leber', label: 'größte Läsion', abbr: 'bis', text: 'Größte Leberläsion', unit: 'mm', dec: 0 },
    { id: 'gbWand', section: 'gallenblase', label: 'Wand', abbr: 'Wand', text: 'Gallenblasenwand', unit: 'mm', dec: 1 },
    { id: 'gbSteinMax', section: 'gallenblase', label: 'größtes Konkrement', abbr: 'bis', text: 'Größtes Gallenblasenkonkrement', unit: 'mm', dec: 0 },
    { id: 'dhc', section: 'gallenwege', label: 'DHC', abbr: 'DHC', text: 'DHC', unit: 'mm', dec: 1 },
    { id: 'wirsung', section: 'pankreas', label: 'D. Wirsungianus', abbr: 'D. Wirsungianus', text: 'D. Wirsungianus', unit: 'mm', dec: 1 },
    { id: 'milzLaenge', section: 'milz', label: 'Länge', abbr: 'Länge', text: 'Milz (Länge)', unit: 'cm', dec: 1 },
    { id: 'milzDicke', section: 'milz', label: 'Dicke', abbr: 'Dicke', text: 'Milz (Dicke)', unit: 'cm', dec: 1 },
    { id: 'nierenLaengeL', pair: 'nierenLaenge', side: 'l', section: 'nieren', label: 'Länge', abbr: 'Länge', text: 'Niere links (Länge)', unit: 'cm', dec: 1 },
    { id: 'nierenLaengeR', pair: 'nierenLaenge', side: 'r', section: 'nieren', label: 'Länge', abbr: 'Länge', text: 'Niere rechts (Länge)', unit: 'cm', dec: 1 },
    { id: 'parenchymL', pair: 'parenchym', side: 'l', section: 'nieren', label: 'Parenchym', abbr: 'Parenchym', text: 'Parenchym links', unit: 'mm', dec: 0 },
    { id: 'parenchymR', pair: 'parenchym', side: 'r', section: 'nieren', label: 'Parenchym', abbr: 'Parenchym', text: 'Parenchym rechts', unit: 'mm', dec: 0 },
    { id: 'aortaDm', section: 'aorta', label: 'Aorta', abbr: 'Durchmesser', text: 'Aorta (Durchmesser)', unit: 'mm', dec: 0 },
    { id: 'vciDm', section: 'aorta', label: 'VCI', abbr: 'VCI', text: 'V. cava inferior', unit: 'mm', dec: 0 },
    { id: 'blaseL', section: 'harnblase', label: 'Länge', abbr: 'Länge', text: 'Harnblase (Länge)', unit: 'cm', dec: 1 },
    { id: 'blaseB', section: 'harnblase', label: 'Breite', abbr: 'Breite', text: 'Harnblase (Breite)', unit: 'cm', dec: 1 },
    { id: 'blaseH', section: 'harnblase', label: 'Tiefe', abbr: 'Tiefe', text: 'Harnblase (Tiefe)', unit: 'cm', dec: 1 },
    { id: 'blasenVol', section: 'harnblase', label: 'Volumen', abbr: 'Volumen', text: 'Harnblasenvolumen', unit: 'ml', dec: 0, derived: true },
    { id: 'restharn', section: 'harnblase', label: 'Restharn', abbr: 'ca.', text: 'Restharn', unit: 'ml', dec: 0, derived: true },
    { id: 'prostL', section: 'prostata', label: 'Länge', abbr: 'Länge', text: 'Prostata (Länge)', unit: 'cm', dec: 1 },
    { id: 'prostB', section: 'prostata', label: 'Breite', abbr: 'Breite', text: 'Prostata (Breite)', unit: 'cm', dec: 1 },
    { id: 'prostH', section: 'prostata', label: 'Tiefe', abbr: 'Tiefe', text: 'Prostata (Tiefe)', unit: 'cm', dec: 1 },
    { id: 'prostVol', section: 'prostata', label: 'Volumen', abbr: 'Volumen', text: 'Prostatavolumen', unit: 'ml', dec: 0, derived: true },
  ];

  // Felder. type: 'radio' | 'multi' | 'sides' (Links/Beidseits/Rechts je Auswahl) | 'text'
  // single (sides): pro Seite nur eine Auswahl | exclusive: Auswahl hebt alle anderen auf (bzw. wird von ihnen aufgehoben)
  // normal: Auswahl für „Alles normal“ | auto: Normwert-Eintrag (defaults.js NORMS) | measures: Messwerte für {m}
  // showIf: { field, in: [...] } bzw. { field, notIn: [...] } | summary: false = nie in Zusammenfassung/Diagnosen
  // fragment: nur als Einschub {feld:ID} in anderen Bausteinen | wrap/satz: Hülle bzw. Satz für Mehrfachauswahl ({liste})
  // placement: 'end' = als eigener Absatz am Ende des Befunds
  // Abschnitte: heading = Überschrift im Befundtext (sonst title) | sicht = Organname für „eingeschränkt beurteilbar“ / „nicht einsehbar“ | sex: nur bei diesem Geschlecht
  const SECTIONS = [
    {
      id: 'allgemein', title: 'Untersuchung', fields: [
        { id: 'darmgas', label: 'Darmgasüberlagerung', type: 'radio', normal: 'keine', summary: false, opts: [
          ['keine', 'Keine wesentliche Darmgasüberlagerung.', ''],
          ['leichtgradig', 'Leichtgradige Darmgasüberlagerung.', ''],
          ['mäßiggradig', 'Mäßiggradige Darmgasüberlagerung.', ''],
          ['höhergradig', 'Höhergradige Darmgasüberlagerung mit eingeschränkter Beurteilbarkeit.', ''],
        ] },
        { id: 'bedingungen', label: 'Einschränkungen', type: 'multi', summary: false, satz: 'Eingeschränkte Untersuchungsbedingungen bei {liste}.', opts: [
          ['Adipositas', 'Adipositas', ''],
          ['nicht nüchtern', 'fehlender Nüchternheit', ''],
          ['eingeschränkte Mitarbeit', 'eingeschränkter Mitarbeit', ''],
        ] },
      ],
    },
    {
      id: 'leber', title: 'Leber', sicht: 'Leber', fields: [
        { id: 'leberGroesse', label: 'Größe', type: 'radio', normal: 'normal', auto: 'leberGroesse', measures: ['leberMcl'], opts: [
          ['normal', 'Normal große Leber{m}.', ''],
          ['vergrößert', 'Vergrößerte Leber{m}.', 'Hepatomegalie'],
          ['verkleinert', 'Verkleinerte Leber{m}.', 'Verkleinerte Leber'],
        ] },
        { id: 'leberForm', label: 'Form & Kontur', type: 'multi', normal: 'glatt', exclusive: ['glatt'], opts: [
          ['glatt', 'Glatte Organkontur.', ''],
          ['verplumpt', 'Verplumpte Organform.', 'Verplumpte Leber'],
          ['abgerundeter Rand', 'Abgerundeter Leberunterrand.', ''],
          ['höckerige Oberfläche', 'Höckerige Leberoberfläche.', 'Höckerige Leberoberfläche'],
        ] },
        { id: 'leberParenchym', label: 'Parenchym', type: 'radio', normal: 'normal', opts: [
          ['normal', 'Homogenes Leberparenchym mit normaler Echogenität.', ''],
          ['Steatose I', 'Leicht vermehrte Echogenität des Leberparenchyms im Sinne einer Steatosis hepatis Grad I.', 'Steatosis hepatis Grad I'],
          ['Steatose II', 'Deutlich vermehrte Echogenität mit abgeschwächter Darstellung der Lebervenen im Sinne einer Steatosis hepatis Grad II.', 'Steatosis hepatis Grad II'],
          ['Steatose III', 'Stark vermehrte Echogenität mit dorsaler Schallabschwächung im Sinne einer Steatosis hepatis Grad III.', 'Steatosis hepatis Grad III'],
          ['Steatofibrose', 'Vermehrt echogenes, vergröbertes Leberparenchym im Sinne einer Steatofibrose.', 'V.a. Steatofibrose der Leber'],
          ['Zirrhose', 'Inhomogenes, knotig umgebautes Leberparenchym, vereinbar mit einer Leberzirrhose.', 'V.a. Leberzirrhose'],
        ] },
        { id: 'leberGefaesse', label: 'Gefäße', type: 'multi', normal: 'regelrecht', exclusive: ['regelrecht'], measures: ['pfortader'], opts: [
          ['regelrecht', 'Regelrechte Darstellung der Lebergefäße{m}.', ''],
          ['Lebervenen schmal', 'Schmale Lebervenen.', ''],
          ['Lebervenen gestaut', 'Erweiterte Lebervenen im Sinne einer Stauung.', 'Lebervenenstauung'],
          ['V. portae erweitert', 'Erweiterte V. portae{m}.', 'Erweiterte V. portae'],
          ['hepatofugaler Fluss', 'Hepatofugaler Fluss in der V. portae.', 'Hepatofugaler Pfortaderfluss'],
          ['V.a. Pfortaderthrombose', 'Echogenes Material in der V. portae, verdächtig auf Pfortaderthrombose.', 'V.a. Pfortaderthrombose'],
          ['V.a. Lebervenenthrombose', 'Fehlender Fluss in den Lebervenen, verdächtig auf Lebervenenthrombose.', 'V.a. Lebervenenthrombose'],
        ] },
        { id: 'leberRf', label: 'Fokale Läsionen', type: 'multi', normal: 'keine', exclusive: ['keine'], measures: ['leberRfMax'], opts: [
          ['keine', 'Keine fokalen Leberläsionen.', ''],
          ['Zyste', 'Leberzyste{m}.', 'Leberzyste'],
          ['Zysten', 'Leberzysten{m}.', 'Leberzysten'],
          ['Hämangiom', 'Echoreiche, scharf begrenzte Läsion, am ehesten Hämangiom{m}.', 'V.a. Leberhämangiom'],
          ['Hämangiome', 'Mehrere echoreiche, scharf begrenzte Läsionen, am ehesten Hämangiome{m}.', 'V.a. Leberhämangiome'],
          ['fokale Minderverfettung', 'Fokale Minderverfettung.', ''],
          ['fokale Mehrverfettung', 'Fokale Mehrverfettung.', ''],
          ['Verkalkung', 'Verkalkung im Leberparenchym.', ''],
          ['unklare Läsion', 'Unklare fokale Leberläsion{m}, weitere Abklärung empfohlen.', 'Unklare Leberläsion'],
          ['V.a. Metastasen', 'Multiple Leberläsionen, verdächtig auf Metastasen{m}.', 'V.a. Lebermetastasen'],
        ] },
      ],
    },
    {
      id: 'gallenblase', title: 'Gallenblase', sicht: 'Gallenblase', fields: [
        { id: 'gb', label: 'Befund', type: 'multi', normal: 'normal', exclusive: ['normal', 'St.p. CHE'], opts: [
          ['normal', 'Normal große, zartwandige Gallenblase ohne Konkremente.', ''],
          ['St.p. CHE', 'Zustand nach Cholezystektomie.', 'St.p. CHE'],
          ['kontrahiert', 'Kontrahierte Gallenblase (postprandial), eingeschränkt beurteilbar.', ''],
          ['Wandverdickung', 'Verdickte Gallenblasenwand{m:gbWand}.', 'Gallenblasenwandverdickung'],
          ['Hydrops', 'Vergrößerte, prall gefüllte Gallenblase im Sinne eines Hydrops.', 'Gallenblasenhydrops'],
          ['Stein', 'Solitäres Gallenblasenkonkrement mit dorsalem Schallschatten{m:gbSteinMax}.', 'Cholezystolithiasis'],
          ['Steine', 'Multiple Gallenblasenkonkremente mit dorsalem Schallschatten{m:gbSteinMax}.', 'Cholezystolithiasis'],
          ['Sludge', 'Sludge in der Gallenblase.', 'Sludge der Gallenblase'],
          ['Polyp', 'Wandständiger Gallenblasenpolyp.', 'Gallenblasenpolyp'],
          ['Polypen', 'Mehrere wandständige Gallenblasenpolypen.', 'Gallenblasenpolypen'],
          ['Adenomyomatose', 'Wandverdickung mit Kometenschweifartefakten im Sinne einer Adenomyomatose.', 'Adenomyomatose der Gallenblase'],
          ['V.a. Cholezystitis', 'Wandverdickte, druckschmerzhafte Gallenblase, verdächtig auf Cholezystitis.', 'V.a. Cholezystitis'],
        ] },
      ],
    },
    {
      id: 'gallenwege', title: 'Gallenwege', fields: [
        { id: 'dhcWeite', label: 'DHC', type: 'radio', normal: 'normal', auto: 'dhcWeite', measures: ['dhc'], opts: [
          ['normal', 'Normal weiter DHC{m}.', ''],
          ['grenzwertig', 'Grenzwertig weiter DHC{m}.', ''],
          ['erweitert', 'Erweiterter DHC{m}.', 'Erweiterter DHC'],
        ] },
        { id: 'cholestase', label: 'Intrahepatische Gallenwege', type: 'radio', normal: 'keine Cholestase', opts: [
          ['keine Cholestase', 'Keine intrahepatische Cholestase.', ''],
          ['gering', 'Geringe intrahepatische Cholestase.', 'Geringe intrahepatische Cholestase'],
          ['mäßig', 'Mäßige intrahepatische Cholestase.', 'Mäßige intrahepatische Cholestase'],
          ['ausgeprägt', 'Ausgeprägte intrahepatische Cholestase.', 'Ausgeprägte intrahepatische Cholestase'],
        ] },
        { id: 'gallenwegeExtras', label: 'Weiteres', type: 'multi', opts: [
          ['V.a. Choledocholithiasis', 'Echoreiche Struktur im DHC, verdächtig auf Choledocholithiasis.', 'V.a. Choledocholithiasis'],
          ['Aerobilie', 'Aerobilie.', 'Aerobilie'],
          ['Stent', 'Gallengangsstent in situ.', 'Gallengangsstent in situ'],
        ] },
      ],
    },
    {
      id: 'pankreas', title: 'Pankreas', sicht: 'Pankreas', fields: [
        { id: 'pankreas', label: 'Befund', type: 'multi', normal: 'normal', exclusive: ['normal'], opts: [
          ['normal', 'Normal großes Pankreas mit homogener, altersentsprechender Echogenität.', ''],
          ['lipomatös', 'Echoreiches Pankreas im Sinne einer Lipomatose.', 'Pankreaslipomatose'],
          ['inhomogen', 'Inhomogene Binnenstruktur des Pankreas.', 'Inhomogenes Pankreas'],
          ['atroph', 'Atrophes Pankreas.', 'Pankreasatrophie'],
          ['Zyste', 'Zystische Läsion im Pankreas.', 'Pankreaszyste'],
          ['Zysten', 'Mehrere zystische Läsionen im Pankreas.', 'Pankreaszysten'],
          ['D. Wirsungianus erweitert', 'Erweiterter Ductus Wirsungianus{m:wirsung}.', 'Erweiterter Ductus Wirsungianus'],
          ['Verkalkungen', 'Parenchymverkalkungen, vereinbar mit chronischer Pankreatitis.', 'V.a. chronische Pankreatitis'],
          ['V.a. akute Pankreatitis', 'Aufgelockertes, echoarmes Pankreas mit peripankreatischer Flüssigkeit, verdächtig auf akute Pankreatitis.', 'V.a. akute Pankreatitis'],
          ['unklare Raumforderung', 'Unklare Raumforderung im Pankreas, weitere Abklärung empfohlen.', 'Unklare Pankreasraumforderung'],
        ] },
      ],
    },
    {
      id: 'milz', title: 'Milz', sicht: 'Milz', fields: [
        { id: 'milzGroesse', label: 'Größe', type: 'radio', normal: 'normal', auto: 'milzGroesse', measures: ['milzLaenge', 'milzDicke'], opts: [
          ['normal', 'Normal große Milz{m}.', ''],
          ['leichte Splenomegalie', 'Leicht vergrößerte Milz{m}.', 'Leichte Splenomegalie'],
          ['Splenomegalie', 'Vergrößerte Milz{m}.', 'Splenomegalie'],
          ['St.p. Splenektomie', 'Zustand nach Splenektomie.', 'St.p. Splenektomie'],
        ] },
        { id: 'milzRf', label: 'Parenchym', type: 'multi', normal: 'homogen', exclusive: ['homogen'], showIf: { field: 'milzGroesse', notIn: ['St.p. Splenektomie'] }, opts: [
          ['homogen', 'Homogenes Milzparenchym ohne fokale Läsionen.', ''],
          ['Nebenmilz', 'Nebenmilz am Milzhilus.', 'Nebenmilz'],
          ['Zyste', 'Milzzyste.', 'Milzzyste'],
          ['Hämangiom', 'Echoreiche Läsion, am ehesten Milzhämangiom.', 'V.a. Milzhämangiom'],
          ['Verkalkungen', 'Verkalkungen im Milzparenchym.', 'Milzverkalkungen'],
          ['echoarme Läsion', 'Unklare echoarme Milzläsion.', 'Unklare Milzläsion'],
          ['V.a. Infarkt', 'Keilförmige echoarme Läsion, verdächtig auf Milzinfarkt.', 'V.a. Milzinfarkt'],
        ] },
      ],
    },
    {
      id: 'nieren', title: 'Nieren & Nebennieren', heading: 'Nieren', wide: true, fields: [
        { id: 'nierenGroesse', label: 'Größe', type: 'sides', single: true, normal: 'normal', auto: 'nierenGroesse', measures: ['nierenLaenge'], opts: [
          ['normal', 'Normal große {Niere|Nieren} {seite}{m}.', ''],
          ['verkleinert', 'Verkleinerte {Niere|Nieren} {seite}{m}.', 'Verkleinerte {Niere|Nieren} {seite}'],
          ['vergrößert', 'Vergrößerte {Niere|Nieren} {seite}{m}.', 'Vergrößerte {Niere|Nieren} {seite}'],
          ['Schrumpfniere', '{Schrumpfniere|Schrumpfnieren} {seite}{m}.', '{Schrumpfniere|Schrumpfnieren} {seite}'],
          ['Nephrektomie', 'Zustand nach Nephrektomie {seite}.', 'St.p. Nephrektomie {seite}'],
        ] },
        { id: 'nierenParenchym', label: 'Parenchym', type: 'sides', normal: 'normal', exclusive: ['normal'], measures: ['parenchym'], opts: [
          ['normal', 'Regelrechte Parenchymbreite und -echogenität {seite}{m}.', ''],
          ['verschmälert', 'Verschmälerter Parenchymsaum {seite}{m}.', 'Parenchymverschmälerung {seite}'],
          ['echoreich', 'Vermehrt echogenes Nierenparenchym {seite}.', 'Vermehrt echogenes Nierenparenchym {seite}'],
          ['Nierenbuckel', 'Parenchymvorwölbung (Nierenbuckel) {seite} ohne Krankheitswert.', ''],
        ] },
        { id: 'nierenbecken', label: 'Nierenbecken', type: 'sides', single: true, normal: 'normal', opts: [
          ['normal', 'Kein Harnstau {seite}.', ''],
          ['ampullär', 'Ampulläres Nierenbecken {seite} ohne Harnstau.', ''],
          ['Hydronephrose I', 'Hydronephrose Grad I {seite}.', 'Hydronephrose Grad I {seite}'],
          ['Hydronephrose II', 'Hydronephrose Grad II {seite}.', 'Hydronephrose Grad II {seite}'],
          ['Hydronephrose III', 'Hydronephrose Grad III {seite}.', 'Hydronephrose Grad III {seite}'],
          ['Hydronephrose IV', 'Hydronephrose Grad IV {seite}.', 'Hydronephrose Grad IV {seite}'],
        ] },
        { id: 'nierenRf', label: 'Raumforderungen & Konkremente', type: 'sides', normal: 'keine', exclusive: ['keine'], opts: [
          ['keine', 'Keine Raumforderung, kein Konkrementnachweis {seite}.', ''],
          ['Zyste', 'Nierenzyste {seite}.', 'Nierenzyste {seite}'],
          ['Zysten', 'Nierenzysten {seite}.', 'Nierenzysten {seite}'],
          ['parapelvine Zysten', 'Parapelvine Zysten {seite}.', 'V.a. parapelvine Zysten {seite}'],
          ['komplexe Zyste', 'Komplexe Nierenzyste {seite}, weitere Abklärung empfohlen.', 'Komplexe Nierenzyste {seite}'],
          ['Angiomyolipom', 'Echoreiche, scharf begrenzte Läsion {seite}, am ehesten Angiomyolipom.', 'V.a. Angiomyolipom {seite}'],
          ['Nephrolithiasis', 'Nephrolithiasis {seite}.', 'Nephrolithiasis {seite}'],
          ['unklare Raumforderung', 'Unklare Raumforderung der {Niere|Nieren} {seite}, weitere Abklärung empfohlen.', 'Unklare Nierenraumforderung {seite}'],
        ] },
        { id: 'nebennieren', label: 'Nebennieren', type: 'sides', opts: [
          ['V.a. Adenom', 'Glatt begrenzte Nebennierenraumforderung {seite}, am ehesten Adenom.', 'V.a. Nebennierenadenom {seite}'],
          ['unklare Raumforderung', 'Unklare Nebennierenraumforderung {seite}.', 'Unklare Nebennierenraumforderung {seite}'],
        ] },
      ],
    },
    {
      id: 'aorta', title: 'Aorta & V. cava', heading: 'Gefäße', sicht: 'Aorta abdominalis', fields: [
        { id: 'aorta', label: 'Aorta abdominalis', type: 'radio', normal: 'normal', auto: 'aorta', measures: ['aortaDm'], opts: [
          ['normal', 'Normal weite Aorta abdominalis{m}.', ''],
          ['ektatisch', 'Ektatische Aorta abdominalis{m}.', 'Ektasie der Aorta abdominalis'],
          ['Aneurysma', 'Aneurysma der Aorta abdominalis{m}.', 'Bauchaortenaneurysma'],
        ] },
        { id: 'aortaExtras', label: 'Weiteres', type: 'multi', opts: [
          ['Sklerose', 'Wandsklerose der Aorta.', 'Aortensklerose'],
          ['Plaques', 'Arteriosklerotische Plaques der Aorta.', 'Aortale Plaques'],
          ['teilthrombosiert', 'Randständige Thrombosierung des Aortenlumens.', 'Teilthrombosiertes Aortenlumen'],
          ['Stentgraft', 'Zustand nach Stentgraft-Implantation.', 'St.p. Aorten-Stentgraft'],
          ['V.a. Dissektion', 'Flottierende Membran im Aortenlumen, verdächtig auf Dissektion.', 'V.a. Aortendissektion'],
        ] },
        { id: 'vci', label: 'V. cava inferior', type: 'radio', normal: 'normal', auto: 'vci', measures: ['vciDm'], opts: [
          ['normal', 'Normal weite V. cava inferior{m}.', ''],
          ['schmal', 'Schmale V. cava inferior{m}.', 'Schmale V. cava inferior'],
          ['erweitert', 'Erweiterte V. cava inferior{m}.', 'Erweiterte V. cava inferior'],
        ] },
      ],
    },
    {
      id: 'retroperitoneum', title: 'Retroperitoneum', sicht: 'Retroperitoneum', fields: [
        { id: 'retro', label: 'Befund', type: 'multi', normal: 'unauffällig', exclusive: ['unauffällig'], opts: [
          ['unauffällig', 'Retroperitoneum ohne Auffälligkeiten, keine vergrößerten Lymphknoten.', ''],
          ['Lymphknoten', 'Vergrößerte paraaortale Lymphknoten.', 'Vergrößerte paraaortale Lymphknoten'],
          ['Flüssigkeitsverhalt', 'Retroperitonealer Flüssigkeitsverhalt.', 'Retroperitonealer Flüssigkeitsverhalt'],
          ['unklare Raumforderung', 'Unklare retroperitoneale Raumforderung, weitere Abklärung empfohlen.', 'Unklare retroperitoneale Raumforderung'],
        ] },
      ],
    },
    {
      id: 'fluessigkeit', title: 'Freie Flüssigkeit & Pleura', heading: 'Freie Flüssigkeit/Pleura', fields: [
        { id: 'aszites', label: 'Freie Flüssigkeit', type: 'radio', normal: 'keine', opts: [
          ['keine', 'Keine freie intraabdominelle Flüssigkeit.', ''],
          ['gering', 'Geringe Menge freier Flüssigkeit{feld:aszitesLok}.', 'Geringe Menge freier Flüssigkeit'],
          ['mäßig', 'Mäßiger Aszites{feld:aszitesLok}.', 'Mäßiger Aszites'],
          ['ausgeprägt', 'Ausgeprägter Aszites{feld:aszitesLok}.', 'Ausgeprägter Aszites'],
        ] },
        { id: 'aszitesLok', label: 'Lokalisation', type: 'multi', fragment: true, wrap: ' {liste}', showIf: { field: 'aszites', notIn: ['', 'keine'] }, opts: [
          ['perihepatisch', 'perihepatisch', ''],
          ['perisplenisch', 'perisplenisch', ''],
          ['Morison-Pouch', 'im Morison-Pouch', ''],
          ['Douglas', 'im Douglas-Raum', ''],
          ['interenterisch', 'interenterisch', ''],
          ['alle Quadranten', 'in allen vier Quadranten', ''],
        ] },
        { id: 'pleura', label: 'Pleuraerguss', type: 'sides', single: true, normal: 'kein', opts: [
          ['kein', 'Kein Pleuraerguss {seite}.', ''],
          ['gering', '{Geringer Pleuraerguss|Geringe Pleuraergüsse} {seite}.', '{Geringer Pleuraerguss|Geringe Pleuraergüsse} {seite}'],
          ['mäßig', '{Mäßiger Pleuraerguss|Mäßige Pleuraergüsse} {seite}.', '{Mäßiger Pleuraerguss|Mäßige Pleuraergüsse} {seite}'],
          ['ausgeprägt', '{Ausgeprägter Pleuraerguss|Ausgeprägte Pleuraergüsse} {seite}.', '{Ausgeprägter Pleuraerguss|Ausgeprägte Pleuraergüsse} {seite}'],
        ] },
      ],
    },
    {
      id: 'harnblase', title: 'Harnblase', module: 'becken', fields: [
        { id: 'blaseFuellung', label: 'Füllung', type: 'radio', normal: 'gut gefüllt', summary: false, measures: ['blasenVol'], opts: [
          ['gut gefüllt', 'Gut gefüllte Harnblase{m}.', ''],
          ['gering gefüllt', 'Gering gefüllte Harnblase{m}, eingeschränkt beurteilbar.', ''],
          ['nicht gefüllt', 'Harnblase nicht gefüllt, nicht beurteilbar.', ''],
          ['nach Miktion', 'Harnblase nach Miktion.', ''],
          ['Dauerkatheter', 'Harnblase mit einliegendem Dauerkatheter.', ''],
        ] },
        { id: 'restharnGrad', label: 'Restharn', type: 'radio', auto: 'restharnGrad', measures: ['restharn'], showIf: { field: 'blaseFuellung', in: ['nach Miktion'] }, opts: [
          ['nicht relevant', 'Kein relevanter Restharn{m}.', ''],
          ['gering', 'Geringe Restharnbildung{m}.', 'Geringe Restharnbildung'],
          ['deutlich', 'Deutliche Restharnbildung{m}.', 'Deutliche Restharnbildung'],
        ] },
        { id: 'blase', label: 'Befund', type: 'multi', normal: 'unauffällig', exclusive: ['unauffällig'], showIf: { field: 'blaseFuellung', notIn: ['nicht gefüllt'] }, opts: [
          ['unauffällig', 'Glatt begrenzte, zartwandige Harnblase ohne Binnenechos.', ''],
          ['Wandverdickung', 'Verdickte Harnblasenwand.', 'Harnblasenwandverdickung'],
          ['Trabekulierung', 'Trabekulierte Harnblasenwand.', 'Trabekelblase'],
          ['Divertikel', 'Harnblasendivertikel.', 'Harnblasendivertikel'],
          ['Konkrement', 'Echoreiches, lageveränderliches Konkrement in der Harnblase.', 'Harnblasenkonkrement'],
          ['unklare Wandläsion', 'Unklare Wandläsion der Harnblase, urologische Abklärung empfohlen.', 'Unklare Harnblasenwandläsion'],
        ] },
      ],
    },
    {
      id: 'prostata', title: 'Prostata', module: 'becken', sex: 'm', sicht: 'Prostata', fields: [
        { id: 'prostataGroesse', label: 'Größe', type: 'radio', normal: 'normal', auto: 'prostataGroesse', measures: ['prostVol'], opts: [
          ['normal', 'Normal große Prostata{m}.', ''],
          ['vergrößert', 'Vergrößerte Prostata{m}.', 'Prostatavergrößerung'],
          ['deutlich vergrößert', 'Deutlich vergrößerte Prostata{m}.', 'Deutliche Prostatavergrößerung'],
          ['St.p. TUR-P', 'Zustand nach TUR-P.', 'St.p. TUR-P'],
        ] },
        { id: 'prostataExtras', label: 'Weiteres', type: 'multi', opts: [
          ['Verkalkungen', 'Verkalkungen in der Prostata.', ''],
          ['inhomogen', 'Inhomogene Binnenstruktur der Prostata.', ''],
          ['Mittellappen', 'In die Harnblase vorwölbender Mittellappen.', 'Prostatamittellappen'],
        ] },
      ],
    },
    {
      id: 'uterus', title: 'Uterus & Ovarien', heading: 'Uterus/Ovarien', module: 'becken', sex: 'w', sicht: 'Uterus', fields: [
        { id: 'uterus', label: 'Uterus', type: 'radio', normal: 'unauffällig', opts: [
          ['unauffällig', 'Sonographisch unauffälliger Uterus.', ''],
          ['Myom', 'Uterusmyom.', 'Uterusmyom'],
          ['Myome', 'Uterus myomatosus.', 'Uterus myomatosus'],
          ['St.p. Hysterektomie', 'Zustand nach Hysterektomie.', 'St.p. Hysterektomie'],
        ] },
        { id: 'ovarien', label: 'Ovarien', type: 'sides', normal: 'unauffällig', exclusive: ['unauffällig', 'nicht dargestellt'], showIf: { field: 'uterus', notIn: ['St.p. Hysterektomie'] }, opts: [
          ['unauffällig', '{Unauffälliges Ovar|Unauffällige Ovarien} {seite}.', ''],
          ['Zyste', 'Ovarialzyste {seite}.', 'Ovarialzyste {seite}'],
          ['nicht dargestellt', '{Ovar|Ovarien} {seite} nicht dargestellt.', ''],
        ] },
      ],
    },
    {
      id: 'darm', title: 'Darm', module: 'darm', fields: [
        { id: 'darm', label: 'Befund', type: 'multi', normal: 'unauffällig', exclusive: ['unauffällig'], opts: [
          ['unauffällig', 'Soweit einsehbar unauffällige Darmschlingen mit regelrechter Peristaltik.', ''],
          ['Wandverdickung', 'Wandverdickte Darmabschnitte.', 'Darmwandverdickung'],
          ['Kokarde', 'Kokardenphänomen.', 'Kokardenphänomen'],
          ['Pendelperistaltik', 'Flüssigkeitsgefüllte, erweiterte Darmschlingen mit Pendelperistaltik.', 'V.a. Ileus'],
          ['V.a. Appendizitis', 'Nicht komprimierbare, verdickte Appendix, verdächtig auf Appendizitis.', 'V.a. Appendizitis'],
          ['V.a. Divertikulitis', 'Wandverdickung mit entzündlich imbibiertem Umgebungsfett, verdächtig auf Divertikulitis.', 'V.a. Divertikulitis'],
          ['Hernie', 'Bauchwandhernie.', 'Bauchwandhernie'],
        ] },
      ],
    },
    {
      id: 'sonstiges', title: 'Sonstiges', fields: [
        { id: 'freitext', label: 'Ergänzungen', type: 'text' },
        { id: 'empfehlung', label: 'Empfehlung', type: 'multi', placement: 'end', summary: false, satz: 'Empfehlung: {liste}.', opts: [
          ['Kontrolle 3 Monate', 'sonographische Kontrolle in 3 Monaten', ''],
          ['Kontrolle 6 Monate', 'sonographische Kontrolle in 6 Monaten', ''],
          ['Kontrolle 12 Monate', 'sonographische Kontrolle in 12 Monaten', ''],
          ['CT/MRT', 'weitere Abklärung mittels CT oder MRT', ''],
          ['Labor', 'laborchemische Kontrolle', ''],
          ['Facharzt', 'fachärztliche Vorstellung', ''],
        ] },
      ],
    },
  ];

  const SICHT_OPTIONS = ['eingeschränkt beurteilbar', 'nicht einsehbar'];
  const sichtId = (sectionId) => `${sectionId}Sicht`;

  // Standard-Textbausteine (Befundtext und Diagnose) je Feld und Auswahl
  const TEXTS = {};
  const DIAGNOSES = {};
  const FIELDS = [];

  for (const section of SECTIONS) {
    if (section.sicht) {
      // „Beurteilbarkeit“ steht in der Kopfzeile der Organkarte
      section.fields.unshift({
        id: sichtId(section.id), label: 'Beurteilbarkeit', type: 'radio', role: 'sicht', opts: [
          [SICHT_OPTIONS[0], `${section.sicht} eingeschränkt beurteilbar.`, ''],
          [SICHT_OPTIONS[1], `${section.sicht} nicht einsehbar.`, ''],
        ],
      });
    }
    for (const field of section.fields) {
      field.section = section.id;
      if (field.opts) {
        field.options = field.opts.map(([label]) => label);
        TEXTS[field.id] = Object.fromEntries(field.opts.map(([label, text]) => [label, text]));
        DIAGNOSES[field.id] = Object.fromEntries(field.opts.map(([label, , diag]) => [label, diag]));
        if (field.wrap !== undefined) TEXTS[field.id]._wrap = field.wrap;
        if (field.satz !== undefined) TEXTS[field.id]._satz = field.satz;
        delete field.opts;
      }
      FIELDS.push(field);
    }
  }

  const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

  // Links/Rechts-Messungen: pair-ID → { r, l, abbr, unit, dec }
  const PAIRS = {};
  for (const m of MEASURES) {
    if (!m.pair) continue;
    PAIRS[m.pair] ||= { abbr: m.abbr, unit: m.unit, dec: m.dec, label: m.label };
    PAIRS[m.pair][m.side] = m.id;
  }

  const allFields = () => FIELDS;

  function isVisible(field, assess) {
    const cond = field.showIf;
    if (!cond) return true;
    const v = assess[cond.field] || '';
    if (cond.in) return cond.in.includes(v);
    if (cond.notIn) return !cond.notIn.includes(v);
    return true;
  }

  // Abschnitt aktiv? modules: eingeblendete Zusatzmodule, sex: 'm' | 'w' | '' (unbekannt = beide)
  function sectionActive(section, modules, sex) {
    if (section.module && !(modules && modules[section.module])) return false;
    if (section.sex && (sex === 'm' || sex === 'w') && sex !== section.sex) return false;
    return true;
  }

  // Feld wird ausgegeben? Berücksichtigt Modul, Geschlecht, showIf und „nicht einsehbar“.
  function fieldActive(field, assess, modules, sex) {
    const section = SECTION_BY_ID[field.section];
    if (!sectionActive(section, modules, sex) || !isVisible(field, assess)) return false;
    if (section.sicht && field.role !== 'sicht' && assess[sichtId(section.id)] === 'nicht einsehbar') return false;
    return true;
  }

  // ---------- Seitenangaben ----------
  const hasSide = (cur, s) => cur === s || cur === 'b';
  function addSide(cur, s) {
    if (s === 'b' || (cur && cur !== s)) return 'b';
    return s;
  }
  function removeSide(cur, s) {
    if (!cur || s === 'b') return undefined;
    if (cur === 'b') return s === 'r' ? 'l' : 'r';
    return cur === s ? undefined : cur;
  }

  // Wert für „Alles normal“; bei vorhandenem Wert nur leere Seiten ergänzen (oder undefined = nichts zu tun)
  function normalValue(field, current) {
    if (!field.normal) return undefined;
    const empty = current === undefined || current === '' || (Array.isArray(current) && !current.length);
    if (field.type === 'radio') return empty ? field.normal : undefined;
    if (field.type === 'multi') return empty ? [field.normal] : undefined;
    if (field.type === 'sides') {
      const value = { ...(current || {}) };
      const covered = { r: false, l: false };
      for (const s of Object.values(value)) for (const side of ['r', 'l']) if (hasSide(s, side)) covered[side] = true;
      const missing = ['r', 'l'].filter((side) => !covered[side]);
      if (!missing.length) return undefined;
      value[field.normal] = missing.reduce((cur, side) => addSide(cur, side), value[field.normal]);
      return value;
    }
    return undefined;
  }

  return {
    SIDE_LABEL, MODULES, MEASURES, SECTIONS, SECTION_BY_ID, PAIRS, TEXTS, DIAGNOSES, SICHT_OPTIONS,
    sichtId, allFields, isVisible, sectionActive, fieldActive, hasSide, addSide, removeSide, normalValue,
  };
});
