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
window.__rc = { all: () => { REGIONS.forEach(R => { rcSt().open = rcSt().open || {}; rcSt().open[R.id] = 1; gdS()["rg:" + R.id] = 1; }); return "ok"; }, n: () => RECIPES.filter(r => r.rg).length, ex: id => RECIPES.filter(r => r.rg === (id || 'ara')).map(r => r.out[0] + ' ' + clothTxt({ name: r.out[0], cat: 'v' }) + ' ' + r.ing.map(x => x.join('×')).join(',')) };
// v271 · au Marché mondial, chaque habit à vendre affiche ses stats (on sait ce qu'on achète)
if (typeof mkRowBuy === 'function') mkRowBuy = (orig => function (l) {
  const h = orig.apply(this, arguments);
  return rcx$(() => (l && l.data && l.data.cat === 'v') ? h.replace(/(<b class="mk-t">[\s\S]*?<\/b>)/, `$1<span class="mk-cst">${clothTxt(l.data)}</span>`) : h, h);
})(mkRowBuy);
(() => { const st = document.createElement('style'); st.textContent = `.mk-cst{display:block;font:800 12px var(--display);color:#2b8a4a}`; document.head.appendChild(st); })();

// ---------- v272 · l'atelier d'équipement trié (De base / Régionaux, et par partie du corps) ----------
// Le joueur : « je scrolle trop, il faut catégoriser les habits dans la couture ».
let rcTab = 'reg', rcSlot = 'all';
const RC_SLOTS = [['all', 'Tout'], ['tete', '🧢 Tête'], ['cou', '🧣 Cou'], ['haut', '👕 Haut'], ['dos', '🎒 Dos'], ['bas', '👖 Bas'], ['mains', '🧤 Mains'], ['pieds', '🥾 Pieds']];
hmStationHTML = (orig => function (R) {
  const h = orig.apply(this, arguments);
  if (!R || R.id !== 'couture') return h;
  return rcx$(() => {
    const T = document.createElement('div'); T.innerHTML = h;
    const bar = T.querySelector('.rc-bar'), hh = [...T.querySelectorAll('h3.hm-h')].find(x => /Habits de base/.test(x.textContent)), base = hh && hh.nextElementSibling;
    // filtre par partie du corps
    T.querySelectorAll('.atl-r').forEach(row => { const r = RECIPES.find(x => x.out[0] === (row.querySelector('b') || {}).textContent); if (r && rcSlot !== 'all' && r.out[2] !== rcSlot) row.remove(); });
    if (rcTab === 'reg') { if (hh) hh.remove(); if (base) base.remove(); } else if (bar) bar.remove();
    const tabs = `<div class="rc-slots">${RC_SLOTS.map(([id, nm]) => `<button class="${rcSlot === id ? 'on' : ''}" data-rcslot="${id}">${nm}</button>`).join('')}</div>`;
    const anchor = T.querySelector('.rc-bar') || T.querySelector('h3.hm-h:not(:first-of-type)') || [...T.querySelectorAll('.atl-g')].pop();
    if (anchor) anchor.insertAdjacentHTML('beforebegin', tabs);
    T.querySelectorAll('.atl-g').forEach(g => { if (!g.querySelector('.atl-r') && g.closest('.rc-bar, .atl') && !g.classList.contains('atl-q')) g.insertAdjacentHTML('beforeend', '<p class="hm-none">Rien pour cette partie du corps ici.</p>'); });
    return T.innerHTML;
  }, h);
})(hmStationHTML);
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-rctab],[data-rcslot]'); if (!b) return; ev.stopPropagation(); if (b.dataset.rctab) rcTab = b.dataset.rctab; else rcSlot = b.dataset.rcslot; rcx$(() => renderPanel()); }, true);

