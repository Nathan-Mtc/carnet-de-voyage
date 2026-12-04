// ================= v230 · LA RENCONTRE D'UN FAMILIER DU QUOTIDIEN (refonte, étape 1) =================
// Un compagnon qui revient d'un lieu-habitat (pour l'instant : une boulangerie → Miette) peut y avoir croisé son familier.
// Après l'écran de retour : la rencontre. « Apprivoiser » (chance selon le niveau du compagnon) ou « Offrir du pain » (+30 %).
// Réussi : il rejoint l'équipe (ou le Familidex). Raté : il retourne se cacher, on revient une autre fois (rien de perdu, sauf le pain offert).
// Le Familidex montre la page « Habitats du quartier » : silhouette + « vit dans les boulangeries » tant qu'on ne l'a pas.
const hab$ = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
function habSt() { if (!S.hab || typeof S.hab !== 'object') S.hab = {}; const s = S.hab; s.got = s.got || {}; s.meet = s.meet || {}; return s; }
const habById = id => HAB_SP.find(h => h.id === id);
// v231 : quels familiers vivent là ? (région, coin, type de lieu ; les rares autour d'un endroit précis)
// passerelles : parcs et jardins (ville → nature), quais et ports (ville → eau), belvédères (nature → montagne)
const HAB_ALT = { lac: ['plage', 'etang', 'port'], riviere: ['port'], montagne: ['belvedere', 'sentier', 'glacier'], neige: ['glacier'], rocher: ['belvedere', 'sentier'], campagne: ['campagne', 'ferme', 'sentier'], foret: ['foret', 'sentier', 'parc', 'jardin'] };
function habCands(place) {
  if (!place || place.lon == null) return [];
  const c = place.cat || (place.osm && place.osm.subclass === 'bakery' ? 'boulangerie' : '');
  const R = hab$(() => regionAt(place.lon, place.lat), null), Z = hab$(() => rgZoneAt(place.lon, place.lat), null);
  return HAB_SP.filter(h => {
    if (h.reg && (!R || R.id !== h.reg)) return false;
    if (h.zone && (!Z || Z.id !== h.zone)) return false;
    if (h.at) return hab$(() => kmBetween(place, { lon: h.at[0], lat: h.at[1] }), 999) <= h.at[2];
    const cats = h.cats || [h.cat]; return !!c && cats.some(x => x === c || (HAB_ALT[x] || []).includes(c));
  });
}
function habOf(place) {
  const L = habCands(place); if (!L.length) return null;
  const W = L.map(h => h.rare ? 0.12 : 1), tot = W.reduce((a, b) => a + b, 0); let r = Math.random() * tot;
  for (let i = 0; i < L.length; i++) { r -= W[i]; if (r <= 0) return L[i]; } return L[L.length - 1];
}
const habHas = id => Object.values(S.comps || {}).some(c => c && c.sp === id);
function habChance(k, bait) { const lv = hab$(() => S.prog[k].lvl || 1, 1); return Math.min(bait ? 0.95 : 0.85, 0.45 + 0.04 * lv + (bait ? 0.3 : 0)); }
function habBait(h) { if (!h.bait) return null; return (S.inv || []).find(it => it && !it.equipped && !it.locked && h.bait.test(it.name || '')); }
function habArt(id, mood, cls) { try { return drawChar({ sp: id }, null, mood || 'rire', 'hab' + id + uidGen()); } catch (e) { return ''; } }

// ---------- 1. au retour d'un habitat : une chance de rencontre ----------
GAME.on('trip:return', e => hab$(() => {
  const t = e && e.trip, h = habOf(t && t.dest); if (!h) return;
  const s = habSt(), first = !habHas(h.id) && !s.got[h.id];
  if (Math.random() >= (h.rare ? 0.25 : first ? 0.6 : 0.3)) return;
  s.pend = { sp: h.id, k: e.who, place: (t.dest && t.dest.name) || '' }; s.meet[h.id] = (s.meet[h.id] || 0) + 1; save();
}));

