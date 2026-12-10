// ================= v269 · DIX HABITS PAR RÉGION : LA FABRICATION SUIT L'EXPLORATION =================
// Le joueur (10/12) : « des items craftables facilement puis difficilement, où il faut des items de telle région, donc
// indirectement pour tel niveau ; une dizaine d'équipements par région, comme ça on peut choisir ».
// • Chaque région a 10 habits régionaux (« Écharpe · Provence »…) : 4 faciles, 4 moyens, 2 difficiles. Ingrédients :
//   les SPÉCIALITÉS de la région (on les rapporte de là-bas) + du fil. Leurs stats suivent le niveau du gardien de la
//   région : plus la région est loin, plus l'habit est fort. Les spécialités ont enfin une vraie utilité.
// • Atelier d'équipement : les habits régionaux se choisissent par région (pastilles) ; ceux d'une région pas encore
//   ouverte sont visibles (pour donner envie) mais leurs ingrédients manquent.
// • Fiche de région (grand voyage) : « 👕 Habits à fabriquer avec ses spécialités ».
// • Et : chaque récompense dit à quoi elle sert ; le gardien trop fort propose l'atelier et la boutique ; les outils de
//   l'ancien système (lampe frontale, boussole, canne à pêche…) ne sont plus vendus.
const rcx$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { console.error('habits régionaux', e); return d; } };
const RC_BASES = [['tete', 'bonnet', 'Bonnet'], ['tete', 'beret', 'Béret'], ['tete', 'chapeau', 'Chapeau'], ['tete', 'casquette', 'Casquette'], ['tete', 'fleurs', 'Couronne de fleurs'],
  ['cou', 'echarpe', 'Écharpe'], ['cou', 'foulard', 'Foulard'], ['cou', 'noeud', 'Nœud'], ['haut', 'pull', 'Pull'], ['haut', 'sweat', 'Sweat'], ['haut', 'tshirt', 'T-shirt'],
  ['dos', 'cape', 'Cape'], ['dos', 'sac', 'Sac à dos'], ['bas', 'jupe', 'Jupe'], ['bas', 'short', 'Short'], ['mains', 'gants', 'Gants'], ['mains', 'moufles', 'Moufles'],
  ['pieds', 'bottes', 'Bottes'], ['pieds', 'chaussettes', 'Chaussettes']];