// ---------- v272 · plus d'artisan à affecter : un habitant atypique tient chaque pièce ----------
// Le joueur : « on enlève le fait de devoir choisir un familier qui reste pour faire quelque chose (plantation, cuisine,
// herboristerie, équipement, éclore…), ça sert à rien ; on met plutôt un familier du jeu avec un physique atypique du lieu ».
const RC_KEEP = {
  jardin: ['radis', 'Radis la taupe jardinière', 'Elle bêche, arrose et chantonne aux radis.'],
  cuisine: ['quenelle', 'Quenelle le porcelet cuisinier', 'Toque de travers, il goûte tout deux fois.'],
  herbo: ['elixir', 'Élixir le chat-luciole', 'Il brille doucement au-dessus des bocaux d’herbes.'],
  couture: ['pouzzolane', 'Pouzzolane le dragonnet de lave', 'Il coud à l’aiguille et forge au souffle : fil et enclume, c’est lui.'],
  forge: ['pouzzolane', 'Pouzzolane le dragonnet de lave', 'Il coud à l’aiguille et forge au souffle.'],
  nurserie: ['brume', 'Brume le bébé cygne', 'Elle couve les œufs avec une patience d’ange.'],
  observ: ['grimoire', 'Grimoire la petite chouette savante', 'Elle compte les étoiles et ne se trompe jamais.'],
};
rcx$(() => HM_ROOMS.forEach(R => { if (R.j) { R.j0 = R.j; R.j = null; } }));
rcx$(() => { const F = fwState(); if (F && F.job) Object.keys(F.job).forEach(k => { F.job[k] = 'repos'; }); });
hmWorkHTML = function (R) {
  const K = R && RC_KEEP[R.id]; if (!K) return '';
  return `<div class="rc-keep"><span>${rcx$(() => habArt(K[0], 'content'), '')}</span><div><small>Tient la pièce</small><b>${esc(K[1])}</b><em>${esc(K[2])}</em></div></div>`;
};
(() => { const st = document.createElement('style'); st.textContent = `
.rc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0 6px}.rc-tabs button{border:2.5px solid var(--ink,#4a3528);border-radius:14px;background:#fff;padding:7px 4px;font:800 13px var(--display);cursor:pointer}.rc-tabs button.on{background:#4a3528;color:#fff}
.rc-slots{display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;margin-bottom:4px;scrollbar-width:none}.rc-slots button{flex:none;border:2px solid #d8c9ab;background:#fffaf0;border-radius:999px;padding:4px 10px;font:800 12px var(--display);cursor:pointer}.rc-slots button.on{background:#f2b32e;border-color:#c98a1a}
.rc-keep{display:flex;align-items:center;gap:10px;margin:8px 0;padding:8px 10px;border-radius:16px;background:#fff6dc;border:2.5px solid #e6c97a}
.rc-keep>span{width:72px;height:72px;flex:none}.rc-keep>span svg{width:100%;height:100%}.rc-keep>div{display:flex;flex-direction:column}.rc-keep small{font:800 11px var(--display);color:#9a6a00;text-transform:uppercase;letter-spacing:.05em}.rc-keep b{font:800 15px var(--display)}.rc-keep em{font-style:normal;font-size:12.5px;color:var(--ink2)}
`; document.head.appendChild(st); })();
// l'habitant s'affiche en haut de chaque pièce qui fabrique
hmStationHTML = (orig => function (R) { const h = orig.apply(this, arguments); return R && RC_KEEP[R.id] && !/rc-keep/.test(h) ? hmWorkHTML(R) + h : h; })(hmStationHTML);

// v273 · « les habits de base, passé quelques frontières, ça ne sert plus à rien » : ils sont retirés. Les matériaux
// communs (fil, laine, feuilles, plumes, coquillages, cristal) entrent dans les recettes des régions, à la place du fil seul.
rcx$(() => {
  for (let i = RECIPES.length - 1; i >= 0; i--) if (RECIPES[i].kind === 'Vêtement' && !RECIPES[i].rg) RECIPES.splice(i, 1);
  const M = [['tissu', 'laine', 'feuille'], ['plume', 'coquillage', 'laine'], ['cristal', 'plume', 'coquillage']].map(L => L.filter(k => ING[k]));
  RECIPES.forEach(r => { if (!r.rg) return; const t = RC_BY[r.out[0]].tier, i = +r.id.split('_').pop(); const m = M[t][i % M[t].length] || 'tissu'; r.ing = r.ing.map(([k, n]) => [k === 'tissu' ? m : k, n]); });
});
rcTab = 'reg';

// v274 · « si à la fin on a tout exploré, l'affichage va buguer ? » : l'arbre ne montre plus seulement les régions
// fermées, mais celles dont il manque le badge (fermées d'abord) ; s'il n'y a plus rien autour, les plus proches qui
// restent ; tout fini : la fête du tour du monde. Les pastilles de région de l'atelier défilent sur une ligne.
moTreeHTML = (orig => function (cur, open) {
  const regs = moRegs(), left = regs.filter(R => !moBeat(R.id));
  if (!left.length) return `<div class="mo-end"><span>🎉</span><b>Tour du monde terminé !</b><small>Les ${regs.length} badges sont à vous. Augustine vous attend, quelque part, avec une tasse de thé et mille histoires à écouter.</small></div>`;
  const near = moAdj(cur).filter(id => !moBeat(id));
  if (near.length && moAdj(cur).some(id => !rcx$(() => rcIsOpen(id), false))) return orig.apply(this, arguments);
  // plus de région fermée autour : on montre les régions sans badge, les plus proches d'abord
  const a = RG[cur] && RG[cur].anchor ? { lon: RG[cur].anchor[0], lat: RG[cur].anchor[1] } : homeObj();
  const L = left.map(R => R.id).filter(id => id !== cur).sort((x, y) => kmBetween(a, { lon: RG[x].anchor[0], lat: RG[x].anchor[1] }) - kmBetween(a, { lon: RG[y].anchor[0], lat: RG[y].anchor[1] })).slice(0, 6);
  return `<p class="mo-tip">Il vous reste ${left.length} badge${left.length > 1 ? 's' : ''} à gagner. Les plus proches :</p><div class="mo-left">${L.map(id => `<button class="mo-tn2" data-moreg="${id}"><span>${moIco(id)}</span><b>${esc(moNm(id))}</b><small>gardien niv. ${moLv(id)}</small></button>`).join('')}</div>`;
})(moTreeHTML);
(() => { const st = document.createElement('style'); st.textContent = `
.mo-end{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:16px;border-radius:18px;background:linear-gradient(135deg,#fff6cf,#ffe0ef);border:3px solid #e6b422}
.mo-end span{font-size:44px}.mo-end b{font:800 20px var(--display)}.mo-end small{font-size:13px;color:var(--ink2);line-height:1.4}
.mo-left{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.mo-tn2{display:flex;flex-direction:column;align-items:center;gap:1px;border:2.5px solid #e0cfa8;background:#fffaf0;border-radius:14px;padding:6px 3px;cursor:pointer}
.mo-tn2 span{font-size:24px}.mo-tn2 b{font:800 12px var(--display);text-align:center}.mo-tn2 small{font-size:10.5px;color:var(--ink2)}
.rc-chips{flex-wrap:nowrap!important;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.rc-chip{flex:none}
`; document.head.appendChild(st); })();

