// ================= v261 · QUÊTES : PLUS DE DOUBLONS =================
// Le joueur (10/12) : « j'ai ça, c'est quoi le problème ? » → six systèmes disaient quoi faire. Validé (« vas-y ») :
// • 2 onglets seulement : 📒 Objectifs · ☀️ Du jour.
// • Objectifs = le prochain objectif + mes badges · le grand voyage (avec le dessin de la route d'Augustine) · le carnet
//   de région (tampons) · « Relire le carnet » en petit lien en bas.
// • Retirés : les chapitres (et leurs bonus en %), l'onglet Habitants/Quêtes vide, le « conseil du moment » en haut.
const qz$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { console.error('quêtes', e); return d; } };
qz$(() => {
  const NEW = [
    { id: 'hist', ico: '📒', nm: 'Objectifs', pitch: 'Ce qu’il faut faire ensuite, et le grand voyage.', rw: '' },
    { id: 'jour', ico: '☀️', nm: 'Du jour', pitch: 'Trois petites quêtes chaque jour.', rw: '' },
  ];
  QM_MODES.splice(0, QM_MODES.length, ...NEW);
  Object.keys(QM_BY).forEach(k => { delete QM_BY[k]; }); NEW.forEach(M => { QM_BY[M.id] = M; });
  if (typeof qmTab !== 'undefined' && !QM_BY[qmTab]) qmTab = 'hist';
});
if (typeof QM_HTML !== 'undefined' && QM_HTML.hist) QM_HTML.hist = (orig => function () {
  const h = orig.apply(this, arguments);
  return qz$(() => {
    const T = document.createElement('div'); T.innerHTML = h;
    const pages = T.querySelector('.rt-pages'), gv = T.querySelector('.gv-qbtn'), map = T.querySelector('.rt-map');
    T.querySelectorAll('.rt-card, .cs-adv, .md-big').forEach(e => e.remove()); // chapitres, conseils
    // la route d'Augustine devient le dessin du grand voyage (un seul bloc, qui ouvre le grand voyage)
    if (gv && map) { map.classList.add('qz-route'); map.setAttribute('data-gvopen', '1'); const t = map.querySelector('.rt-k'); if (t) t.remove(); gv.after(map); }
    if (pages) { pages.classList.add('qz-pages'); T.appendChild(pages); }
    return T.innerHTML;
  }, h);
})(QM_HTML.hist);
// plus de « conseil du moment » au-dessus des onglets
if (typeof qtPageHTML === 'function') qtPageHTML = (orig => function () {
  const h = orig.apply(this, arguments);
  return qz$(() => { const T = document.createElement('div'); T.innerHTML = h; T.querySelectorAll('.cs-adv').forEach(e => e.remove()); return T.innerHTML; }, h);
})(qtPageHTML);
(() => { const st = document.createElement('style'); st.textContent = `
.qz-route{cursor:pointer;margin-top:-6px!important;border-top-left-radius:0!important;border-top-right-radius:0!important}
.qz-pages{margin-top:14px;text-align:center;font-size:12.5px;opacity:.85}
`; document.head.appendChild(st); })();
