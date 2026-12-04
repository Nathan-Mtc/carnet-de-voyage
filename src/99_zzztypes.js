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

// v239 : les types expliqués au joueur : une fiche « Les types » (Familidex), montrée d'elle-même UNE fois,
// la première fois qu'on touche un endroit fermé.
function tyGuideHTML() {
  const mine = {}; ty$(() => fdxAll().forEach(k => { const t = tyOf(k); mine[t] = (mine[t] || 0) + 1; }));
  let h = `<div class="ty-g"><span class="eco-kick">Comment ça marche</span><h2>Les types de familiers</h2>
  <p class="ty-rule">Le <b>type</b> d'un familier dit <b>où il peut aller</b>.<br>L'<b>endroit</b> dit <b>ce qu'on y trouve</b>.</p>
  <ol class="ty-loop"><li><span>🔒</span>Un endroit est fermé</li><li><span>🐾</span>Trouvez un familier du bon type</li><li><span>⭐</span>Faites-le monter de niveau</li><li><span>🗺️</span>Il y va, et découvre de nouveaux familiers</li></ol>`;
  h += `<div class="ty-rows">${Object.entries(TY).map(([id, t]) => `<div class="ty-row"><span class="ty-i">${t.ico}</span><div><b>${t.nm} · ${t.cap}</b><small>${TY_DESC[id].map((d, i) => `<em>${i + 1}</em> ${d}`).join('<br>')}</small></div><i class="ty-n">${mine[id] ? `×${mine[id]}` : ''}</i></div>`).join('')}</div>`;
  h += `<p class="small ty-foot">Palier 1 dès le niveau 1, palier 2 au niveau 15, palier 3 au niveau 30. Chaque pays a ses types : il faut voyager pour trouver les autres.</p>`;
  return h + `<div class="cp-acts"><button class="btn green" data-closemodal="1">J’ai compris</button></div></div>`;
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-tyguide]'); if (!b) return; ev.stopPropagation(); showModal(tyGuideHTML()); }, true);
if (typeof fdxHTML === 'function') fdxHTML = (orig => function () {
  const h = orig.apply(this, arguments);
  return h.replace('<h3 class="fdx-h">Équipe', `<button class="ty-gbtn" data-tyguide="1"><span>🏷️</span><span><b>Les types</b><small>${Object.values(TY).map(t => t.ico).join(' ')} · ce qu’ils ouvrent</small></span><i>›</i></button><h3 class="fdx-h">Équipe`);
})(fdxHTML);
renderVoyage = (orig => function (box) {
  const r = orig.apply(this, arguments);
  ty$(() => {
    if (!box.querySelector('.ty-lock')) return;
    box.querySelector('.ty-lock').insertAdjacentHTML('beforeend', `<button class="ty-q" data-tyguide="1" aria-label="Les types">?</button>`);
    if (!S.tyGuide) { S.tyGuide = 1; save(); setTimeout(() => showModal(tyGuideHTML()), 400); }
  });
  return r;
})(renderVoyage);
(() => { const st = document.createElement('style'); st.textContent = `
.ty-g{display:flex;flex-direction:column;gap:8px;max-height:80vh;overflow:auto}.ty-g h2{margin:0;text-align:center}
.ty-rule{margin:0;text-align:center;font-size:15px;background:#fff6dc;border-radius:12px;padding:8px}
.ty-loop{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.ty-loop li{display:flex;flex-direction:column;align-items:center;text-align:center;font-size:11px;line-height:1.2;background:#f3efff;border-radius:12px;padding:6px 3px;position:relative}
.ty-loop li span{font-size:22px}.ty-loop li:not(:last-child)::after{content:"›";position:absolute;right:-6px;top:40%;font-weight:800;color:#6f5fc9}
.ty-rows{display:flex;flex-direction:column;gap:5px}
.ty-row{display:flex;gap:10px;align-items:flex-start;background:#faf6ee;border-radius:12px;padding:6px 10px}
.ty-i{font-size:26px}.ty-row div{flex:1;display:flex;flex-direction:column;align-items:flex-start;text-align:left}.ty-row b{font:800 14px var(--display)}.ty-row small{font-size:11.5px;color:var(--ink2);line-height:1.4}
.ty-row em{font-style:normal;font-weight:800;display:inline-block;width:14px;height:14px;border-radius:50%;background:#e8dfcc;text-align:center;font-size:10px;line-height:14px;color:var(--ink)}
.ty-n{font-style:normal;font:800 13px var(--display);color:#6f5fc9}
.ty-foot{margin:0;color:var(--ink2);text-align:center}
.ty-gbtn{width:100%;display:flex;align-items:center;gap:10px;margin:4px 0;padding:9px 12px;border-radius:16px;border:2.5px solid var(--ink);background:#fff;cursor:pointer;font:inherit;color:var(--ink);text-align:left;box-shadow:0 3px 0 var(--ink)}
.ty-gbtn>span:first-child{font-size:24px}.ty-gbtn span{display:flex;flex-direction:column}.ty-gbtn b{font:800 15px var(--display)}.ty-gbtn small{font-size:11.5px;color:var(--ink2)}.ty-gbtn i{margin-left:auto;font-style:normal;font-size:22px}
.ty-lock{position:relative}.ty-q{position:absolute;top:8px;right:8px;width:26px;height:26px;border-radius:50%;border:2px solid var(--ink);background:#fff;font:800 13px var(--display);cursor:pointer}
`; document.head.appendChild(st); })();