// ---------- v275 · les habitants des pièces : des personnages NOUVEAUX, qu'on voit travailler dans la pièce ----------
// Le joueur : « je ne vois pas les familiers coudre ou être au jardin, on dit juste qu'il est là ; innove un minimum,
// ne reprends pas d'autres familiers existants ailleurs dans le jeu, ni les gardiens ».
// Six habitants inventés pour le Foyer (aucun n'existe ailleurs) ; chacun est dessiné dans sa pièce, avec un petit geste animé.
const RC_O = 'stroke="#4a3528" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const RC_FACE = (x, y, s = 1) => `<circle cx="${x - 9 * s}" cy="${y}" r="${3.2 * s}" fill="#2b1d14"/><circle cx="${x + 9 * s}" cy="${y}" r="${3.2 * s}" fill="#2b1d14"/><circle cx="${x - 8 * s}" cy="${y - 1.2 * s}" r="${1 * s}" fill="#fff"/><circle cx="${x + 10 * s}" cy="${y - 1.2 * s}" r="${1 * s}" fill="#fff"/><ellipse cx="${x - 15 * s}" cy="${y + 6 * s}" rx="${4.5 * s}" ry="${2.6 * s}" fill="#f4a3a8" opacity=".7"/><ellipse cx="${x + 15 * s}" cy="${y + 6 * s}" rx="${4.5 * s}" ry="${2.6 * s}" fill="#f4a3a8" opacity=".7"/>`;
const RC_ART = {
  // Binette, le wombat jardinier : chapeau de paille, arrosoir qui verse
  jardin: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="40" ry="5" fill="#000" opacity=".12"/>
    <path d="M20 108 Q18 66 52 58 Q86 54 92 84 Q96 108 80 110 Z" fill="#a9825e" ${RC_O}/><circle cx="34" cy="50" r="8" fill="#a9825e" ${RC_O}/><circle cx="74" cy="48" r="8" fill="#a9825e" ${RC_O}/>
    <ellipse cx="54" cy="66" rx="30" ry="24" fill="#b99168" ${RC_O}/><ellipse cx="54" cy="76" rx="11" ry="7" fill="#e8d2b4" ${RC_O}/><ellipse cx="54" cy="72" rx="5" ry="3.4" fill="#4a3528"/>${RC_FACE(54, 62, 0.9)}
    <ellipse cx="54" cy="44" rx="34" ry="7" fill="#f2cf6b" ${RC_O}/><path d="M36 44 Q38 26 54 25 Q70 26 72 44" fill="#f2cf6b" ${RC_O}/><path d="M37 40 H71" stroke="#e07a5f" stroke-width="5"/>
    <g class="rc-pour"><path d="M84 80 H104 L102 98 H86 Z" fill="#7fb6d6" ${RC_O}/><path d="M104 84 L114 76" ${RC_O} fill="none"/><path d="M84 84 Q76 88 84 94" fill="none" ${RC_O}/>
    <circle class="rc-drop" cx="114" cy="84" r="2.4" fill="#5aa9e6"/><circle class="rc-drop d2" cx="113" cy="90" r="2" fill="#5aa9e6"/></g>
    <path d="M110 110 Q110 100 104 96 M110 104 Q116 98 118 100" fill="none" stroke="#4caf50" stroke-width="3" stroke-linecap="round"/></svg>`,
  // Tambouille, l'ornithorynque cuisinier : toque, marmite qui fume, cuillère qui tourne
  cuisine: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="40" ry="5" fill="#000" opacity=".12"/>
    <path d="M18 108 Q16 70 46 64 Q76 60 82 90 Q84 110 66 110 Z" fill="#8f6a4e" ${RC_O}/><path d="M60 108 Q74 114 84 104" fill="#7a5a42" ${RC_O}/>
    <ellipse cx="46" cy="62" rx="24" ry="21" fill="#9a7457" ${RC_O}/><path d="M40 74 Q46 92 66 88 Q74 84 66 76 Q56 72 40 74Z" fill="#5c4a3d" ${RC_O}/>${RC_FACE(44, 58, 0.85)}
    <path d="M28 42 Q20 22 36 22 Q40 10 52 16 Q64 10 66 24 Q78 26 68 42 Z" fill="#fff" ${RC_O}/><path d="M30 42 H66" ${RC_O}/>
    <path d="M70 86 H112 V104 Q112 110 106 110 H76 Q70 110 70 104 Z" fill="#6b7d8c" ${RC_O}/><path d="M66 86 H116" ${RC_O}/>
    <g class="rc-steam"><path d="M82 78 Q78 70 84 64 Q90 58 86 50" fill="none" stroke="#fff" stroke-width="3" opacity=".9" stroke-linecap="round"/><path d="M98 78 Q94 70 100 64 Q106 58 102 50" fill="none" stroke="#fff" stroke-width="3" opacity=".9" stroke-linecap="round"/></g>
    <g class="rc-stir"><path d="M92 88 L80 60" stroke="#c9a06a" stroke-width="4" stroke-linecap="round"/></g></svg>`,
  // Sureau, le tamanoir herboriste : long museau, mortier et pilon qui pile
  herbo: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="40" ry="5" fill="#000" opacity=".12"/>
    <path d="M14 108 Q14 72 44 68 Q74 66 78 96 Q80 110 62 110 Z" fill="#8c8a83" ${RC_O}/><path d="M26 76 Q44 92 70 82" fill="none" stroke="#3b3a36" stroke-width="7" stroke-linecap="round"/><path d="M26 76 Q44 92 70 82" fill="none" stroke="#f3efe4" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 58 Q40 40 58 46 Q78 50 98 64 Q102 68 96 70 Q76 70 58 72 Q34 74 30 58Z" fill="#a3a097" ${RC_O}/><circle cx="34" cy="46" r="7" fill="#a3a097" ${RC_O}/>
    <circle cx="50" cy="56" r="3.2" fill="#2b1d14"/><circle cx="51" cy="55" r="1" fill="#fff"/><ellipse cx="46" cy="64" rx="4.5" ry="2.6" fill="#f4a3a8" opacity=".7"/>
    <path d="M44 40 Q52 30 62 36" fill="none" stroke="#6aa84f" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="35" rx="6" ry="3.5" fill="#8bc34a" ${RC_O} transform="rotate(-20 62 35)"/>
    <path d="M78 92 H112 Q110 110 95 110 Q80 110 78 92Z" fill="#d9c7a8" ${RC_O}/><path d="M86 92 Q90 86 96 92 Q100 86 104 92" fill="#7cb342" stroke="#4a3528" stroke-width="2"/>
    <g class="rc-pound"><path d="M100 90 L110 62" stroke="#a87a50" stroke-width="7" stroke-linecap="round"/><path d="M100 90 L110 62" stroke="#4a3528" stroke-width="1.5" opacity=".4"/></g></svg>`,
  // Fifrelin, le pangolin couturier-forgeron : écailles, petit marteau sur l'enclume, bobine de fil
  couture: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="42" ry="5" fill="#000" opacity=".12"/>
    <path d="M14 108 Q12 62 48 58 Q82 56 84 92 Q86 110 64 110 Z" fill="#c98f5e" ${RC_O}/>
    <path d="M22 96 Q30 86 38 96 M36 90 Q44 80 52 90 M50 86 Q58 76 66 86 M30 80 Q38 70 46 80 M44 74 Q52 64 60 74 M58 80 Q66 70 74 80" fill="none" stroke="#8a5a2e" stroke-width="2.5"/>
    <ellipse cx="44" cy="58" rx="22" ry="18" fill="#e0b48a" ${RC_O}/><path d="M60 62 Q72 64 74 70 Q66 72 58 68Z" fill="#e0b48a" ${RC_O}/>${RC_FACE(42, 56, 0.85)}
    <path d="M28 44 Q30 30 44 36 Q56 28 60 44" fill="#c98f5e" ${RC_O}/>
    <path d="M84 96 H114 L108 104 H90 Z" fill="#5b6470" ${RC_O}/><path d="M80 90 H116 Q114 96 108 96 H88 Q82 96 80 90Z" fill="#7a8592" ${RC_O}/>
    <g class="rc-ham"><path d="M74 72 L96 84" stroke="#a87a50" stroke-width="5" stroke-linecap="round"/><rect x="92" y="76" width="12" height="10" rx="2" fill="#6b7d8c" ${RC_O} transform="rotate(28 98 81)"/></g>
    <circle class="rc-spark" cx="100" cy="88" r="2.5" fill="#ffd23f"/>
    <rect x="18" y="98" width="14" height="12" rx="2" fill="#e57373" ${RC_O}/><path d="M32 102 Q44 96 52 104" fill="none" stroke="#e57373" stroke-width="2"/></svg>`,
  // Plumetis, la poule soie : boule de duvet, couve un nid où un œuf gigote
  nurserie: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="40" ry="5" fill="#000" opacity=".12"/>
    <path d="M22 104 Q60 118 98 104 Q96 92 60 92 Q24 92 22 104Z" fill="#c9a06a" ${RC_O}/><path d="M28 100 L40 96 M50 104 L62 98 M74 102 L86 96" stroke="#8a6a40" stroke-width="2.5"/>
    <g class="rc-egg"><ellipse cx="88" cy="94" rx="9" ry="11" fill="#fff6e8" ${RC_O}/><path d="M82 92 L86 96 L90 92 L94 96" fill="none" stroke="#e6c97a" stroke-width="2"/></g>
    <path d="M28 92 Q20 70 34 62 Q30 44 50 44 Q56 30 70 40 Q88 38 86 58 Q100 68 88 90 Q60 100 28 92Z" fill="#fdfbf6" ${RC_O}/>
    <circle cx="58" cy="36" r="9" fill="#fdfbf6" ${RC_O}/><circle cx="66" cy="30" r="6" fill="#fdfbf6" ${RC_O}/>
    ${RC_FACE(58, 60, 0.8)}<path d="M55 68 L61 68 L58 73Z" fill="#f2a33a" stroke="#4a3528" stroke-width="2" stroke-linejoin="round"/>
    <path d="M52 48 Q58 44 64 48" fill="none" stroke="#e57373" stroke-width="5" stroke-linecap="round"/></svg>`,
  // Astrolabe, le tarsier astronome : yeux immenses, longue-vue, étoiles qui scintillent
  observ: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="38" ry="5" fill="#000" opacity=".12"/>
    <path d="M26 108 Q24 74 48 70 Q72 68 74 96 Q76 110 58 110 Z" fill="#c8a27c" ${RC_O}/><path d="M70 100 Q96 104 104 84 Q110 70 100 60" fill="none" stroke="#c8a27c" stroke-width="5" stroke-linecap="round"/>
    <circle cx="28" cy="44" r="10" fill="#e3c4a2" ${RC_O}/><circle cx="72" cy="44" r="10" fill="#e3c4a2" ${RC_O}/>
    <ellipse cx="50" cy="58" rx="26" ry="22" fill="#d8b48c" ${RC_O}/>
    <circle cx="40" cy="56" r="10" fill="#fff" ${RC_O}/><circle cx="60" cy="56" r="10" fill="#fff" ${RC_O}/><circle cx="41" cy="57" r="6.5" fill="#6b3f1f"/><circle cx="61" cy="57" r="6.5" fill="#6b3f1f"/><circle cx="43" cy="54" r="2.4" fill="#fff"/><circle cx="63" cy="54" r="2.4" fill="#fff"/>
    <ellipse cx="50" cy="70" rx="3" ry="2" fill="#4a3528"/>
    <path d="M72 70 L106 40" stroke="#3d5a80" stroke-width="9" stroke-linecap="round"/><path d="M72 70 L106 40" stroke="#4a3528" stroke-width="1.5" opacity=".5"/><circle cx="106" cy="40" r="6" fill="#98c1d9" ${RC_O}/>
    <path class="rc-star" d="M96 16 l2 5 5 .5 -4 3 1.5 5 -4.5 -3 -4.5 3 1.5 -5 -4 -3 5 -.5z" fill="#ffd23f" stroke="#c98a1a" stroke-width="1"/><circle class="rc-star s2" cx="114" cy="22" r="2.5" fill="#ffe680"/><circle class="rc-star s3" cx="80" cy="10" r="2" fill="#ffe680"/></svg>`,
};
const RC_NEW = {
  jardin: ['Binette le wombat jardinier', 'Chapeau de paille vissé sur la tête, il arrose tout ce qui pousse… et parfois ses pieds.'],
  cuisine: ['Tambouille l’ornithorynque cuisinier', 'Il goûte avec le bec, remue avec la queue, et ça sent toujours bon.'],
  herbo: ['Sureau le tamanoir herboriste', 'Son long museau flaire la bonne herbe à trois prés de distance.'],
  couture: ['Fifrelin le pangolin couturier', 'Fil et enclume : il coud le jour, il martèle les boutons la nuit.'],
  forge: ['Fifrelin le pangolin couturier', 'Fil et enclume : il coud le jour, il martèle les boutons la nuit.'],
  nurserie: ['Plumetis la poule soie', 'Une boule de duvet qui couve tout ce qui ressemble à un œuf.'],
  observ: ['Astrolabe le tarsier astronome', 'Avec des yeux pareils, il voit les étoiles même en plein jour.'],
};
hmWorkHTML = function (R) {
  const K = R && RC_NEW[R.id]; if (!K) return '';
  return `<div class="rc-keep"><span>${RC_ART[R.id] || RC_ART.couture}</span><div><small>Tient la pièce</small><b>${esc(K[0])}</b><em>${esc(K[1])}</em></div></div>`;
};
// on le voit travailler DANS la pièce (sur le dessin)
window.__rcArt = id => RC_ART[id];
window.__rcNpc = id => rcNpcSvg(id);
// (v276 : l'habitant n'est plus collé en 2D par-dessus la pièce : il est placé DANS la scène, à la place des anciens artisans)

