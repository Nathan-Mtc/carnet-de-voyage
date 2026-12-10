// ================= v260 · LE CARNET D'OBJECTIFS ET LES BADGES =================
// Le joueur : « on voit une carte, ok, mais on fait quoi, pourquoi ? » → (09/12, « vas-y, fais »)
// • Le carnet d'Augustine = UN prochain objectif à la fois, clair, avec sa récompense ; accompli → on la récupère et
//   le suivant apparaît. Il vit dans Quêtes › Histoire (en haut) ; pas d'encadré sur la carte, juste un petit point
//   sur le bouton Quêtes et un message quand un objectif est accompli.
// • Les badges 🏅 (comme les arènes de Pokémon) : un par gardien de passage battu (frontières à terrain : forêt de
//   Brocéliande, Marais poitevin, Alpes…). L'écran montre la collection, les badges manquants en silhouette.
// État : S.obj = { got: { id: date }, seen: { id: 1 } }.
const ob$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
const obS = () => { if (!S.obj || typeof S.obj !== 'object') S.obj = { got: {}, seen: {} }; S.obj.got = S.obj.got || {}; S.obj.seen = S.obj.seen || {}; return S.obj; };
const obComps = () => Object.keys(S.comps || {}).filter(k => CHARS[k]);
const obMaxLv = () => Math.max(1, ...obComps().map(k => ob$(() => S.prog[k].lvl, 1)));
const obHasTy = t => obComps().some(k => ob$(() => tyOf(k), '') === t);
const obTamed = () => Object.values(ob$(() => habSt().got, {})).reduce((a, n) => a + (n || 0), 0);
const obGd = p => Object.keys(ob$(() => gdS(), {})).filter(x => x.startsWith(p)).length;
const obWorn = () => obComps().some(k => ob$(() => usWornItems(k).length, 0) > 0);
const obNew = () => Object.keys(ob$(() => stxS().v, {})).length;
const obTamp = () => ob$(() => zrCount(regionAt(homeObj().lon, homeObj().lat)), 0);
// les badges : un par passage gardé (frontière non libre)
const OB_TER = { montagne: '⛰️', mer: '🌊', ocean: '🌊', riviere: '🏞️', marais: '🪷', foret: '🌲', jungle: '🌴', desert: '🏜️', froid: '❄️', glace: '❄️', campagne: '🌾', route: '🛣️' };
let obBadges = () => ob$(() => PS_EDGES.filter(E => E[2] !== 'libre').map(E => ({ key: 'tv:' + psKey(E), E, nm: E[3] || `${RG[E[0]].short || RG[E[0]].name} → ${RG[E[1]].short || RG[E[1]].name}`, ico: OB_TER[E[2]] || '🏅' })), []);
let obBadgeN = () => obBadges().filter(b => gdBeat(b.key)).length;

