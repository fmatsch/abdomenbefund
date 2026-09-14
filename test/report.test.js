const test = require('node:test');
const assert = require('node:assert/strict');
const { autoGrade, autoGradeAll, comparisonText, generate, makeCtx, findings } = require('../src/shared/report');
const { SETTINGS, NORMS } = require('../src/shared/defaults');
const Schema = require('../src/shared/schema');
const Calc = require('../src/shared/calc');

const blocks = (text) => text.split('\n\n');

test('Automatische Bewertung: Leber, Milz, Aorta, DHC', () => {
  assert.equal(autoGrade('leberGroesse', NORMS, { leberMcl: 14.5 }), 'normal');
  assert.equal(autoGrade('leberGroesse', NORMS, { leberMcl: 17 }), 'vergrößert');
  assert.equal(autoGrade('milzGroesse', NORMS, { milzLaenge: 11, milzDicke: 6.2 }), 'Splenomegalie');
  assert.equal(autoGrade('aorta', NORMS, { aortaDm: 27 }), 'ektatisch');
  assert.equal(autoGrade('aorta', NORMS, { aortaDm: 31 }), 'Aneurysma');
  assert.equal(autoGrade('dhcWeite', NORMS, { dhc: 5 }), 'normal');
  assert.equal(autoGrade('dhcWeite', NORMS, {}), undefined);
});

test('Automatische Bewertung der Nieren je Seite', () => {
  assert.deepEqual(autoGradeAll(NORMS, { nierenLaengeR: 11, nierenLaengeL: 11.5 }, '').nierenGroesse, { normal: 'b' });
  assert.deepEqual(autoGradeAll(NORMS, { nierenLaengeR: 8.5, nierenLaengeL: 11.5 }, '').nierenGroesse, { verkleinert: 'r', normal: 'l' });
  assert.deepEqual(autoGradeAll(NORMS, { nierenLaengeL: 13.4 }, '').nierenGroesse, { vergrößert: 'l' });
  assert.equal(autoGradeAll(NORMS, {}, '').nierenGroesse, undefined);
});

test('Volumina und Restharn nur nach Miktion', () => {
  const v = Calc.compute({ blaseL: 5, blaseB: 4, blaseH: 4, prostL: 5, prostB: 4.5, prostH: 3.5 }, { blaseFuellung: 'nach Miktion' });
  assert.equal(Math.round(v.blasenVol), 42);
  assert.equal(v.restharn, v.blasenVol);
  assert.equal(Math.round(v.prostVol), 41);
  assert.equal(Calc.compute({ blaseL: 5, blaseB: 4, blaseH: 4 }, { blaseFuellung: 'gut gefüllt' }).restharn, undefined);
  assert.equal(autoGradeAll(NORMS, v, 'm').restharnGrad, 'nicht relevant');
  assert.equal(autoGradeAll(NORMS, v, 'm').prostataGroesse, 'vergrößert');
});

test('Beispiel aus der Praxis: Leberzyste, St.p. CHE, parapelvine Zysten rechts', () => {
  const assess = {
    leberGroesse: 'normal', leberParenchym: 'normal', leberRf: ['Zyste'],
    gb: ['St.p. CHE'], dhcWeite: 'normal', pankreas: ['normal'], milzGroesse: 'normal',
    nierenGroesse: { normal: 'b' }, nierenbecken: { normal: 'b' }, nierenRf: { keine: 'l', 'parapelvine Zysten': 'r' },
    aorta: 'normal', retro: ['unauffällig'],
  };
  const text = generate({ values: { leberMcl: 14.5, leberRfMax: 12, nierenLaengeR: 11.2, nierenLaengeL: 11 }, assess, settings: SETTINGS, sex: 'w' });
  assert.match(text, /Leber: Normal große Leber \(MCL 14,5 cm\)\. Homogenes Leberparenchym mit normaler Echogenität\. Leberzyste \(bis 12 mm\)\./);
  assert.match(text, /Gallenblase: Zustand nach Cholezystektomie\./);
  assert.match(text, /Normal große Nieren beidseits \(Länge re\. 11,2 cm, li\. 11,0 cm\)\. Kein Harnstau beidseits\. Keine Raumforderung, kein Konkrementnachweis links\. Parapelvine Zysten rechts\./);
  const [summary, diagnoses] = blocks(text).slice(-2);
  assert.equal(summary, `Zusammenfassung: Leberzyste. St.p. CHE. V.a. parapelvine Zysten rechts. ${SETTINGS.summary.restText}`);
  assert.equal(diagnoses, 'Diagnosen: Leberzyste. St.p. CHE. V.a. parapelvine Zysten rechts.');
});

test('Normalbefund, Diagnosen als Liste, doppelte Diagnosen nur einmal', () => {
  const normal = generate({ values: {}, assess: { leberGroesse: 'normal', gb: ['normal'] }, settings: SETTINGS });
  assert.equal(blocks(normal).at(-1), `Zusammenfassung: ${SETTINGS.summary.normalText}`);

  const text = generate({
    values: {},
    assess: { gb: ['Stein', 'Steine', 'Sludge'] },
    settings: { ...SETTINGS, diagnoses: { ...SETTINGS.diagnoses, asList: true } },
  });
  assert.equal(blocks(text).at(-1), 'Diagnosen:\n- Cholezystolithiasis\n- Sludge der Gallenblase');
});