// ---------- 2. la fenêtre de rencontre (quand plus rien d'autre n'est ouvert) ----------
let habK = null;
function habShow() {
  const s = habSt(), P = s.pend; if (!P) return;
  const h = habById(P.sp); if (!h) { s.pend = null; return; }
  const m = $('modal'); if (!m || !m.hidden || document.getElementById('ptFx') || document.getElementById('gvX')) return;
  const k = P.k && S.comps[P.k] ? P.k : S.sel, who = CHARS[k] ? CHARS[k].name : 'Votre compagnon', bait = habBait(h);
  const c1 = Math.round(habChance(k, false) * 100), c2 = Math.round(habChance(k, true) * 100);
  habK = k;
  showModal(`<div class="hab-m"><span class="eco-kick">Rencontre${P.place ? ' · ' + esc(P.place) : ''}</span>
  <div class="hab-sc"><span class="hab-pet">${habArt(h.id, 'content')}</span>${h.id === 'miette' ? '<span class="hab-box">🥖</span>' : ''}</div>
  <h2>${h.id === 'miette' ? 'Une petite souris pointe son museau !' : `${esc(h.art.charAt(0).toUpperCase() + h.art.slice(1))} apparaît !`}${h.rare ? ' <span class="hab-rare">★ rare</span>' : ''}</h2>
  <p class="hab-tx">${esc(who)} l’a croisé${h.fem ? 'e' : ''} ${h.sec === 'ville' ? 'en sortant' : 'en chemin'}. ${esc(h.clue[0] || '')}</p>
  <div class="hab-acts">${bait ? `<button class="btn gold" data-hab="bait"><b>Lui offrir ${esc(bait.name)}</b><small>${c2} % de chances</small></button>` : ''}
  <button class="btn green" data-hab="try"><b>Apprivoiser</b><small>${c1} % de chances</small></button>
  <button class="btn cream sm" data-hab="leave">La laisser partir</button></div>
  ${bait || !h.baitNm ? '' : `<p class="small hab-tip">Astuce : avec ${esc(h.baitNm)} dans le sac, c’est bien plus facile.</p>`}</div>`);
}
function habTry(useBait) {
  const s = habSt(), P = s.pend; if (!P) return; const h = habById(P.sp), k = habK || S.sel;
  let bait = null; if (useBait) { bait = habBait(h); if (bait) S.inv = S.inv.filter(it => it !== bait); }
  const ok = Math.random() < habChance(k, !!bait);
  s.pend = null;
  if (!ok) { save(); showModal(`<div class="hab-m"><div class="hab-sc"><span class="hab-pet hab-hide">${habArt(h.id, 'content')}</span></div><h2>${h.fem ? 'Elle' : 'Il'} retourne se cacher…</h2><p class="hab-tx">${bait ? 'Le cadeau est mangé, mais c’est encore un peu timide.' : 'Encore un peu timide.'} Revenez une autre fois : on vous reconnaîtra.</p><div class="cp-acts"><button class="btn cream" data-closemodal="1">D’accord</button></div></div>`); return; }
  const before = new Set(Object.keys(S.comps));
  addComp({ sp: h.id, from: { how: 'rencontre', place: P.place } });
  const id = Object.keys(S.comps).find(x => !before.has(x)), c = id && S.comps[id];
  s.got[h.id] = (s.got[h.id] || 0) + 1; save();
  const inTeam = hab$(() => teamIds().includes(id), false);
  showModal(`<div class="hab-m win"><span class="eco-kick">Nouveau familier</span><div class="hab-sc"><span class="hab-rays"></span><span class="hab-pet hab-pop">${hab$(() => drawChar(id, null, 'rire', 'habw' + uidGen()), habArt(h.id))}</span></div><h2>${esc(c ? c.name : h.nm)} vous suit !</h2><p class="hab-tx">${inTeam ? 'Rejoint votre équipe !' : 'Votre équipe est complète : rendez-vous dans le Familidex 📖.'}</p><div class="cp-acts"><button class="btn green" data-closemodal="1">Bienvenue !</button></div></div>`);
  try { confetti(false); } catch (e) {}
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-hab]'); if (!b) return; ev.stopPropagation();
  const a = b.dataset.hab;
  if (a === 'try') habTry(false); else if (a === 'bait') habTry(true);
  else if (a === 'leave') { habSt().pend = null; save(); $('modal').hidden = true; }
}, true);
(() => {
  const go = () => { const m = $('modal'); if (!m) return setTimeout(go, 800); new MutationObserver(() => { if (m.hidden && habSt().pend) setTimeout(habShow, 500); }).observe(m, { attributes: true, attributeFilter: ['hidden'] }); setTimeout(habShow, 2500); };
  setTimeout(go, 500);
})();