// la liste, dans l'ordre : [id, texte, comment faire, test, récompense { c: pièces, p: pierres d'étoile }]
const OB = [
  ['trip1', 'Faire un premier voyage', 'Touchez un lieu sur la carte, puis « Partir ».', () => (S.stats.trips || 0) >= 1, { c: 50 }],
  ['feed1', 'Nourrir un familier', 'Touchez son portrait en haut, puis un plat dans « Nourrir ».', () => (S.stats.fed || 0) >= 1, { c: 50 }],
  ['tame1', 'Apprivoiser un familier sauvage', 'Au retour d’un voyage, un sauvage peut apparaître : affaiblissez-le, puis « Apprivoiser ».', () => obTamed() >= 1, { c: 100, p: 10 }],
  ['wear1', 'Habiller un familier', 'Touchez son portrait, puis un emplacement de la penderie : chaque habit donne des stats.', () => obWorn(), { c: 80 }],
  ['new5', 'Découvrir 5 lieux nouveaux', 'Un lieu jamais visité rapporte deux fois plus d’expérience.', () => obNew() >= 5, { c: 100 }],
  ['lv5', 'Monter un familier au niveau 5', 'Les voyages et les plats donnent de l’expérience.', () => obMaxLv() >= 5, { c: 120, p: 10 }],
  ['nature', 'Avoir un familier 🌿 Nature', 'Ils vivent dans les parcs, les forêts et les champs.', () => obHasTy('nature'), { c: 120 }],
  ['ld1', 'Battre le gardien d’un défi', 'Les lieux à cadenas sont gardés par un familier : « Affronter ».', () => obGd('ld:') >= 1, { c: 150, p: 10 }],
  ['trio', 'Avoir un familier 🏘️ Ville, 🌿 Nature et 💧 Eau', 'Chaque type ouvre d’autres lieux de la carte.', () => obHasTy('ville') && obHasTy('nature') && obHasTy('eau'), { c: 150 }],
  ['lv10', 'Monter un familier au niveau 10', 'Plus de niveau = plus d’énergie, donc des voyages plus lointains.', () => obMaxLv() >= 10, { c: 200, p: 10 }],
  ['tamp', 'Remplir le carnet de votre région (14 tampons)', 'Quêtes › Carnet de région : chaque tampon est un petit défi.', () => obTamp() >= 14, { c: 200 }],
  ['badge1', 'Gagner votre premier badge 🏅', 'Remplissez le carnet de votre région (14 tampons), puis battez son gardien (Quêtes › Le grand voyage).', () => obBadgeN() >= 1, { c: 300, p: 30 }],
  ['tame5', 'Apprivoiser 5 familiers', 'Chaque lieu a ses habitants : regardez « À trouver ici ».', () => obTamed() >= 5, { c: 200 }],
  ['lv15', 'Monter un familier au niveau 15', 'Au niveau 15, les familiers 💧 nagent dans les grands fleuves, les ⛰️ grimpent les sommets de 1 500 m.', () => obMaxLv() >= 15, { c: 300, p: 20 }],
  ['ld3', 'Battre 3 gardiens de défi', 'Les défis ★★★ sont gardés par des familiers de niveau 22.', () => obGd('ld:') >= 3, { c: 300 }],
  ['badge3', 'Gagner 3 badges 🏅', 'Chaque gardien battu ouvre les régions voisines.', () => obBadgeN() >= 3, { c: 500, p: 30 }],
  ['tame15', 'Apprivoiser 15 familiers', 'Les plus rares vivent loin de chez vous.', () => obTamed() >= 15, { c: 400 }],
  ['lv30', 'Monter un familier au niveau 30', 'Au niveau 30 : la mer, les sommets de 3 000 m, les glaciers.', () => obMaxLv() >= 30, { c: 600, p: 50 }],
  ['badge6', 'Gagner 6 badges 🏅', 'Le monde entier vous attend.', () => obBadgeN() >= 6, { c: 800, p: 50 }],
  ['lv50', 'Monter un familier au niveau 50', 'Le sommet du chemin !', () => obMaxLv() >= 50, { c: 1500, p: 100 }],
];
const obCur = () => OB.find(o => !obS().got[o[0]]) || null;
const obRwTxt = r => [r.c ? `${r.c} 🪙` : '', r.p ? `${r.p} 💎 pierres d’étoile` : ''].filter(Boolean).join(' + ');
function obClaim() {
  const o = obCur(); if (!o || !ob$(o[3], false)) return;
  obS().got[o[0]] = Date.now(); const r = o[4] || {};
  if (r.c) S.coins = (S.coins || 0) + r.c;
  if (r.p) ob$(() => ecoAddTickets(r.p, 'objectif'));
  save(); ob$(() => renderTop()); ob$(() => confetti(false)); try { sfx('pop'); } catch (e) {}
  toast(`📒 « ${o[1]} » : +${obRwTxt(r)}`);
  obDot(); ob$(() => { const m = $('modal'); if (m && !m.hidden && m.querySelector('.ob-card')) m.querySelector('.ob-card').outerHTML = obCardHTML(); });
}
function obCardHTML() {
  const o = obCur(), n = Object.keys(obS().got).length;
  if (!o) return `<div class="ob-card done"><b>📒 Tous les objectifs sont accomplis !</b><small>Bravo, grand voyageur.</small></div>`;
  const ok = ob$(o[3], false);
  return `<div class="ob-card${ok ? ' ok' : ''}"><div class="ob-top"><span>📒 Prochain objectif</span><em>${n + 1} / ${OB.length}</em></div>
  <b class="ob-t">${ok ? '✅ ' : ''}${o[1]}</b><small class="ob-h">${ok ? 'Accompli ! Récupérez votre récompense.' : o[2]}</small>
  <div class="ob-bot"><span class="ob-rw">🎁 ${obRwTxt(o[4] || {})}</span>${ok ? '<button class="btn green" data-obclaim="1">Récupérer</button>' : ''}</div>
  <button class="ob-bdg" data-obbadges="1"><span>🏅</span><span><b>Mes badges</b><small>${obBadgeN()} / ${obBadges().length}</small></span><i>›</i></button></div>`;
}
let obBadgesHTML = function () {
  const B = obBadges(), n = B.filter(b => gdBeat(b.key)).length;
  return `<div class="ob-bw"><h2>Mes badges</h2><p class="small">Un badge pour chaque gardien de passage battu : en gris, ceux qui restent. ${n} / ${B.length}</p>
  <div class="ob-grid">${B.map(b => { const got = gdBeat(b.key); return `<div class="ob-b${got ? ' got' : ''}"><span>${b.ico}</span><small>${esc(b.nm)}</small></div>`; }).join('')}</div>
  <p class="small ob-tip">Les passages sont les icônes au bord des régions, sur la carte « Monde ».</p>
  <div class="cp-acts"><button class="btn green" data-closemodal="1">Fermer</button></div></div>`;
};
// dans Quêtes › Histoire, tout en haut
if (typeof QM_HTML !== 'undefined' && QM_HTML.hist) QM_HTML.hist = (orig => function () { return obCardHTML() + orig.apply(this, arguments); })(QM_HTML.hist);
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-obclaim],[data-obbadges]'); if (!t) return; ev.stopPropagation();
  if (t.dataset.obclaim) obClaim(); else showModal(obBadgesHTML());
}, true);
// un point sur le bouton Quêtes quand un objectif est accompli ; un message la première fois
function obDot() {
  const o = obCur(), ok = !!(o && ob$(o[3], false));
  document.querySelectorAll('.qt-mb').forEach(b => b.classList.toggle('ob-dot', ok));
  if (ok && !obS().seen[o[0]] && !ob$(() => tuOn(), false)) { obS().seen[o[0]] = 1; save(); setTimeout(() => toast(`📒 Objectif accompli : « ${o[1]} » ! Récompense dans Quêtes.`), 1200); }
}
setInterval(() => { if (!document.hidden) ob$(obDot); }, 4000);
GAME.on('trip:return', () => setTimeout(() => ob$(obDot), 1500));
// les joueurs déjà avancés : les objectifs déjà remplis au premier lancement sont simplement à récupérer, un par un

