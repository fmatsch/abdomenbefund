// Standard-Einstellungen: Normwerte (Grenzwerte), Textbausteine, Vorlagen.
// Alles hier ist in der App unter "Einstellungen" editierbar.
//
// WICHTIG: Die Grenzwerte sind gebräuchliche Richtwerte der Abdomensonographie und größtenteils
// Vorschläge (siehe `note`). Sie hängen von Körperbau, Alter und Vorgeschichte ab und müssen
// vom verantwortlichen Arzt geprüft werden.
(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const m = factory(isNode ? require('./schema') : root.AbdSchema);
  if (isNode) module.exports = m;
  else root.AbdDefaults = m;
})(typeof self !== 'undefined' ? self : this, function (Schema) {
  // Normwert-Regeln je Beurteilungsfeld.
  // mode: 'first' = erste Regel mit vorhandenem Messwert gilt; 'max' = schwerster Befund aller Regeln.
  // rule.dir: 'high' = gilt ab Wert >= at; 'low' = gilt ab Wert <= at.
  // rule.levels: aufsteigend nach Schweregrad; bei sex:true getrennt {m: [...], w: [...]}.
  // base: Wert, wenn ein Messwert vorliegt, aber keine Stufe erreicht ist.
  // Bei Links/Rechts-Feldern (Nieren) wird jede Seite mit ihrem eigenen Messwert bewertet.
  const NORMS = {
    leberGroesse: {
      base: 'normal', mode: 'first', note: 'Vorschlag: Längsdurchmesser in der Medioklavikularlinie bis ca. 15 cm normal (abhängig vom Körperbau).',
      rules: [{ measure: 'leberMcl', dir: 'high', levels: [{ at: 16, value: 'vergrößert' }] }],
    },
    dhcWeite: {
      base: 'normal', mode: 'first', note: 'Vorschlag: DHC bis 6 mm normal. Nach Cholezystektomie und im höheren Lebensalter sind bis ca. 10 mm möglich – dann manuell bewerten.',
      rules: [{ measure: 'dhc', dir: 'high', levels: [{ at: 7, value: 'grenzwertig' }, { at: 9, value: 'erweitert' }] }],
    },
    milzGroesse: {
      base: 'normal', mode: 'max', note: 'Vorschlag nach der „4-7-11“-Regel (Dicke 4 cm, Breite 7 cm, Länge 11 cm). Der schwerere Befund gilt.',
      rules: [
        { measure: 'milzLaenge', dir: 'high', levels: [{ at: 12, value: 'leichte Splenomegalie' }, { at: 14, value: 'Splenomegalie' }] },
        { measure: 'milzDicke', dir: 'high', levels: [{ at: 5, value: 'leichte Splenomegalie' }, { at: 6, value: 'Splenomegalie' }] },
      ],
    },
    nierenGroesse: {
      base: 'normal', mode: 'max', note: 'Vorschlag: Nierenlänge ca. 10–12 cm. Jede Seite wird mit ihrer eigenen Länge bewertet.',
      rules: [
        { measure: 'nierenLaenge', dir: 'low', levels: [{ at: 9.5, value: 'verkleinert' }] },
        { measure: 'nierenLaenge', dir: 'high', levels: [{ at: 13, value: 'vergrößert' }] },
      ],
    },
    aorta: {
      base: 'normal', mode: 'first', note: 'Infrarenale Aorta: Ektasie ab 25 mm, Aneurysma ab 30 mm (äußerer Durchmesser).',
      rules: [{ measure: 'aortaDm', dir: 'high', levels: [{ at: 25, value: 'ektatisch' }, { at: 30, value: 'Aneurysma' }] }],
    },
    vci: {
      base: 'normal', mode: 'first', note: 'Vorschlag: V. cava inferior bis 20 mm normal. „Schmal“ bitte manuell wählen.',
      rules: [{ measure: 'vciDm', dir: 'high', levels: [{ at: 21, value: 'erweitert' }] }],
    },
    restharnGrad: {
      base: 'nicht relevant', mode: 'first', note: 'Vorschlag. Wird nur bewertet, wenn bei der Harnblase „nach Miktion“ gewählt und das Volumen gemessen ist.',
      rules: [{ measure: 'restharn', dir: 'high', levels: [{ at: 50, value: 'gering' }, { at: 100, value: 'deutlich' }] }],
    },
    prostataGroesse: {
      base: 'normal', mode: 'first', note: 'Vorschlag: Prostatavolumen normal ca. 20–25 ml (Ellipsoidformel).',
      rules: [{ measure: 'prostVol', dir: 'high', levels: [{ at: 30, value: 'vergrößert' }, { at: 60, value: 'deutlich vergrößert' }] }],
    },
  };

  // Felder, die nur als Einschub in andere Bausteine eingesetzt werden
  const FRAGMENT_FIELDS = Schema.allFields().filter((f) => f.fragment).map((f) => f.id);

  // Schnellvorlagen: setzen Beurteilungen mit einem Klick (automatische Bewertung hat weiterhin Vorrang)
  const PRESETS = [];

  // Einstellungen, die bei Mehrplatzbetrieb im gemeinsamen Profil liegen (alle anderen bleiben lokal)
  const SHARED_KEYS = ['befundText', 'measuresMode', 'sectionHeadings', 'autoGrade', 'modules', 'practice', 'summary', 'diagnoses', 'comparison', 'norms', 'templates', 'diagTemplates', 'presets'];

  const SETTINGS = {
    version: 1,
    befundText: true,         // organweiser Befundtext
    measuresMode: 'text',     // 'text' = in Klammern im Text | 'liste' = Liste am Beginn | 'keine'
    sectionHeadings: true,
    autoGrade: true,
    modules: { becken: true, darm: false }, // standardmäßig eingeblendete Zusatzmodule
    summary: {
      enabled: true,
      title: 'Zusammenfassung',
      restText: 'Darüber hinaus sonographisch unauffällige Darstellung der untersuchten Organe des Ober- und Unterbauchs sowie des Retroperitoneums.',
      normalText: 'Sonographisch unauffälliger Befund mit regelrechter Darstellung der untersuchten Organe des Ober- und Unterbauchs sowie des Retroperitoneums.',
    },
    diagnoses: { enabled: true, title: 'Diagnosen', asList: false },
    comparison: { enabled: true, inReport: true },
    practice: { name: '', address: '', footer: '' },
    archiveDir: '',           // leer = Standardordner im Benutzerverzeichnis der App
    profile: { path: '' },    // gemeinsames Profil für mehrere Arbeitsplätze (JSON-Datei)
    // Anbindung an die Praxissoftware (z. B. EOSWIN) über GDT 2.1
    gdt: {
      enabled: false,
      pvsName: 'EOSWIN',
      dir: '',                // Austauschordner, muss in der Praxissoftware identisch eingetragen sein
      ownId: 'ABDOBEF',       // 8316 GDT-ID dieses Programms (max. 8 Zeichen)
      pvsId: 'EOSWIN',        // 8315 GDT-ID der Praxissoftware (max. 8 Zeichen)
      ownShort: 'ABDO',       // Dateikürzel dieses Programms (max. 4 Zeichen)
      pvsShort: 'EOSW',       // Dateikürzel der Praxissoftware (max. 4 Zeichen)
      fileMode: 'fixed',      // 'fixed' = .GDT | 'counter' = .001, .002, ...
      charset: 'auto',        // 'auto' = wie Anfrage | '1' 7 Bit | '2' CP437 | '3' CP1252
      testType: 'SONOAB',     // 8402 Untersuchungsart
      textField: '6228',      // '6228' Ergebnistext formatiert | '6220' Befund
      lineWidth: 60,
      sendMeasures: false,    // Messwerte zusätzlich einzeln (8410/8420/8421)
      attachPdf: false,       // PDF ablegen und per 6305 verweisen
      pdfDir: '',             // leer = Austauschordner
      autoSave: true,         // nach dem Senden im Archiv speichern
      minimizeAfterSend: false,
      pickupWarnSeconds: 120, // Ampel gelb, wenn ein gesendeter Befund so lange nicht abgeholt wurde
    },
    norms: NORMS,
    templates: Schema.TEXTS,
    diagTemplates: Schema.DIAGNOSES,
    presets: PRESETS,
  };

  return { NORMS, FRAGMENT_FIELDS, PRESETS, SHARED_KEYS, SETTINGS };
});