// ---------- 3. la page « Habitats du quartier » du Familidex ----------
if (typeof fdxHTML === 'function') fdxHTML = (orig => function () {
  const h = orig.apply(this, arguments), rid = habRegNow(), L = HAB_SP.filter(f => f.reg === rid); if (!L.length) return h;
  const n = L.filter(f => habHas(f.id)).length;
  return h.replace('<h3 class="fdx-h">Équipe', `<button class="hab-fam" data-zrfam="${rid}"><span>🐾</span><span><b>Familiers de ${esc(gvNm ? gvNm(rid) : rid)}</b><small>${n}/${L.length} découverts · voir les silhouettes</small></span><i>›</i></button><h3 class="fdx-h">Équipe`);
})(fdxHTML);
function habRegNow() { return hab$(() => (rcFront() || rgHome()).id, null) || hab$(() => rgHome().id, 'ara'); }

// ---------- 4. le carnet de région : « Tampons » | « Familiers » ----------
let habFamMode = false;
function habFamHTML(rid) {
  const L = HAB_SP.filter(f => f.reg === rid), n = L.filter(f => habHas(f.id)).length;
  let h = `<p class="zr-sum"><b>${n}/${L.length} familiers découverts</b> · touchez une silhouette pour savoir où la chercher</p>`;
  for (const [sec, ico, tn] of HAB_SEC) {
    const G = L.filter(f => f.sec === sec).sort((a, b) => (a.rare || 0) - (b.rare || 0)); if (!G.length) continue;
    const k = G.filter(f => habHas(f.id)).length;
    h += `<h4 class="zr-th">${ico} ${esc(tn)} <small>${k}/${G.length}</small></h4><div class="hab-grid">${G.map(f => { const got = habHas(f.id); return `<button class="hab-c ${got ? 'got' : 'no'}${f.rare ? ' rare' : ''}" data-habinfo="${f.id}">${f.rare ? '<i class="hab-st">★</i>' : ''}<span class="hab-ci">${habArt(f.id, got ? 'rire' : 'content')}${got ? '' : '<em>?</em>'}</span><b>${got ? esc(f.nm) : '???'}</b><small>${esc(f.rare ? f.lieu.replace(/^très rare · /, '') : f.lieu)}</small></button>`; }).join('')}</div>`;
  }
  return h;
}
if (typeof zrHTML === 'function') zrHTML = (orig => function (rid) {
  const h = orig.apply(this, arguments), id = hab$(() => zrCur, rid), L = HAB_SP.filter(f => f.reg === id);
  if (!L.length) return h;
  const n = L.filter(f => habHas(f.id)).length;
  const sw = `<div class="hab-sw"><button class="${habFamMode ? '' : 'on'}" data-zrfam="0">📒 Tampons</button><button class="${habFamMode ? 'on' : ''}" data-zrfam="${id}">🐾 Familiers <small>${n}/${L.length}</small></button></div>`;
  if (!habFamMode) return h.replace('<div class="zr-bar">', sw + '<div class="zr-bar">');
  // mode familiers : on garde l'en-tête et les onglets de régions, on remplace le reste
  const cut = h.indexOf('<div class="zr-bar">'); if (cut < 0) return h;
  return h.slice(0, cut) + sw + habFamHTML(id) + '</div>';
})(zrHTML);
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-zrfam]'); if (!b) return; ev.stopPropagation();
  const v = b.dataset.zrfam; habFamMode = v !== '0'; zrPage(v !== '0' ? v : null);
}, true);
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-habinfo]'); if (!b) return; ev.stopPropagation();
  const f = habById(b.dataset.habinfo); if (!f) return;
  toast(habHas(f.id) ? `${f.nm} : ${f.art}.` : f.rare ? `${f.lieu.replace('très rare · ', 'Très rare : à chercher autour de ')}.` : `Envoyez un compagnon dans ${f.lieu}${f.zone ? '' : ' de la région'} : on peut y croiser ${f.art}.`);
}, true);