(() => { const st = document.createElement('style'); st.textContent = `
.ob-card{margin:0 0 12px;padding:10px 12px;border-radius:18px;border:2.5px solid var(--ink,#4a3528);background:#fffaf0;display:flex;flex-direction:column;gap:4px;box-shadow:0 3px 0 var(--ink,#4a3528)}
.ob-card.ok{background:#eef8ec;border-color:#3f9a55}.ob-card.done{align-items:center;text-align:center}
.ob-top{display:flex;justify-content:space-between;font:800 11.5px var(--display);letter-spacing:.05em;text-transform:uppercase;color:var(--ink2)}.ob-top em{font-style:normal}
.ob-t{font:800 16px var(--display)}.ob-h{font-size:13px;color:var(--ink2);line-height:1.35}
.ob-bot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px}.ob-rw{font:800 13px var(--display);color:#9a6a00}.ob-bot .btn{padding:6px 14px}
.ob-bdg{display:flex;align-items:center;gap:8px;margin-top:6px;border:2px solid #e6c97a;background:#fff6dc;border-radius:14px;padding:6px 10px;cursor:pointer;text-align:left}
.ob-bdg>span:first-child{font-size:22px}.ob-bdg>span:nth-child(2){flex:1;display:flex;flex-direction:column}.ob-bdg b{font:800 14px var(--display)}.ob-bdg small{font-size:12px;color:var(--ink2);font-weight:700}.ob-bdg i{font-style:normal;font-weight:800}
.ob-bw{display:flex;flex-direction:column;gap:8px}.ob-bw h2{margin:0;text-align:center}.ob-bw>p{margin:0;text-align:center}
.ob-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:55vh;overflow:auto}
.ob-b{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 3px;border-radius:14px;border:2px dashed #d8c9ab;background:#f6f1e6}
.ob-b span{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 20px var(--display);background:#ebe3d3;color:#b9a98d}
.ob-b span{filter:grayscale(1);opacity:.45}.ob-b.got span{filter:none;opacity:1}.ob-b small{font:800 9.5px var(--display);text-align:center;color:#a89878;line-height:1.15}
.ob-b.got{border:2px solid #e6b422;background:#fff6dc}.ob-b.got span{background:radial-gradient(circle at 35% 30%,#fff5c4,#f2c12e);box-shadow:0 0 0 3px #fff, 0 0 0 5px #e6b422}.ob-b.got small{color:var(--ink)}
.ob-tip{text-align:center}
.ob-dot{position:relative}.ob-dot::after{content:'';position:absolute;top:2px;right:2px;width:13px;height:13px;border-radius:50%;background:#3f9a55;border:2px solid #fff;animation:obp 1.4s ease-in-out infinite}
@keyframes obp{50%{transform:scale(1.25)}}
`; document.head.appendChild(st); })();
window.__ob = { cur: () => { const o = obCur(); return o && o[0] + ' ' + ob$(o[3], false); }, badges: () => showModal(obBadgesHTML()), card: obCardHTML, claim: obClaim };
