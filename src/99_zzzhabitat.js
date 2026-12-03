// ================= v230 · LA RENCONTRE D'UN FAMILIER DU QUOTIDIEN (refonte, étape 1) =================
// Un compagnon qui revient d'un lieu-habitat (pour l'instant : une boulangerie → Miette) peut y avoir croisé son familier.
// Après l'écran de retour : la rencontre. « Apprivoiser » (chance selon le niveau du compagnon) ou « Offrir du pain » (+30 %).
// Réussi : il rejoint l'équipe (ou le Familidex). Raté : il retourne se cacher, on revient une autre fois (rien de perdu, sauf le pain offert).
// Le Familidex montre la page « Habitats du quartier » : silhouette + « vit dans les boulangeries » tant qu'on ne l'a pas.
const hab$ = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
function habSt() { if (!S.hab || typeof S.hab !== 'object') S.hab = {}; const s = S.hab; s.got = s.got || {}; s.meet = s.meet || {}; return s; }
const habById = id => HAB_SP.find(h => h.id === id);
function habOf(place) { if (!place) return null; const c = place.cat || (place.osm && place.osm.subclass === 'bakery' ? 'boulangerie' : ''); return HAB_SP.find(h => h.cat === c) || null; }
const habHas = id => Object.values(S.comps || {}).some(c => c && c.sp === id);
function habChance(k, bait) { const lv = hab$(() => S.prog[k].lvl || 1, 1); return Math.min(bait ? 0.95 : 0.85, 0.45 + 0.04 * lv + (bait ? 0.3 : 0)); }
function habBait(h) { return (S.inv || []).find(it => it && !it.equipped && !it.locked && h.bait.test(it.name || '')); }
function habArt(id, mood, cls) { try { return drawChar({ sp: id }, null, mood || 'rire', 'hab' + id + uidGen()); } catch (e) { return ''; } }

// ---------- 1. au retour d'un habitat : une chance de rencontre ----------
GAME.on('trip:return', e => hab$(() => {
  const t = e && e.trip, h = habOf(t && t.dest); if (!h) return;
  const s = habSt(), first = !habHas(h.id) && !s.got[h.id];
  if (Math.random() >= (first ? 0.6 : 0.3)) return;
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
  <div class="hab-sc"><span class="hab-pet">${habArt(h.id, 'content')}</span><span class="hab-box">🥖</span></div>
  <h2>${h.nm === 'Miette' ? 'Une petite souris pointe son museau !' : esc(h.nm) + ' apparaît !'}</h2>
  <p class="hab-tx">${esc(who)} l’a croisée en sortant de la boulangerie. ${esc(h.clue[0])}</p>
  <div class="hab-acts">${bait ? `<button class="btn gold" data-hab="bait"><b>Lui offrir ${esc(bait.name)}</b><small>${c2} % de chances</small></button>` : ''}
  <button class="btn green" data-hab="try"><b>Apprivoiser</b><small>${c1} % de chances</small></button>
  <button class="btn cream sm" data-hab="leave">La laisser partir</button></div>
  ${bait ? '' : `<p class="small hab-tip">Astuce : avec ${esc(h.baitNm)} dans le sac, c’est bien plus facile.</p>`}</div>`);
}
function habTry(useBait) {
  const s = habSt(), P = s.pend; if (!P) return; const h = habById(P.sp), k = habK || S.sel;
  let bait = null; if (useBait) { bait = habBait(h); if (bait) S.inv = S.inv.filter(it => it !== bait); }
  const ok = Math.random() < habChance(k, !!bait);
  s.pend = null;
  if (!ok) { save(); showModal(`<div class="hab-m"><div class="hab-sc"><span class="hab-pet hab-hide">${habArt(h.id, 'content')}</span><span class="hab-box">🥖</span></div><h2>Elle retourne se cacher…</h2><p class="hab-tx">${bait ? 'Elle a grignoté le pain, mais elle est encore timide.' : 'Elle est encore un peu timide.'} Revenez une autre fois à la boulangerie : elle vous reconnaîtra.</p><div class="cp-acts"><button class="btn cream" data-closemodal="1">D’accord</button></div></div>`); return; }
  const before = new Set(Object.keys(S.comps));
  addComp({ sp: h.id, from: { how: 'rencontre', place: P.place } });
  const id = Object.keys(S.comps).find(x => !before.has(x)), c = id && S.comps[id];
  s.got[h.id] = (s.got[h.id] || 0) + 1; save();
  const inTeam = hab$(() => teamIds().includes(id), false);
  showModal(`<div class="hab-m win"><span class="eco-kick">Nouveau familier</span><div class="hab-sc"><span class="hab-rays"></span><span class="hab-pet hab-pop">${hab$(() => drawChar(id, null, 'rire', 'habw' + uidGen()), habArt(h.id))}</span></div><h2>${esc(c ? c.name : h.nm)} vous suit !</h2><p class="hab-tx">${inTeam ? 'Elle rejoint votre équipe.' : 'Votre équipe est complète : elle vous attend dans le Familidex 📖.'}</p><div class="cp-acts"><button class="btn green" data-closemodal="1">Bienvenue !</button></div></div>`);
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
  const h = orig.apply(this, arguments);
  const cards = HAB_SP.map(f => { const got = habHas(f.id); return `<button class="hab-c ${got ? 'got' : 'no'}" data-habinfo="${f.id}"><span class="hab-ci">${habArt(f.id, got ? 'rire' : 'content')}${got ? '' : '<em>?</em>'}</span><b>${got ? esc(f.nm) : '???'}</b><small>vit dans ${esc(f.lieu)}</small></button>`; }).join('');
  const n = HAB_SP.filter(f => habHas(f.id)).length;
  return h.replace('<h3 class="fdx-h">Équipe', `<h3 class="fdx-h">Habitats du quartier <small>${n}/${HAB_SP.length}</small></h3><div class="hab-row">${cards}</div><h3 class="fdx-h">Équipe`);
})(fdxHTML);
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-habinfo]'); if (!b) return; ev.stopPropagation();
  const f = habById(b.dataset.habinfo); if (!f) return;
  toast(habHas(f.id) ? `${f.nm} : ${f.bio}` : `Envoyez un compagnon dans ${f.lieu} : ${f.clue[1].charAt(0).toLowerCase() + f.clue[1].slice(1)}`);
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
window.__hab = { force: (k) => { habSt().pend = { sp: 'miette', k: k || S.sel, place: 'Boulangerie du coin' }; habShow(); }, st: () => habSt(), draw: id => habArt(id || 'miette'), ears: e => { SPECIES.miette.parts.ears = e; } };
