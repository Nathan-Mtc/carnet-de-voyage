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
// ---------- v241 : chaque lieu a un type ; seuls les familiers de ce type peuvent y aller ----------
// Décidé le 04/12 : toutes les boutiques et la ville = 🏘️ ; forêts, champs, vignes = 🌿 ; lacs, rivières, plages = 💧 ;
// sommets et rochers = ⛰️ ; glaciers = ❄️. Le niveau dit jusqu'où (paliers 1 / 15 / 30).
const TY_FLEUVES = /rh[ôo]ne|loire|sa[ôo]ne|is[èe]re|garonne|seine|rhin|dordogne|durance|doubs|allier/i;
const TY_CAT = { foret: 'nature', campagne: 'nature', vigne: 'nature', verger: 'nature', sentier: 'nature', ferme: 'nature', camping: 'nature', belvedere: 'nature',
  etang: 'eau', riviere: 'eau', plage: 'eau', lac: 'eau', glacier: 'glace' };
function tyReq(d) {
  if (!d) return null;
  if (d.nat) switch (d.nat) {
    case 'lac': case 'etang': case 'plage': return { t: 'eau', n: 1 };
    case 'riviere': return { t: 'eau', n: TY_FLEUVES.test(d.wname || d.name || '') ? 2 : 1 };
    case 'montagne': { const e = d.ele || 0; return { t: 'montagne', n: e >= 3000 ? 3 : e >= 1500 ? 2 : 1 }; }
    case 'rocher': return { t: 'montagne', n: 1 };
    case 'neige': return { t: 'glace', n: 1 };
    case 'foret': return { t: 'nature', n: d.res ? 2 : 1 };
    default: return { t: 'nature', n: 1 };
  }
  const A = { parc: ['nature', 'ville'], jardin: ['nature', 'ville'], zoo: ['nature', 'ville'], port: ['eau', 'ville'], belvedere: ['nature', 'montagne'] }[d.cat];
  if (A) return { t: A[0], n: 1, alt: A[1] };
  return { t: TY_CAT[d.cat] || 'ville', n: 1 };
}
// v256 : certains lieux acceptent deux types (les « passerelles ») : parcs et jardins 🌿 ou 🏘️, ports 💧 ou 🏘️, belvédères 🌿 ou ⛰️
const tyOk = (k, R) => !R || ((tyOf(k) === R.t && tyTier(k) >= R.n) || (!!R.alt && tyOf(k) === R.alt));
const tyNm = R => `${TY[R.t].nm}${R.alt ? ` ou ${TY[R.alt].nm}` : ''}`, tyIco = R => `${TY[R.t].ico}${R.alt ? TY[R.alt].ico : ''}`;
const tyReqTxt = R => `${TY[R.t].ico} ${TY[R.t].cap} ${R.n}`;
// ---------- on ne part pas sans la bonne capacité ----------
startTrip = (orig => function () {
  const R = ty$(() => (typeof tuOn === 'function' && tuOn()) ? null : tyReq(plan.dest), null);
  if (R && !tyOk(S.sel, R)) { toast(`Ici, uniquement les familiers ${tyIco(R)} ${tyNm(R)}${R.n > 1 ? ` de niveau ${TY_LV[R.n - 1]} ou plus` : ''}.`); return; }
  return orig.apply(this, arguments);
})(startTrip);
// ---------- la fiche de voyage le dit clairement ----------
let tyAuto = 0;
renderVoyage = (orig => function (box) {
  // le familier choisi ne peut pas y aller ? on prend tout seul un familier libre du bon type
  ty$(() => {
    if (S.trips[S.sel] || !plan.dest || (typeof tuOn === 'function' && tuOn())) return;
    const R = tyReq(plan.dest); if (!R || tyOk(S.sel, R) || Date.now() - tyAuto < 400) return;
    const alt = teamIds().find(k => !S.trips[k] && tyOk(k, R)); if (alt) { tyAuto = Date.now(); S.sel = alt; }
  });
  const r = orig.apply(this, arguments);
  ty$(() => {
    if (S.trips[S.sel] || !plan.dest || (typeof tuOn === 'function' && tuOn())) return;
    const R = tyReq(plan.dest); if (!R) return;
    const ok = tyOk(S.sel, R), who = fdxAll().filter(k => tyOk(k, R)), T = TY[R.t];
    const names = who.slice(0, 3).map(k => esc(CHARS[k].name)).join(', ');
    const h = `<div class="ty-lock ${ok ? 'ok' : 'no'}"><span class="ty-big">${tyIco(R)}</span><div><b>Ici : familiers ${tyNm(R)} uniquement${R.n > 1 ? ` (niv. ${TY_LV[R.n - 1]}+)` : ''}</b><small class="ty-who">${ok ? `${esc(CHARS[S.sel].name)} est ${TY[tyOf(S.sel)].ico} ${TY[tyOf(S.sel)].nm} : c’est parti !` : who.length ? `Prenez ${names} (dans le Familidex si besoin).` : `Aucun de vos familiers n’est ${tyNm(R)}${R.n > 1 ? ' à ce niveau' : ''} pour l’instant.`}</small></div></div>`;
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
  eau: ['va sur les lacs, étangs, rivières et plages', 'va sur les grands fleuves', 'traverse la mer'],
  montagne: ['va sur les rochers et sommets (moins de 1 500 m)', 'monte aux sommets de 1 500 m et plus', 'atteint les sommets de 3 000 m et plus'],
  glace: ['va dans la neige et sur les glaciers', 'va sur les grands glaciers', 'va dans le Grand Nord et aux Pôles'],
  chaud: ['supporte la garrigue et les plages brûlantes', 'approche les volcans', 'traverse les grands déserts'],
  nature: ['va en forêt, dans les champs et les vignes', 'entre au cœur des réserves naturelles', 'explore jungles et forêts profondes'],
  ville: ['va dans toutes les boutiques et en ville', 'va dans toutes les boutiques et en ville', 'découvre les grandes capitales du monde'],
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
// v240 : version courte (le joueur : « beaucoup trop long, il faut dire de manière simple »)
const TY_SHORT = { ville: 'rues, boutiques, maisons (la carte beige)', nature: 'forêts, champs, vignes', eau: 'lacs, rivières, plages', montagne: 'rochers et sommets', glace: 'neige et glaciers', chaud: 'déserts et volcans (à l’étranger)' };
function tyGuideHTML() {
  // v246 : « mal expliqué ». Une ligne par type : la couleur vue sur la carte, l'icône, des exemples, et « ✓ j'en ai ».
  const mine = {}; ty$(() => fdxAll().forEach(k => { mine[tyOf(k)] = 1; }));
  const col = t => t === 'chaud' ? '#e8553a' : TYV_COL[t];
  return `<div class="tg"><h2>Les types</h2>
  <p class="tg-rule">Sur la carte, <b>la couleur</b> montre le type du lieu.<br>Seul un familier <b>du même type</b> peut y aller.</p>
  <div class="tg-list">${Object.entries(TY).map(([id, t]) => `<div class="tg-row"><i class="tg-sw" style="background:${col(id)}"></i><span class="tg-ic">${t.ico}</span><span class="tg-tx"><b>${t.nm}</b><small>${TY_SHORT[id]}</small></span>${mine[id] ? '<em class="tg-ok">✓ j’en ai</em>' : '<em class="tg-no">pas encore</em>'}</div>`).join('')}</div>
  <p class="tg-foot">⭐ En montant de niveau, un familier va plus loin : grands fleuves, hauts sommets…</p>
  <div class="cp-acts"><button class="btn green" data-closemodal="1">Compris</button></div></div>`;
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-tyguide]'); if (!b) return; ev.stopPropagation(); showModal(tyGuideHTML()); }, true);
if (typeof fdxHTML === 'function') fdxHTML = (orig => function () {
  const h = orig.apply(this, arguments);
  return h.replace('<h3 class="fdx-h">Équipe', `<button class="ty-gbtn" data-tyguide="1"><span>🏷️</span><span><b>Les types</b><small>${Object.values(TY).map(t => t.ico).join(' ')}</small></span><i>›</i></button><h3 class="fdx-h">Équipe`);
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
(() => { const st = document.createElement('style'); st.textContent = `.ty-g{gap:10px}.ty-rows{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ty-row{flex-direction:column;align-items:center!important;text-align:center;padding:8px 6px;gap:1px}.ty-row.mine{background:#e9f7ee;box-shadow:inset 0 0 0 2px #7fcf9f}.ty-row b{font:800 15px var(--display)}.ty-row small{font-size:12px}.ty-foot{font-size:14px;font-weight:700;color:var(--ink)}`; document.head.appendChild(st); })();

// v241 : départ = 🏘️ Ville + 🌿 Nature + 💧 Eau. Si la partie n'a aucun familier Ville, Augustine confie Miette (une fois).
function tyStarterCheck() {
  ty$(() => {
    if (S.tyStarter || (typeof tuOn === 'function' && tuOn()) || !Object.keys(S.comps || {}).length || !$('modal').hidden) return;
    S.tyStarter = 1;
    if (fdxAll().some(k => tyOf(k) === 'ville')) { save(); return; }
    const before = new Set(Object.keys(S.comps)); addComp({ sp: 'miette', from: { how: 'cadeau', place: 'Augustine' } });
    const id = Object.keys(S.comps).find(x => !before.has(x)); save();
    showModal(`<div class="hab-m win"><span class="eco-kick">Un cadeau d’Augustine</span><div class="hab-sc"><span class="hab-rays"></span><span class="hab-pet hab-pop">${ty$(() => drawChar(id, null, 'rire', 'tys' + uidGen()), '')}</span></div><h2>Miette vous rejoint !</h2><p class="hab-tx">🏘️ Une familière <b>Ville</b> : elle peut aller dans toutes les boutiques. Vos 🌿 Nature vont en forêt, vos 💧 Eau sur les lacs.</p><div class="cp-acts"><button class="btn green" data-closemodal="1">Merci Augustine !</button></div></div>`);
  });
}
setTimeout(tyStarterCheck, 4000); setInterval(tyStarterCheck, 15000);

// ================= v242 · LE FILTRE DES TYPES SUR LA CARTE =================
// Le joueur : « ajouter un voile ou filtre montrant le type de zone, pour mieux comprendre ».
// Un bouton 🏷️ (colonne de droite) colore la carte par type : rose = Ville, vert = Nature, bleu = Eau, brun = Montagne,
// blanc-bleu = Glace, avec une petite légende. Désactivé par défaut ; le choix est retenu (S.tyv).
const TYV_COL = { ville: '#efe4cc', nature: '#3fb44a', eau: '#1f7fe0', montagne: '#a8663a', glace: '#e8f6ff' };
function tyvLayers() {
  // v245 : « trop de couleurs ». La ville n'est plus coloriée (c'est la carte normale, beige) : seules la nature, l'eau,
  // la montagne et la glace ressortent. Et le voile s'efface quand on zoome (à 14, on voit les vraies maisons et les icônes).
  const fz = v => ['interpolate', ['linear'], ['zoom'], 11, v, 14, 0];
  return [
    { id: 'tyv-nature', type: 'fill', 'source-layer': 'landcover', filter: ['match', ['get', 'class'], ['wood', 'grass', 'farmland', 'scrub', 'wetland'], true, false], paint: { 'fill-color': TYV_COL.nature, 'fill-opacity': fz(0.35) } },
    { id: 'tyv-parc', type: 'fill', 'source-layer': 'park', paint: { 'fill-color': TYV_COL.nature, 'fill-opacity': fz(0.3) } },
    { id: 'tyv-mont', type: 'fill', 'source-layer': 'landcover', filter: ['match', ['get', 'class'], ['rock'], true, false], paint: { 'fill-color': TYV_COL.montagne, 'fill-opacity': fz(0.5) } },
    { id: 'tyv-glace', type: 'fill', 'source-layer': 'landcover', filter: ['match', ['get', 'class'], ['ice'], true, false], paint: { 'fill-color': TYV_COL.glace, 'fill-opacity': fz(0.85) } },
    { id: 'tyv-eau', type: 'fill', 'source-layer': 'water', paint: { 'fill-color': TYV_COL.eau, 'fill-opacity': fz(0.42) } },
    { id: 'tyv-riv', type: 'line', 'source-layer': 'waterway', paint: { 'line-color': TYV_COL.eau, 'line-opacity': fz(0.7), 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.5, 14, 5] } },
  ];
}
function tyvApply() {
  const on = true; // v243 : toujours affiché (le joueur : « il faudrait que ce filtre soit permanent »)
  ty$(() => {
    if (typeof map === 'undefined' || !map || !map.getSource || !map.getSource('omt')) return;
    const L = tyvLayers();
    if (map.getLayer('tyv-ville')) map.removeLayer('tyv-ville');
    if (on) {
      const st = map.getStyle(), ids = (st.layers || []).map(l => l.id), before = ['b-admin4', 'rd-path', 'rd-minor-c', 'building'].find(id => ids.includes(id));
      for (const l of L) { if (map.getLayer(l.id)) map.removeLayer(l.id); map.addLayer(Object.assign({ source: 'omt' }, l), before); }
    } else for (const l of L) if (map.getLayer(l.id)) map.removeLayer(l.id);
  });
  ty$(() => {
    let lg = document.getElementById('tyvLeg');
    if (on && !lg) { lg = document.createElement('div'); lg.id = 'tyvLeg'; lg.innerHTML = ['ville', 'nature', 'eau', 'montagne', 'glace'].map(t => `<span title="${TY[t].nm}"><i style="background:${TYV_COL[t]}"></i>${TY[t].ico}</span>`).join('') + `<button data-tyguide="1" aria-label="Les types">?</button>`; document.body.appendChild(lg); }
    if (!on && lg) lg.remove();
    const b = document.getElementById('tyvBtn'); if (b) b.classList.toggle('on', on);
  });
}
function tyvBtn() {
  return; // v243 : plus de bouton, le filtre est permanent
  const host = document.querySelector('.zoom'); if (!host || document.getElementById('tyvBtn')) return;
  const b = document.createElement('button'); b.id = 'tyvBtn'; b.className = 'icon-btn tyv-b'; b.setAttribute('aria-label', 'Montrer les types sur la carte'); b.textContent = '🏷️';
  b.addEventListener('click', ev => { ev.stopPropagation(); S.tyv = !S.tyv; save(); tyvApply(); });
  host.insertBefore(b, host.children[1] || null);
}
setInterval(() => { if (typeof map !== 'undefined' && map && map.getSource && map.getSource('omt') && !map.getLayer('tyv-eau')) tyvApply(); }, 1500);
setTimeout(() => { tyvBtn(); tyvApply(); }, 2500);
(() => { const st = document.createElement('style'); st.textContent = `
.tyv-b{font-size:18px}.tyv-b.on{background:#fff1c2;box-shadow:0 0 0 3px #e9c46a}
#tyvLeg{position:fixed;left:12px;bottom:calc(var(--nav-h,78px) + 96px);transform:none;padding:4px 6px!important;gap:4px!important;z-index:30;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:94%;background:rgba(255,250,240,.95);border:2px solid var(--ink);border-radius:14px;padding:5px 8px;box-shadow:0 3px 0 rgba(0,0,0,.15);font:700 11.5px var(--display)}
#tyvLeg span{display:flex;align-items:center;gap:3px;white-space:nowrap}#tyvLeg i{width:12px;height:12px;border-radius:4px;border:1.5px solid rgba(0,0,0,.25)}
#tyvLeg button{width:22px;height:22px;border-radius:50%;border:2px solid var(--ink);background:#fff;font:800 11px var(--display);cursor:pointer}
`; document.head.appendChild(st); })();

(() => { const st = document.createElement('style'); st.textContent = `
.tg{display:flex;flex-direction:column;gap:10px;max-height:80vh;overflow:auto}.tg h2{margin:0;text-align:center}
.tg-rule{margin:0;text-align:center;font-size:14.5px;line-height:1.45;background:#fff6dc;border-radius:12px;padding:8px}
.tg-list{display:flex;flex-direction:column;gap:5px}
.tg-row{display:flex;align-items:center;gap:8px;background:#faf6ee;border-radius:12px;padding:6px 8px}
.tg-sw{width:16px;height:30px;border-radius:6px;border:1.5px solid rgba(0,0,0,.25);flex:none}
.tg-ic{font-size:22px;flex:none}.tg-tx{flex:1;display:flex;flex-direction:column;text-align:left;line-height:1.25}
.tg-tx b{font:800 14px var(--display)}.tg-tx small{font-size:11.5px;color:var(--ink2)}
.tg-row em{font-style:normal;font:800 10.5px var(--display);border-radius:10px;padding:3px 7px;white-space:nowrap}
.tg-ok{background:#dff3e4;color:#2b7a44}.tg-no{background:#eee8dc;color:#9a8f7c}
.tg-foot{margin:0;text-align:center;font-size:13px;color:var(--ink2)}
#modal:not([hidden]) ~ #tyvLeg, body:has(#modal:not([hidden])) #tyvLeg{display:none}
`; document.head.appendChild(st); })();
// v247 : la légende passait encore par-dessus les fenêtres sur iPhone. On la cache en JS dès qu'une fenêtre est ouverte.
setInterval(() => { const lg = document.getElementById('tyvLeg'), m = document.getElementById('modal'); if (!lg) return;
  const open = (m && !m.hidden) || [...document.querySelectorAll('.pt-fx,.ptfx,.overlay,.sheet.open,.fullmodal')].some(e => e.offsetParent !== null);
  lg.style.display = open || (typeof tab !== 'undefined' && tab !== 'carte') ? 'none' : ''; }, 200);