const RC_BY = {}; // nom de l'habit → { rid, st }
const rcH = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function rcStats(name, P) {
  const o = { att: 0, def: 0, vit: 0, pv: 0 }, h = rcH(name), K = ['att', 'def', 'vit', 'pv'], a = K[h % 4], b = K[(h >> 3) % 4];
  const put = (s, n) => { o[s] += s === 'pv' ? Math.round(n * 2.5) : n; };
  if (a === b) put(a, P); else { const p1 = Math.ceil(P * 0.6); put(a, p1); put(b, P - p1); }
  return o;
}
// le niveau d'un gardien suit la distance depuis chez vous : ~6 pour les voisines, ~15 en Scandinavie, ~42 au Japon
moLv = function (id) {
  const R = RG[id]; if (!R || !R.anchor) return 4;
  const km = rcx$(() => kmBetween(homeObj(), { lon: R.anchor[0], lat: R.anchor[1] }), 0);
  return Math.max(4, Math.min(50, Math.round(4 + 46 * Math.pow(Math.min(1, km / 12000), 0.8))));
};
rcx$(() => REGIONS.forEach(R => {
  if (R.id === 'grand_large' || !R.res || !R.res.length) return;
  const res = R.res.map(x => Array.isArray(x) ? { id: x[0], name: x[1], cat: x[2], sub: x[3], rar: x[4] || 0, color: x[5] } : { id: x.id, name: x.name, cat: x.cat, sub: x.sub, rar: x.rar || x.rarity || 0, color: x.color });
  res.forEach(x => { ING['rs_' + x.id] = [[x.sub], x.name]; });
  const by = r => res.filter(x => x.rar >= r[0] && x.rar <= r[1]), pick = (L, i) => L.length ? L[i % L.length] : res[i % res.length];
  const lv = rcx$(() => moLv(R.id), 4), short = R.short || R.name;
  // 10 bases différentes, mélangées selon la région
  const B = RC_BASES.slice().sort((x, y) => rcH(R.id + x[2]) - rcH(R.id + y[2])).slice(0, 10);
  B.forEach((b, i) => {
    const tier = i < 4 ? 0 : i < 8 ? 1 : 2, mult = [0.7, 1, 1.4][tier], P = Math.max(3, Math.round((3 + lv * 0.9) * mult));
    const c0 = by([0, 0]), c1 = by([1, 1]), c2 = by([2, 4]);
    const ing = tier === 0 ? [['rs_' + pick(c0.length ? c0 : res, i).id, 2], ['tissu', 1]]
      : tier === 1 ? [['rs_' + pick(c1.length ? c1 : res, i).id, 1], ['rs_' + pick(c0.length ? c0 : res, i + 1).id, 2], ['tissu', 2]]
      : [['rs_' + pick(c2.length ? c2 : c1.length ? c1 : res, i).id, 1], ['rs_' + pick(c1.length ? c1 : res, i + 1).id, 2], ['tissu', 2]];
    const merged = []; ing.forEach(([k, n]) => { const e = merged.find(m => m[0] === k); if (e) e[1] += n; else merged.push([k, n]); });
    const name = `${b[2]} · ${short}`, col = (res[i % res.length] || {}).color || R.color || '#b08a5a';
    RC_BY[name] = { rid: R.id, st: rcStats(name, P), tier };
    RECIPES.push({ id: `rc_${R.id}_${i}`, kind: 'Vêtement', out: [name, 'v', b[0], [1, 2, 3][tier], b[1], col], ing: merged, coins: [10, 30, 80][tier], fu: 'rgc:' + R.id, rg: R.id });
  });
}));
// les stats d'un habit régional sont fixées par sa région (et non tirées au hasard du nom)
clothStats = (orig => function (it) { const b = it && RC_BY[String(it.name || '').replace(/ \(chef-d’œuvre\)$/, '')]; return b ? Object.assign({}, b.st) : orig.apply(this, arguments); })(clothStats);
// spécialité demandée : il faut LA spécialité (même sous-catégorie ne suffit pas)
ingExtra = (orig => function (key, i) { if (typeof key === 'string' && key.startsWith('rs_')) return !!(i && i.rid === key.slice(3)); return orig.apply(this, arguments); })(ingExtra);
// à l'atelier : on affiche les habits de la région choisie (pastilles)
let rcSel = null;
const rcOpenIds = () => rcx$(() => REGIONS.filter(R => R.id !== 'grand_large' && R.res && rcIsOpen(R.id)).map(R => R.id), []);
const rcCur = () => rcSel || rcx$(() => gvInfo().cur, rcOpenIds()[0]);
fuHas = (orig => function (id) { if (typeof id === 'string' && id.startsWith('rgc:')) return id.slice(4) === rcCur(); return orig.apply(this, arguments); })(fuHas);
hmStationHTML = (orig => function (R) {
  const h = orig.apply(this, arguments);
  if (!R || R.id !== 'couture') return h;
  return rcx$(() => {
    const cur = rcCur(), open = rcOpenIds(), nxt = rcx$(() => moAdj(gvInfo().cur).filter(id => !open.includes(id)).slice(0, 4), []);
    const chip = (id, lock) => `<button class="rc-chip${id === cur ? ' on' : ''}${lock ? ' lock' : ''}" data-rcrg="${id}">${rcx$(() => moIco(id), '')} ${esc(RG[id].short || RG[id].name)}${lock ? ' 🔒' : ''}</button>`;
    const bar = `<div class="rc-bar"><p class="rc-h">👕 Habits régionaux <small>avec les spécialités rapportées de la région</small></p><div class="rc-chips">${open.map(id => chip(id, 0)).join('')}${nxt.map(id => chip(id, 1)).join('')}</div>${!open.includes(cur) ? `<p class="rc-lock">🔒 ${esc(RG[cur].short || RG[cur].name)} n’est pas encore ouverte : battez le gardien pour y aller chercher ses spécialités.</p>` : ''}</div>`;
    const T = document.createElement('div'); T.innerHTML = h;
    const hh = [...T.querySelectorAll('h3.hm-h')].find(x => /Recettes/.test(x.textContent)); if (hh) hh.insertAdjacentHTML('beforebegin', bar);
    const grid = document.createElement('div'); grid.className = 'atl-g rc-g';
    T.querySelectorAll('.atl-r').forEach(row => { const nm = (row.querySelector('b') || {}).textContent, r = RECIPES.find(x => x.out[0] === nm); if (!r) return;
      if (!row.querySelector('.mn-st')) { const sm = row.querySelector('small'); if (sm) sm.insertAdjacentHTML('beforebegin', `<em class="mn-st">${clothTxt({ name: r.out[0], cat: 'v', rarity: r.out[3] })}</em>`); }
      if (r.rg) { row.classList.add('rc-row'); row.querySelector('.mn-st').insertAdjacentHTML('beforebegin', `<em class="rc-tier t${RC_BY[r.out[0]].tier}">${['facile', 'moyen', 'difficile'][RC_BY[r.out[0]].tier]}</em>`); grid.appendChild(row); } });
    const bb = T.querySelector('.rc-bar'); if (bb) bb.appendChild(grid);
    if (hh) hh.innerHTML = hh.innerHTML.replace('Recettes', 'Habits de base');
    return T.innerHTML;
  }, h);
})(hmStationHTML);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-rcrg]'); if (!b) return; ev.stopPropagation(); rcSel = b.dataset.rcrg; rcx$(() => renderPanel()); }, true);
// fiche de région : les habits qu'on y fabrique
moRegHTML = (orig => function (id) {
  const h = orig.apply(this, arguments);
  return rcx$(() => {
    const L = RECIPES.filter(r => r.rg === id); if (!L.length) return h;
    const best = L.slice().sort((a, b) => RC_BY[b.out[0]].tier - RC_BY[a.out[0]].tier).slice(0, 3);
    const li = `<li><b>👕 ${L.length} habits à fabriquer avec ses spécialités</b><small>${best.map(r => `${esc(r.out[0].split(' · ')[0])} ${clothTxt({ name: r.out[0], cat: 'v' })}`).join(' · ')}</small></li>`;
    return h.replace('<ul class="mo-why">', `<ul class="mo-why">${li}`);
  }, h);
})(moRegHTML);