(() => {
  const st = document.createElement('style');
  st.textContent = `
.hab-m{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
.hab-m h2{margin:4px 0 0}
.hab-sc{position:relative;width:200px;height:170px;display:grid;place-items:end center}
.hab-pet{position:relative;z-index:1;width:150px;height:150px;animation:habPeek 1.2s cubic-bezier(.3,1.6,.5,1) both}
.hab-pet svg{width:100%;height:100%}
.hab-box{position:absolute;bottom:-6px;z-index:2;font-size:64px;filter:drop-shadow(0 3px 0 rgba(0,0,0,.15))}
@keyframes habPeek{0%{transform:translateY(70px) scale(.8)}60%{transform:translateY(-6px)}100%{transform:none}}
.hab-hide{animation:habHide 1s ease-in forwards}
@keyframes habHide{to{transform:translateY(80px) scale(.8);opacity:.2}}
.hab-pop{animation:habPop .7s cubic-bezier(.3,1.7,.5,1) both,ptBob2 2s ease-in-out .7s infinite}
@keyframes habPop{from{transform:scale(0)}to{transform:none}}
.hab-rays{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(242,193,78,.35) 0 9deg,transparent 9deg 24deg);animation:rays 8s linear infinite;-webkit-mask:radial-gradient(circle,#000 25%,transparent 70%);mask:radial-gradient(circle,#000 25%,transparent 70%)}
.hab-tx{margin:0;font-size:14px;color:var(--ink2);max-width:320px}
.hab-acts{display:flex;flex-direction:column;gap:8px;width:100%;max-width:300px;margin-top:6px}
.hab-acts .btn{display:flex;flex-direction:column;align-items:center}.hab-acts .btn small{font-weight:700;opacity:.85}
.hab-tip{margin:2px 0 0;color:var(--ink2)}
.hab-rare{font:800 12px var(--display);color:#fff;background:${'#b58ce8'};border-radius:99px;padding:2px 8px;vertical-align:middle}
.hab-fam{width:100%;display:flex;align-items:center;gap:10px;margin:4px 0;padding:9px 12px;border-radius:16px;border:2.5px solid var(--ink);background:linear-gradient(120deg,#fff4cf,#f1e9ff);cursor:pointer;font:inherit;color:var(--ink);text-align:left;box-shadow:0 3px 0 var(--ink)}
.hab-fam>span:first-child{font-size:26px}.hab-fam span{display:flex;flex-direction:column}.hab-fam b{font:800 15px var(--display)}.hab-fam small{font-size:11.5px;color:var(--ink2)}.hab-fam i{margin-left:auto;font-style:normal;font-size:22px}
.hab-sw{display:flex;gap:6px;background:#efe6d3;border-radius:99px;padding:4px;margin:6px 0}
.hab-sw button{flex:1;border:0;background:none;border-radius:99px;padding:7px;font:800 14px var(--display);color:var(--ink2);cursor:pointer}.hab-sw button.on{background:#fff;color:var(--ink);box-shadow:0 2px 0 rgba(74,53,40,.18)}
.hab-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;margin-bottom:8px}
.hab-c.rare{border-color:#b58ce8}.hab-c.rare.no{background:#f4effc}
.hab-st{position:absolute;top:-6px;right:-4px;font-style:normal;font:800 12px var(--display);color:#fff;background:#b58ce8;border-radius:99px;padding:1px 6px}
.hab-c{position:relative}
.hab-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
.hab-c{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 4px;border-radius:14px;background:#fffaf0;border:2.5px solid #e9c46a;cursor:pointer;font:inherit;color:var(--ink)}
.hab-c.no{border-style:dashed;border-color:var(--line);background:#f6f1e6}
.hab-ci{position:relative;width:60px;height:60px;display:grid;place-items:center}.hab-ci svg{width:100%;height:100%}
.hab-c.no .hab-ci svg{filter:brightness(0);opacity:.18}
.hab-c.no em{position:absolute;font:800 22px var(--display);font-style:normal;color:#b5a891}
.hab-c b{font:800 13px var(--display)}.hab-c small{font-size:10px;color:var(--ink2)}
`;
  document.head.appendChild(st);
})();
window.__hab = { force: (k) => { habSt().pend = { sp: 'miette', k: k || S.sel, place: 'Boulangerie du coin' }; habShow(); }, st: () => habSt(), draw: id => habArt(id || 'miette'), ids: () => HAB_SP.map(h => h.id), cands: (lon, lat, cat) => habCands({ lon, lat, cat }).map(h => h.id), reg: (lon, lat) => hab$(() => regionAt(lon, lat).id, null), ears: e => { SPECIES.miette.parts.ears = e; } };