test('Einzahl/Mehrzahl, Einschübe und Links/Rechts-Messwerte', () => {
  const text = generate({
    values: { parenchymR: 9 },
    assess: {
      pleura: { gering: 'b' }, aszites: 'mäßig', aszitesLok: ['perihepatisch', 'Douglas'],
      nierenParenchym: { verschmälert: 'r', normal: 'l' }, nierenGroesse: { Schrumpfniere: 'r' },
    },
    settings: SETTINGS,
  });
  assert.match(text, /Mäßiger Aszites perihepatisch und im Douglas-Raum\. Geringe Pleuraergüsse beidseits\./);
  assert.match(text, /Schrumpfniere rechts\. Regelrechte Parenchymbreite und -echogenität links\. Verschmälerter Parenchymsaum rechts \(Parenchym 9 mm\)\./);
  assert.match(text, /Diagnosen: Schrumpfniere rechts\. Parenchymverschmälerung rechts\. Mäßiger Aszites\. Geringe Pleuraergüsse beidseits\./);
});

test('Nicht einsehbare Organe: kein Organtext, Hinweis in der Zusammenfassung', () => {
  const text = generate({
    values: {},
    assess: { pankreasSicht: 'nicht einsehbar', pankreas: ['Zyste'], leberSicht: 'eingeschränkt beurteilbar', leberGroesse: 'normal' },
    settings: SETTINGS,
  });
  assert.match(text, /Pankreas: Pankreas nicht einsehbar\./);
  assert.doesNotMatch(text, /Pankreaszyste/);
  assert.match(text, /Leber: Leber eingeschränkt beurteilbar\. Normal große Leber\./);
  assert.match(text, /Zusammenfassung: Leber eingeschränkt beurteilbar\. Pankreas nicht einsehbar\. Darüber hinaus/);
});

test('Geschlecht und Module steuern Prostata, Uterus und Darm', () => {
  const assess = { prostataGroesse: 'vergrößert', uterus: 'Myome', darm: ['V.a. Appendizitis'] };
  const male = generate({ values: {}, assess, settings: SETTINGS, sex: 'm' });
  assert.match(male, /Prostatavergrößerung/);
  assert.doesNotMatch(male, /Uterus|Appendizitis/);
  const female = generate({ values: {}, assess, settings: { ...SETTINGS, modules: { becken: true, darm: true } }, sex: 'w' });
  assert.match(female, /Diagnosen: Uterus myomatosus\. V\.a\. Appendizitis\./);
  assert.doesNotMatch(female, /Prostata/);
});

test('Empfehlung am Ende, Messwertliste statt Klammern, organweiser Text abschaltbar', () => {
  const text = generate({
    values: { milzLaenge: 13 },
    assess: { milzGroesse: 'leichte Splenomegalie', empfehlung: ['Kontrolle 6 Monate', 'Labor'] },
    settings: { ...SETTINGS, measuresMode: 'liste' },
  });
  assert.match(text, /^Messwerte:\nMilz: Länge 13,0 cm\n\nMilz: Leicht vergrößerte Milz\./);
  assert.equal(blocks(text).at(-1), 'Empfehlung: sonographische Kontrolle in 6 Monaten und laborchemische Kontrolle.');
  const short = generate({ values: {}, assess: { milzGroesse: 'Splenomegalie' }, settings: { ...SETTINGS, befundText: false } });
  assert.equal(short, 'Zusammenfassung: Splenomegalie. ' + SETTINGS.summary.restText + '\n\nDiagnosen: Splenomegalie.');
});

test('Verlaufsvergleich: Messwerte, neue und entfallene Diagnosen', () => {
  const ctx = makeCtx({ settings: SETTINGS, sex: 'm' });
  assert.equal(
    comparisonText(
      { values: { milzLaenge: 13.5 }, assess: { milzGroesse: 'leichte Splenomegalie', gb: ['St.p. CHE'] } },
      { datum: '2025-03-12', values: { milzLaenge: 12 }, assess: { milzGroesse: 'normal', gb: ['Sludge'] } },
      ctx,
    ),
    'Im Vergleich zur Voruntersuchung vom 12.03.2025: Milz (Länge) 13,5 cm (zuvor 12,0 cm); neu: St.p. CHE und Leichte Splenomegalie; nicht mehr beschrieben: Sludge der Gallenblase.',
  );
  assert.equal(
    comparisonText({ values: {}, assess: { gb: ['normal'] } }, { datum: '2025-03-12', values: {}, assess: { gb: ['normal'] } }, ctx),
    'Im Vergleich zur Voruntersuchung vom 12.03.2025: Befunde und Messwerte unverändert.',
  );
});

test('„Alles normal“ ergänzt nur leere Felder bzw. fehlende Seiten', () => {
  const byId = Object.fromEntries(Schema.allFields().map((f) => [f.id, f]));
  assert.equal(Schema.normalValue(byId.leberGroesse, undefined), 'normal');
  assert.equal(Schema.normalValue(byId.leberGroesse, 'vergrößert'), undefined);
  assert.deepEqual(Schema.normalValue(byId.gb, []), ['normal']);
  assert.deepEqual(Schema.normalValue(byId.nierenRf, { Zyste: 'r' }), { Zyste: 'r', keine: 'l' });
  assert.equal(Schema.normalValue(byId.nierenRf, { Zyste: 'b' }), undefined);
  assert.equal(Schema.normalValue(byId.nebennieren, undefined), undefined);
  assert.equal(findings(makeCtx({ assess: { darmgas: 'keine' }, settings: SETTINGS })).assessed, 0);
});