// ---------- à quoi servent les récompenses ----------
const RC_USE = '🪙 → habits à la boutique · 💎 → familiers au Portail (90 💎 = un tirage ×10)';
obCardHTML = (orig => function () { return String(orig.apply(this, arguments)).replace(/(<span class="ob-rw">[^<]*<\/span>)/, `$1<small class="rc-use">${RC_USE}</small>`); })(obCardHTML);
zrHTML = (orig => function () { return String(orig.apply(this, arguments)).replace(/(<p class="zr-n">[^<]*)(<\/p>)/, `$1 ${RC_USE}.$2`); })(zrHTML);
// le gardien trop fort : des raccourcis pour devenir plus fort
moGuardHTML = (orig => function (cur) {
  const h = orig.apply(this, arguments);
  return /mo-vd (mid|ko)/.test(h) ? h.replace(/(<p class="mo-vd (?:mid|ko)">[^<]*<\/p>)/, `$1<div class="rc-go"><button class="btn cream sm" data-rcgo="atelier">👕 Fabriquer un habit</button><button class="btn cream sm" data-rcgo="boutique">🛍️ Acheter un habit</button></div>`) : h;
})(moGuardHTML);
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-rcgo]'); if (!b) return; ev.stopPropagation();
  rcx$(() => { $('modal').hidden = true; }); rcx$(() => gvClose());
  if (b.dataset.rcgo === 'atelier') { rcx$(() => { hmRoom = 'couture'; }); openSheet('village'); }
  else { openSheet('boutique'); rcx$(() => { bView = 'marche'; mkCat = 'mode'; mkView = 'acheter'; }); }
  rcx$(() => renderPanel());
}, true);
// ---------- les outils de l'ancien système ne sont plus vendus ----------
rcx$(() => { for (let i = BQ_CAT.length - 1; i >= 0; i--) if (BQ_CAT[i].k === 't') BQ_CAT.splice(i, 1); });

(() => { const st = document.createElement('style'); st.textContent = `
.rc-g{margin-top:8px}.rc-bar{margin:10px 0 4px;padding:8px 10px;border-radius:14px;background:#fff6dc;border:2px solid #e6c97a}
.rc-h{margin:0 0 6px;font:800 14px var(--display)}.rc-h small{font:600 11.5px var(--body,inherit);color:var(--ink2)}
.rc-chips{display:flex;flex-wrap:wrap;gap:5px}.rc-chip{border:2px solid #d8c9ab;background:#fff;border-radius:999px;padding:4px 10px;font:800 12px var(--display);cursor:pointer}
.rc-chip.on{background:#4a3528;color:#fff;border-color:#4a3528}.rc-chip.lock{opacity:.7;border-style:dashed}
.rc-lock{margin:6px 0 0;font-size:12px;font-weight:700;color:#8a5a1e}
.rc-tier{display:inline-block;font-style:normal;font:800 10.5px var(--display);border-radius:8px;padding:1px 6px;margin-top:2px}.rc-tier.t0{background:#e3f5e4;color:#2b7a44}.rc-tier.t1{background:#fff1c9;color:#8a6300}.rc-tier.t2{background:#fde3e1;color:#a8323a}
.rc-use{display:block;font-size:11px;color:var(--ink2);margin-top:2px}
.rc-go{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
`; document.head.appendChild(st); })();
window.__rc = { n: () => RECIPES.filter(r => r.rg).length, ex: id => RECIPES.filter(r => r.rg === (id || 'ara')).map(r => r.out[0] + ' ' + clothTxt({ name: r.out[0], cat: 'v' }) + ' ' + r.ing.map(x => x.join('×')).join(',')) };
// v271 · au Marché mondial, chaque habit à vendre affiche ses stats (on sait ce qu'on achète)
if (typeof mkRowBuy === 'function') mkRowBuy = (orig => function (l) {
  const h = orig.apply(this, arguments);
  return rcx$(() => (l && l.data && l.data.cat === 'v') ? h.replace(/(<b class="mk-t">[\s\S]*?<\/b>)/, `$1<span class="mk-cst">${clothTxt(l.data)}</span>`) : h, h);
})(mkRowBuy);
(() => { const st = document.createElement('style'); st.textContent = `.mk-cst{display:block;font:800 12px var(--display);color:#2b8a4a}`; document.head.appendChild(st); })();