(() => { const st = document.createElement('style'); st.textContent = `
.rc-npc{position:absolute;right:6px;bottom:4px;width:104px;height:104px;z-index:3;pointer-events:none;animation:rcBob 2.6s ease-in-out infinite;filter:drop-shadow(0 3px 2px rgba(0,0,0,.15))}
.rc-npc svg,.rc-keep svg{width:100%;height:100%;overflow:visible}
@keyframes rcBob{50%{transform:translateY(-3px)}}
.rc-drop{animation:rcDrop 1s linear infinite}.rc-drop.d2{animation-delay:.5s}@keyframes rcDrop{0%{transform:translate(0,0);opacity:1}100%{transform:translate(2px,22px);opacity:0}}
.rc-pour{transform-origin:94px 90px;animation:rcPour 2.4s ease-in-out infinite}@keyframes rcPour{50%{transform:rotate(12deg)}}
.rc-steam{animation:rcSteam 2s ease-in-out infinite}@keyframes rcSteam{0%{transform:translateY(4px);opacity:.2}50%{opacity:.9}100%{transform:translateY(-6px);opacity:0}}
.rc-stir{transform-origin:92px 88px;animation:rcStir 1.4s ease-in-out infinite}@keyframes rcStir{50%{transform:rotate(-18deg)}}
.rc-pound{transform-origin:100px 90px;animation:rcPound .8s ease-in-out infinite}@keyframes rcPound{50%{transform:translate(-3px,8px)}}
.rc-ham{transform-origin:74px 72px;animation:rcHam .7s ease-in-out infinite}@keyframes rcHam{0%,100%{transform:rotate(-16deg)}45%{transform:rotate(6deg)}}
.rc-spark{animation:rcSpark .7s ease-in-out infinite}@keyframes rcSpark{0%,40%{opacity:0}50%{opacity:1}80%,100%{opacity:0}}
.rc-egg{transform-origin:88px 104px;animation:rcEgg 1.8s ease-in-out infinite}@keyframes rcEgg{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-10deg)}80%{transform:rotate(10deg)}90%{transform:rotate(-6deg)}}
.rc-star{animation:rcTw 1.6s ease-in-out infinite}.rc-star.s2{animation-delay:.5s}.rc-star.s3{animation-delay:1s}@keyframes rcTw{50%{opacity:.2}}
`; document.head.appendChild(st); })();

