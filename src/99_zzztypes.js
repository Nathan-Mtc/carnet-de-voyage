// ================= v238 · LES TYPES ET LEURS CAPACITÉS (refonte, étape 2) =================
// Décidé avec le joueur (04/12) : « le type d'un familier dit où il peut aller ; l'endroit dit ce qu'on y trouve ».
// 6 types : Ville, Nature, Eau, Montagne, Glace, Chaud. Chacun a UNE capacité qui ouvre des endroits de la carte, en 3 paliers
// selon le niveau du familier (1 / 15 / 30). C'est le familier qui part qui doit l'avoir (comme Surf dans Pokémon).
// Pas de bonus caché ni de pourcentage : c'est oui ou non, et c'est affiché.
const TY = {
  ville: { ico: '🏘️', nm: 'Ville', cap: 'Passe-partout' }, nature: { ico: '🌿', nm: 'Nature', cap: 'Pisteur' },
  eau: { ico: '💧', nm: 'Eau', cap: 'Nage' }, montagne: { ico: '⛰️', nm: 'Montagne', cap: 'Escalade' },
  glace: { ico: '❄️', nm: 'Glace', cap: 'Grand froid' }, chaud: { ico: '🔥', nm: 'Chaud', cap: 'Résiste à la chaleur' },
};
const TY_LV = [1, 15, 30];
const TY_BASE = { panda: 'nature', capy: 'eau', axo: 'eau', renard: 'glace', fennec: 'chaud', tanuki: 'nature', paresseux: 'nature', lemur: 'nature', phoque: 'eau', quokka: 'chaud' };
const TY_TER = { montagne: 'montagne', foret: 'nature', campagne: 'nature', mer: 'eau', marais: 'eau', riviere: 'eau', ville: 'ville', neige: 'glace', desert: 'chaud' };
const TY_HAB = { ville: 'ville', foret: 'nature', prairie: 'nature', vigne: 'nature', lac: 'eau', riviere: 'eau', montagne: 'montagne', volcan: 'montagne' };
const TY_GLACE = ['neve', 'flocon', 'seracs'];
const ty$ = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
function tySp(sp) {
  if (!sp) return 'nature';
  if (TY_GLACE.includes(sp)) return 'glace';
  const h = typeof HAB_SP !== 'undefined' && HAB_SP.find(x => x.id === sp); if (h) return TY_HAB[h.sec] || 'nature';
  if (TY_BASE[sp]) return TY_BASE[sp];
  const f = typeof FA_SP !== 'undefined' && FA_SP.find(x => x.id === sp); if (f) return TY_TER[(f.ter || [])[0]] || 'nature';
  return 'nature';
}
const tyOf = k => tySp(ty$(() => (S.comps[k] && S.comps[k].sp) || (CHARS[k] && CHARS[k].sp), null));
const tyTier = k => { const l = ty$(() => S.prog[k].lvl || 1, 1); return l >= TY_LV[2] ? 3 : l >= TY_LV[1] ? 2 : 1; };
const tyCapTxt = k => { const t = TY[tyOf(k)]; return `${t.cap} ${tyTier(k)}`; };
// ---------- ce qu'il faut pour aller quelque part ----------
const TY_FLEUVES = /rh[ôo]ne|loire|sa[ôo]ne|is[èe]re|garonne|seine|rhin|dordogne|durance|doubs|allier/i;
function tyReq(d) {
  if (!d || !d.nat) return null;
  switch (d.nat) {
    case 'lac': case 'etang': return { t: 'eau', n: 1, why: 'pour aller sur l’eau' };
    case 'riviere': return TY_FLEUVES.test(d.wname || d.name || '') ? { t: 'eau', n: 2, why: 'pour traverser un grand fleuve' } : { t: 'eau', n: 1, why: 'pour aller sur la rivière' };
    case 'montagne': { const e = d.ele || 0; return e >= 3000 ? { t: 'montagne', n: 3, why: 'pour un très haut sommet' } : e >= 1500 ? { t: 'montagne', n: 2, why: 'pour un sommet de montagne' } : { t: 'montagne', n: 1, why: 'pour grimper là-haut' }; }
    case 'rocher': return { t: 'montagne', n: 1, why: 'pour passer les rochers' };
    case 'neige': return { t: 'glace', n: 2, why: 'pour marcher sur un glacier' };
    case 'foret': return d.res ? { t: 'nature', n: 2, why: 'pour entrer au cœur de la réserve naturelle' } : null;
    default: return null;
  }
}
const tyOk = (k, R) => !R || (tyOf(k) === R.t && tyTier(k) >= R.n);
const tyReqTxt = R => `${TY[R.t].ico} ${TY[R.t].cap} ${R.n}`;
// ---------- on ne part pas sans la bonne capacité ----------
startTrip = (orig => function () {
  const R = ty$(() => tyReq(plan.dest), null);
  if (R && !tyOk(S.sel, R)) { toast(`🔒 Il faut ${tyReqTxt(R)} : un familier ${TY[R.t].ico} ${TY[R.t].nm} de niveau ${TY_LV[R.n - 1]} ou plus ${R.why}.`); return; }
  return orig.apply(this, arguments);
})(startTrip);
// ---------- la fiche de voyage le dit clairement ----------
renderVoyage = (orig => function (box) {
  const r = orig.apply(this, arguments);
  ty$(() => {
    if (S.trips[S.sel] || !plan.dest) return;
    const R = tyReq(plan.dest); if (!R) return;
    const ok = tyOk(S.sel, R), who = fdxAll ? fdxAll().filter(k => tyOk(k, R)) : [];
    const names = who.slice(0, 4).map(k => esc(CHARS[k].name)).join(', ');
    const h = `<div class="ty-lock ${ok ? 'ok' : 'no'}"><span class="ty-big">${ok ? '✓' : '🔒'}</span><div><b>${tyReqTxt(R)}</b><small>Il faut un familier ${TY[R.t].ico} ${TY[R.t].nm}${R.n > 1 ? ` de niveau ${TY_LV[R.n - 1]}+` : ''} ${R.why}.</small><small class="ty-who">${ok ? `${esc(CHARS[S.sel].name)} peut y aller.` : who.length ? `Peuvent y aller : ${names}. Choisissez-le dans « Qui part ? ».` : 'Aucun de vos familiers ne peut y aller pour l’instant.'}</small></div></div>`;
    box.insertAdjacentHTML('afterbegin', h);
    if (!ok) box.querySelectorAll('[data-go], .go, #goBtn, [data-start]').forEach(b => b.classList.add('ty-off'));
  });
  return r;
})(renderVoyage);
// ---------- type et capacité visibles partout où l'on voit un familier ----------
if (typeof fdxCard === 'function') fdxCard = (orig => function (k) {
  const h = orig.apply(this, arguments), t = TY[tyOf(k)];
  return h.replace('<span class="fdx-p">', `<i class="ty-chip" title="${t.nm} · ${t.cap}">${t.ico}</i><span class="fdx-p">`);
})(fdxCard);
if (typeof fdxInfoHTML === 'function') fdxInfoHTML = (orig => function (k) {
  const h = orig.apply(this, arguments), t = TY[tyOf(k)], n = tyTier(k), nx = TY_LV[n];
  return h.replace('<div class="fdi-rows">', `<div class="ty-fiche"><span>${t.ico}</span><div><b>${t.nm} · ${t.cap} ${n}</b><small>${ty$(() => TY_DESC[tyOf(k)][n - 1], '')}${nx ? ` · palier ${n + 1} au niveau ${nx}` : ' · palier maximum'}</small></div></div><div class="fdi-rows">`);
})(fdxInfoHTML);
const TY_DESC = {
  eau: ['va sur les lacs, étangs et rivières', 'traverse les grands fleuves', 'traverse la mer'],
  montagne: ['grimpe les collines et rochers', 'monte aux sommets (1 500 m et plus)', 'atteint les très hauts sommets (3 000 m et plus)'],
  glace: ['marche dans la neige', 'marche sur les glaciers', 'va dans le Grand Nord et aux Pôles'],
  chaud: ['supporte la garrigue et les plages brûlantes', 'approche les volcans', 'traverse les grands déserts'],
  nature: ['suit les sentiers en forêt', 'entre au cœur des réserves naturelles', 'explore jungles et forêts profondes'],
  ville: ['entre dans les arrière-boutiques', 'trouve les lieux secrets des villes', 'découvre les grandes capitales'],
};
// sur la page des familiers de la région : le type de chacun
if (typeof habFamHTML === 'function') habFamHTML = (orig => function (rid) {
  let h = orig.apply(this, arguments);
  return h.replace(/data-habinfo="([a-z_]+)">/g, (m, id) => `${m}<i class="ty-chip">${TY[tySp(id)].ico}</i>`);
})(habFamHTML);
(() => {
  const st = document.createElement('style');
  st.textContent = `
.ty-lock{display:flex;gap:10px;align-items:center;margin:0 0 10px;padding:10px 12px;border-radius:16px;border:2.5px solid #e5868a;background:#fdeff0}
.ty-lock.ok{border-color:#7fcf9f;background:#e9f7ee}
.ty-big{font-size:28px}.ty-lock div{display:flex;flex-direction:column;gap:2px}.ty-lock b{font:800 16px var(--display)}.ty-lock small{font-size:12.5px;color:var(--ink2)}.ty-lock .ty-who{color:var(--ink);font-weight:700}
.ty-off{filter:grayscale(1);opacity:.5}
.ty-chip{position:absolute;top:-6px;left:-4px;font-style:normal;font-size:13px;background:#fff;border:1.5px solid var(--line);border-radius:99px;width:24px;height:24px;display:grid;place-items:center;z-index:2}
.fdx-c,.hab-c{position:relative}
.ty-fiche{width:100%;display:flex;gap:10px;align-items:center;background:#f3efff;border-radius:12px;padding:6px 10px}.ty-fiche>span{font-size:26px}.ty-fiche div{display:flex;flex-direction:column;text-align:left}.ty-fiche b{font:800 14px var(--display)}.ty-fiche small{font-size:11.5px;color:var(--ink2)}
`;
  document.head.appendChild(st);
})();
window.__ty = { of: k => tyOf(k), sp: tySp, req: d => tyReq(d) };
