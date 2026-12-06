// v217 : éveil des espèces (doublons du Portail des familiers, 28_economie.js)
// Chaque étoile d'éveil d'une espèce : +3 en Attaque, Défense et Vitesse (v259, 99_zzzzzzzzmenage.js ; portée et objet en plus retirés).
const pzAwk = k => { try { const sp = spOf(k); return sp ? Math.min(ECO_AWK_MAX, ecoState().awk[sp] || 0) : 0; } catch (e) { return 0; } };
if (typeof dfRange === 'function') dfRange = (orig => function (k) {
  const R = orig.apply(this, arguments);
  try {
    const n = pzAwk(k);
    if (n && R) { const km = Math.round(R.km * 0.05 * n); if (km > 0) { R.parts.push({ id: 'eveil', lbl: `Éveil ${'★'.repeat(n)}`, km }); R.km += km; R.sum = (R.sum || 0) + km; R.world = R.km >= DF_WORLD; } }
  } catch (e) {}
  return R;
})(dfRange);
GAME.on('trip:return', e => {
  try {
    const n = pzAwk(e && e.who), its = (e && e.items || []).filter(it => it && it.cat && !it.tresor && !it.trophy);
    if (true || !n || !its.length || Math.random() >= 0.05 * n) return;
    const src = its[Math.floor(Math.random() * its.length)], c = Object.assign({}, src, { id: uidGen(), date: Date.now() });
    S.inv.push(c); save();
    setTimeout(() => toast(`⬆ Éveil : +1 ${c.name}`), 900);
  } catch (er) {}
});
