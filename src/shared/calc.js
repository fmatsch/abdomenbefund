// Abgeleitete Messwerte (Volumina, Alter).
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.AbdCalc = m;
})(typeof self !== 'undefined' ? self : this, function () {
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
  const has = (...vs) => vs.every((v) => num(v) !== undefined);

  // Alter in vollen Jahren am Untersuchungstag (Datumsangaben als JJJJ-MM-TT)
  function ageYears(birthIso, examIso) {
    const b = String(birthIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const e = String(examIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!b || !e) return undefined;
    let age = Number(e[1]) - Number(b[1]);
    if (e[2] + e[3] < b[2] + b[3]) age -= 1;
    return age >= 0 && age < 130 ? age : undefined;
  }

  // Rotationsellipsoid: Länge × Breite × Tiefe (cm) × 0,52 = Volumen (ml)
  function ellipsoid(a, b, c) {
    if (!has(a, b, c) || a <= 0 || b <= 0 || c <= 0) return undefined;
    return a * b * c * 0.52;
  }

  // values: eingegebene Messwerte (Zahlen), assess: Beurteilungen
  function compute(values, assess = {}) {
    const v = { ...values };
    const out = {};
    const put = (k, x) => { if (num(x) !== undefined) out[k] = x; };

    put('blasenVol', ellipsoid(v.blaseL, v.blaseB, v.blaseH));
    if (assess.blaseFuellung === 'nach Miktion') put('restharn', out.blasenVol);
    put('prostVol', ellipsoid(v.prostL, v.prostB, v.prostH));

    return { ...v, ...out };
  }

  return { ageYears, ellipsoid, compute };
});