// ---------- v276 · les habitants, dessinés comme tous les familiers et placés à la place des anciens artisans ----------
// Le joueur : « c'est bugué en bas à gauche au lieu de prendre l'ancienne place des familiers ; et ce n'est même pas la
// même patte graphique ». → six espèces NOUVELLES dessinées avec le même moteur que les familiers (drawChar), et chacune
// travaille DANS la scène 3D, à l'emplacement et avec le geste qu'avaient les artisans (arroser, remuer, coudre…).
const RC_NPC = {
  jardin: ['binette', 'Binette', 'un wombat jardinier', 'm', 'rond', null, 'quokka', ['#9a7452', '#5e4430', '#e6d2b6'], 'uni', { torso: 'round' }, {}, 'jardinier'],
  cuisine: ['tambouille', 'Tambouille', 'un ornithorynque cuisinier', 'm', null, 'castor', 'gbec', ['#7d5a44', '#3e2c22', '#cfb79c'], 'uni', { torso: 'round' }, {}, 'cuisinier'],
  herbo: ['sureau', 'Sureau', 'un tamanoir herboriste', 'm', 'souris', 'raton', 'lezard', ['#9a968c', '#2e2c2a', '#f1ece0'], 'rayures', {}, {}, 'herboriste'],
  couture: ['fifrelin', 'Fifrelin', 'un pangolin couturier', 'm', 'rond', 'lezard', 'chat', ['#c98f5e', '#7a4c26', '#f2d2b0'], 'taches', { torso: 'round' }, {}, 'couturier-forgeron'],
  nurserie: ['plumetis', 'Plumetis', 'une poule soie', 'b', 'huppe', 'oiseau', 'bec', ['#fbf8f2', '#e3dccf', '#ffffff'], 'uni', {}, { beak: '#f2a33a' }, 'couveuse'],
  observ: ['astrolabe', 'Astrolabe', 'un tarsier astronome', 'm', 'chauve', 'raton', 'chat', ['#c8a27c', '#8a6440', '#efdcc4'], 'uni', { iris: '#6b3f1f' }, {}, 'astronome'],
};
RC_NPC.forge = RC_NPC.couture;
rcx$(() => Object.values(RC_NPC).forEach(([id, nm, art, body, ears, tail, snout, col, pat, shp, x]) => {
  if (SPECIES[id]) return;
  const shape = (body === 'b' ? faBird : faMam)(Object.assign({ iris: '#2e2420' }, shp || {}));
  const S0 = SPECIES[id] = { name: nm, habitat: 'Le Foyer', shape, parts: { ears, tail, snout, mask: null, arms: body === 'b' ? 'flipper' : 'arm', hands: body === 'b' ? 'flipper' : 'paw' }, graft: [], graftNames: {}, palettes: [PAL('naturel', 'Naturel', 0, col[0], col[1], col[2], Object.assign({ pat }, x && Object.keys(x).length ? { x } : {}))], patterns: ALL_PATS };
  S0.id = id; S0.traits = {}; const p = S0.palettes[0];
  S0.defGenes = { pal: p.id, base: p.base, accent: p.accent, belly: p.belly, pattern: pat || 'uni', patCol: mixHex(p.base, p.accent, 0.55), eye: 'def', special: 'none' };
}));
// leurs accessoires (sur la tête : suivent la tête ; devant : l'outil du métier)
const RC_ACC = (() => {
  const L = '#4a3528', T = 76;
  return {
    binette: { h: `<ellipse cx="160" cy="${T + 10}" rx="74" ry="14" fill="#f2cf6b" stroke="${L}" stroke-width="3"/><path d="M118 ${T + 8} q4 -34 42 -36 q38 2 42 36z" fill="#f2cf6b" stroke="${L}" stroke-width="3"/><path d="M120 ${T} h80" stroke="#e07a5f" stroke-width="8"/>`,
      f: `<g transform="translate(196 236)"><path d="M0 0 h40 l-4 34 h-32z" fill="#7fb6d6" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M40 8 l20 -14" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M40 8 l20 -14" stroke="#7fb6d6" stroke-width="2.5" stroke-linecap="round"/><path d="M0 6 q-14 8 0 18" fill="none" stroke="${L}" stroke-width="3"/></g>` },
    tambouille: { h: `<path d="M120 ${T + 12} q-14 -36 14 -38 q6 -22 26 -12 q20 -10 26 12 q28 2 14 38z" fill="#fff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M122 ${T + 6} h76" stroke="${L}" stroke-width="3"/>`,
      f: `<g transform="translate(110 244)"><path d="M0 0 h100 v26 q0 14 -14 14 h-72 q-14 0 -14 -14z" fill="#6b7d8c" stroke="${L}" stroke-width="3"/><path d="M-6 0 h112" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M70 2 l18 -34" stroke="#c9a06a" stroke-width="6" stroke-linecap="round"/></g>` },
    sureau: { h: `<path d="M150 ${T - 2} q8 -24 26 -18" fill="none" stroke="#6aa84f" stroke-width="5" stroke-linecap="round"/><ellipse cx="178" cy="${T - 20}" rx="12" ry="7" fill="#8bc34a" stroke="${L}" stroke-width="2.5" transform="rotate(-20 178 ${T - 20})"/>`,
      f: `<g transform="translate(184 246)"><path d="M0 0 h50 q-4 30 -25 30 q-21 0 -25 -30z" fill="#d9c7a8" stroke="${L}" stroke-width="3"/><path d="M8 2 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0" fill="#7cb342" stroke="${L}" stroke-width="2"/><path d="M30 2 l12 -30" stroke="#a87a50" stroke-width="8" stroke-linecap="round"/></g>` },
    fifrelin: { h: `<path d="M132 ${T + 14} q28 -16 56 0" fill="none" stroke="#e57373" stroke-width="6" stroke-linecap="round"/><circle cx="196" cy="${T + 10}" r="7" fill="#c9c2b8" stroke="${L}" stroke-width="2"/>`,
      f: `<g transform="translate(112 248)"><rect x="0" y="6" width="26" height="22" rx="4" fill="#e57373" stroke="${L}" stroke-width="3"/><path d="M-2 6 h30 M-2 28 h30" stroke="#a87a50" stroke-width="5" stroke-linecap="round"/><path d="M60 30 h44 l-8 10 h-28z" fill="#5b6470" stroke="${L}" stroke-width="3"/><path d="M56 22 h52 q-2 8 -10 8 h-34 q-8 0 -8 -8z" fill="#7a8592" stroke="${L}" stroke-width="3"/><path d="M90 0 l-14 18" stroke="#a87a50" stroke-width="5" stroke-linecap="round"/><rect x="84" y="-8" width="18" height="10" rx="2" fill="#6b7d8c" stroke="${L}" stroke-width="2.5" transform="rotate(-36 93 -3)"/></g>` },
    plumetis: { h: `<circle cx="160" cy="${T - 6}" r="16" fill="#fff" stroke="${L}" stroke-width="2.5"/><circle cx="146" cy="${T + 2}" r="11" fill="#fff" stroke="${L}" stroke-width="2.5"/><circle cx="174" cy="${T + 2}" r="11" fill="#fff" stroke="${L}" stroke-width="2.5"/>`,
      f: `<g transform="translate(110 262)"><path d="M0 10 q50 22 100 0 q-2 -14 -50 -14 q-48 0 -50 14z" fill="#c9a06a" stroke="${L}" stroke-width="3"/><ellipse cx="76" cy="0" rx="12" ry="15" fill="#fff6e8" stroke="${L}" stroke-width="3"/></g>` },
    astrolabe: { h: `<path d="M128 ${T + 10} l32 -30 l32 30z" fill="#3d5a80" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M152 ${T - 6} l3 6 6 1 -5 4 2 6 -6 -3 -6 3 2 -6 -5 -4 6 -1z" fill="#ffd23f"/>`,
      f: `<g transform="translate(186 214) rotate(-30)"><rect x="0" y="0" width="70" height="16" rx="6" fill="#3d5a80" stroke="${L}" stroke-width="3"/><circle cx="72" cy="8" r="10" fill="#98c1d9" stroke="${L}" stroke-width="3"/></g>` },
  };
})();
drawChar = (orig => function (k) {
  const s = orig.apply(this, arguments);
  const sp = k && typeof k === 'object' ? k.sp : null, A = sp && RC_ACC[sp];
  if (!A || typeof s !== 'string') return s;
  let r = A.h ? s.replace('<g class="perch"></g>', `<g class="perch">${A.h}</g>`) : s;
  return A.f ? r.replace(/<\/svg>\s*$/, `${A.f}</svg>`) : r;
})(drawChar);
const rcNpcSvg = room => { const N = RC_NPC[room]; return N ? rcx$(() => drawChar({ sp: N[0] }, null, 'content', 'npc' + N[0] + uidGen()), '') : ''; };
// carte « Tient la pièce » : le vrai dessin
hmWorkHTML = function (R) {
  const N = R && RC_NPC[R.id]; if (!N) return '';
  const K = RC_NEW[R.id] || [];
  return `<div class="rc-keep"><span>${rcNpcSvg(R.id)}</span><div><small>Tient la pièce</small><b>${esc(N[1])}, ${esc(N[2])}</b><em>${esc(K[1] || '')}</em></div></div>`;
};
// dans la scène 3D : à la place des artisans
let rcNpcNm = '';
if (typeof h3Portrait === 'function') h3Portrait = (orig => function (k, mood) {
  if (typeof k === 'string' && k.startsWith('npc:')) {
    const key = k + mood; if (h3Por[key]) return h3Por[key];
    const N = RC_NPC[k.slice(4)], c = document.createElement('canvas'); c.width = 320; c.height = 350;
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; h3Por[key] = t;
    const svg = rcx$(() => drawChar({ sp: N[0] }, null, mood || 'content', 'n3' + N[0]).replace('<svg ', '<svg width="320" height="350" '), '');
    const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 320, 350); t.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return t;
  }
  return orig.apply(this, arguments);
})(h3Portrait);
if (typeof h3TagSprite === 'function') h3TagSprite = (orig => function (txt) {
  const a = [...arguments]; if (rcNpcNm && typeof txt === 'string' && /^ · sans poste$/.test(txt)) a[0] = rcNpcNm; return orig.apply(this, a);
})(h3TagSprite);
if (typeof h3Chars === 'function') h3Chars = (orig => function (R, l, who, blk) {
  const N = R && RC_NPC[R.id]; if (!N) return orig.apply(this, arguments);
  rcNpcNm = `${N[1]} · ${N[11]}`;
  try { return orig.call(this, R, l, ['npc:' + R.id, ...(who || []).filter(k => !String(k).startsWith('npc:'))], blk); } finally { rcNpcNm = ''; }
})(h3Chars);
// v278 · « une forme sous leurs pieds ; ils oscillent comme sur un bateau ; je veux que leur animation soit en lien avec
// ce qu'ils font » : plus de trait de sol, plus de roulis. Chacun va d'un poste de travail à l'autre de SA pièce et y
// fait SON geste : Binette arrose chaque bac en se penchant, Tambouille remue en rythme, Sureau pile (il s'écrase un peu
// à chaque coup), Fifrelin hoche la tête au rythme de l'aiguille, Plumetis couve en respirant doucement, Astrolabe
// guette les étoiles et sursaute de joie quand il en voit une. 35 % plus grands.
const RC_MOVE = { jardin: 'water', cuisine: 'stir', herbo: 'pound', couture: 'sew', forge: 'sew', nurserie: 'brood', observ: 'watch' };
drawChar = (orig => function (k) { const s = orig.apply(this, arguments); return (k && typeof k === 'object' && RC_ACC[k.sp] && typeof s === 'string') ? s.replace(/<path d="M14 338 C90 322[^>]*\/>/, '') : s; })(drawChar);
h3Chars = (orig => function (R, l, who, blk) {
  const N = R && RC_NPC[R.id], P = H3P, n0 = P ? P.children.length : 0;
  const r = orig.apply(this, arguments);
  if (!N || !P) return r;
  rcx$(() => {
    const G = P.children[n0]; if (!G || !G.isGroup) return;
    const sp = G.children.find(c => c.isSprite); if (!sp) return;
    G.scale.setScalar(1.35);
    const A = HM_ACT[R.id] || {}, PL = (typeof A.p === 'function' ? A.p(l) : A.p || []).map(q => [q[0], q[1], q[2] || 0]);
    const spots = PL.length ? PL : [[G.position.x, G.position.z, 0]], mv = RC_MOVE[R.id] || 'stir';
    const SW = Math.abs(sp.scale.x), SH = sp.scale.y, y0 = SH / 2 - .06, WORK = 7, WALK = 1.6, CYC = WORK + WALK;
    const fx = G.children.filter(c => !c.isSprite && c.isGroup);
    h3Anim(t => {
      const n = spots.length, k = Math.floor(t / CYC) % n, f = (t % CYC);
      const a = spots[k], b = spots[(k + 1) % n], walking = n > 1 && f > WORK;
      let x = a[0], z = a[1], h = a[2] || 0;
      if (walking) { const w = (f - WORK) / WALK, e = w * w * (3 - 2 * w); x = a[0] + (b[0] - a[0]) * e; z = a[1] + (b[1] - a[1]) * e; h = 0; }
      G.position.set(x, h, z);
      sp.material.rotation = 0; sp.scale.set(SW, SH, 1); sp.position.y = y0;
      if (walking) { const d = Math.sign((b[0] - a[0]) - (b[1] - a[1])) || 1; sp.scale.x = SW * (d < 0 ? -1 : 1); sp.position.y = y0 + Math.abs(Math.sin(t * 10)) * .14; }
      else if (mv === 'water') { const p = Math.max(0, Math.sin(t * 1.8)); sp.material.rotation = -.16 * p; sp.position.y = y0 - .04 * p; }
      else if (mv === 'stir') { sp.position.y = y0 + Math.abs(Math.sin(t * 6)) * .06; }
      else if (mv === 'pound') { const p = Math.pow(Math.abs(Math.sin(t * 4)), 6); sp.scale.y = SH * (1 - .07 * p); sp.position.y = y0 - SH * .035 * p; }
      else if (mv === 'sew') { sp.material.rotation = Math.sin(t * 8) > .6 ? -.05 : 0; sp.position.y = y0 + (Math.sin(t * 8) > .6 ? -.03 : 0); }
      else if (mv === 'brood') { sp.scale.y = SH * (1 + Math.sin(t * 1.6) * .025); sp.scale.x = SW * (1 - Math.sin(t * 1.6) * .015); }
      else if (mv === 'watch') { const ph = t % 5, hop = ph < .5 ? Math.sin(ph / .5 * Math.PI) : 0; sp.position.y = y0 + hop * .35; }
      fx.forEach(c => { c.visible = !walking; });
    });
  });
  return r;
})(h3Chars);