// ================= v235 · TOUCHER LA NATURE SUR LA CARTE =================
// Toucher une forêt, un lac, une rivière, un sommet, un glacier, des vignes… : le jeu lit ce qu'il y a VRAIMENT à cet endroit
// (couches déjà dessinées de la carte) au lieu d'inventer un « Coin sauvage ». La balade part comme un voyage normal ;
// au retour, on peut croiser un familier de ce paysage. Si un village est juste sous le doigt, on garde le village.
const NAT_LC = { wood: 'foret', forest: 'foret', grass: 'campagne', meadow: 'campagne', scrub: 'campagne', heath: 'campagne', farmland: 'campagne', ice: 'neige', glacier: 'neige', rock: 'rocher', wetland: 'etang', vineyard: 'vigne', orchard: 'verger', sand: 'plage', beach: 'plage' };
const NAT_TXT = { foret: ['🌲', 'Forêt'], campagne: ['🌼', 'Prairie'], neige: ['🏔️', 'Glacier'], rocher: ['⛰️', 'Rochers'], etang: ['🪷', 'Étang'], vigne: ['🍇', 'Vignes'], verger: ['🍎', 'Vergers'], plage: ['🏖️', 'Plage'], lac: ['💧', 'Lac'], riviere: ['🏞️', 'Rivière'], montagne: ['⛰️', 'Sommet'] };
const NAT_TAGS = { foret: ['foret'], campagne: ['campagne'], neige: ['neige', 'montagne'], rocher: ['montagne'], etang: ['lac'], vigne: ['campagne'], verger: ['campagne'], plage: ['mer'], lac: ['lac'], riviere: ['lac', 'campagne'], montagne: ['montagne'] };
function natAt(lon, lat) {
  if (typeof map === 'undefined' || !map || !map.queryRenderedFeatures || !map.getLayer || !map.getLayer('lc')) return null;
  const p = map.project([lon, lat]), box = r => [[p.x - r, p.y - r], [p.x + r, p.y + r]];
  const q = (r, layers) => hab$(() => map.queryRenderedFeatures(box(r), { layers: layers.filter(l => map.getLayer(l)) }), []);
  const nm = f => f && f.properties && (f.properties['name:fr'] || f.properties.name || f.properties.name_int) || '';
  // 1. un sommet sous le doigt
  const pk = q(14, ['peak'])[0];
  if (pk && nm(pk)) { const e = pk.properties.ele; return { cat: 'montagne', ele: e ? Math.round(e) : 0, name: `${nm(pk)}${e ? ` (${Math.round(e).toLocaleString('fr-FR')} m)` : ''}` }; }
  // 2. de l'eau
  const w = q(3, ['water'])[0];
  if (w) { const c = w.properties.class; if (c === 'ocean' || c === 'sea') return null; const lab = q(70, ['water-name'])[0], ww = q(6, ['waterway'])[0];
    if (c === 'river' || (ww && !lab)) return { cat: 'riviere', name: nm(ww) || nm(lab) || '' };
    return { cat: c === 'pond' ? 'etang' : 'lac', name: nm(lab) || '' }; }
  const ww = q(5, ['waterway'])[0]; if (ww) return { cat: 'riviere', name: nm(ww) };
  // 3. un parc naturel, puis ce qui pousse là
  const pa = q(2, ['park'])[0], lc = q(2, ['lc'])[0];
  let cat = lc ? (NAT_LC[lc.properties.subclass] || NAT_LC[lc.properties.class]) : null;
  if (!cat && pa) cat = 'foret';
  if (!cat) return null;
  const pc = pa ? String(pa.properties.class || pa.properties.subclass || '') : '';
  return { cat, name: nm(pa) || '', res: /national|reserve|protected|nature/.test(pc) ? 1 : 0 };
}
pickPoint = (orig => function (lon, lat) {
  if (S.trips[S.sel]) return orig.apply(this, arguments);
  // un vrai lieu juste sous le doigt : on le garde
  const near = hab$(() => { const p = map.project([lon, lat]); let bd = 1e9; for (const P of PLACES) { const q = map.project([P.lon, P.lat]), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) bd = d; } return bd; }, 1e9);
  if (near <= 26) return orig.apply(this, arguments);
  // v237 : le nom du vrai village le plus proche (et non la grande ville du jeu la plus proche, parfois à 150 km)
  const town = hab$(() => { let b = null, bd = 1e9; for (const c of geoLayersCities()) { const d = kmBetween({ lon, lat }, { lon: c.lon, lat: c.lat }); if (d < bd) { bd = d; b = c; } } return b && bd < 40 ? b.n : ''; }, '');
  let N = hab$(() => natAt(lon, lat), null);
  if (!N) { if (!hab$(() => isLand(lon, lat), true)) return orig.apply(this, arguments); N = { cat: 'campagne', name: '', wild: 1 }; } // la carte ne dit rien : un coin de campagne, au bon endroit
  const T = N.wild ? ['🌿', 'Coin de nature'] : (NAT_TXT[N.cat] || ['🌿', 'Nature']);
  const zn = hab$(() => { const Z = rgZoneAt(lon, lat); if (Z && Z.n) return Z.n; const R = regionAt(lon, lat); return R ? (R.short || R.name) : ''; }, '');
  const name = N.name ? (N.cat === 'montagne' || /^(lac|étang|forêt|bois|parc|rivière|le |la |l’|l')/i.test(N.name) ? N.name : `${T[1]} · ${N.name}`) : `${T[1]}${town ? ` près de ${town}` : zn ? ` · ${zn}` : ''}`;
  const POIC = { lac: 'etang', montagne: 'belvedere', rocher: 'belvedere', neige: 'glacier' }; // des types de lieu que tout le jeu connaît déjà
  plan.dest = { id: null, name: `${T[0]} ${name}`, country: '', lat, lon, tags: NAT_TAGS[N.cat] || ['campagne'], special: null, cat: POIC[N.cat] || N.cat, nat: N.cat, ele: N.ele || 0, res: N.res || 0, wname: N.name || '' };
  openSheet('voyage'); drawMarks();
})(pickPoint);
window.__hab.nat = natAt; window.__hab.cells = () => Object.keys(exState().c).length; window.__hab.pick = (lon, lat) => { pickPoint(lon, lat); return plan.dest && plan.dest.name + ' / ' + plan.dest.cat; };

// v236 : lien d'essai ?decouvrir=10 : lève la brume sur les N coins les plus proches de la région de départ (une fois par nombre et par partie)
(() => { try {
  const n = +(new URLSearchParams(location.search).get('decouvrir') || 0); if (!(n > 0 && n <= 80)) return;
  setTimeout(() => hab$(() => {
    const s = habSt(); s.gifts = s.gifts || {}; if (s.gifts['z' + n]) return; s.gifts['z' + n] = 1;
    const h = homeObj(), R = regionAt(h.lon, h.lat), X = exState();
    const pts = RG_ZPTS.filter(p => RG_ZONES[p[2]] && RG_ZONES[p[2]].r === (R && R.id)).map(p => ({ c: exCellOf(p[0], p[1]), d: kmBetween(h, { lon: p[0], lat: p[1] }) }))
      .filter(p => !X.c[p.c]).sort((a, b) => a.d - b.d);
    const ids = [...new Set(pts.map(p => p.c))].slice(0, n);
    exReveal(ids); save(); toast(`🗺️ ${ids.length} nouveaux coins de ${R ? (R.short || R.name) : 'la région'} sortent de la brume !`);
  }), 3000);
} catch (e) {} })();
