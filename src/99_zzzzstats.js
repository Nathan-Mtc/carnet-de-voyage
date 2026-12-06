// ================= v248 · LES STATS : ÉNERGIE, SAC, NIVEAU =================
// Le joueur (04/12) : « juste lvl 1, 30, 50, ça n'apporte rien » ; « il faut voir visuellement ce que les futures améliorations
// donnent, une zone fantôme, qu'on se dise : il reste du chemin ». Décidé (maquette validée) :
// • ❤️ ÉNERGIE : barre sous chaque portrait. Un voyage en coûte (selon la distance et la difficulté du lieu). Elle remonte
//   seule (pleine en 4 h, pas pendant un voyage) ou d'un coup avec un goûter (objet de nourriture). Sans assez d'énergie,
//   on ne part pas (le coût est annoncé avant, aucune punition cachée).
// • 🎒 SAC : nombre de sortes d'objets rapportées (3 au niveau 1, +1 tous les 10 niveaux, 8 au niveau 50) ; remplace la règle
//   des 3 / 4 / 5 sortes selon la distance (99_zzzbutin.js).
// • ⭐ EXPÉRIENCE selon le voyage : lieu jamais visité ×2, déjà vu ×1, puis de moins en moins si on refait le même lieu
//   proche ; + un bonus de distance. Niveau maximum 50.
// • Fiche du familier : barres pleines = maintenant, pointillés = à gagner jusqu'au niveau 50, et le « chemin » des paliers.
// État : S.stx = { e: { k: { v, t } }, v: { lieu: nombre de visites } }.
const STX_MAXLV = 50;
const stx$ = (f, d) => { try { return f(); } catch (e) { console.error('stats', e); return d; } };
const stxS = () => { if (!S.stx || typeof S.stx !== 'object') S.stx = { e: {}, v: {} }; S.stx.e = S.stx.e || {}; S.stx.v = S.stx.v || {}; return S.stx; };
const stxLv = k => Math.min(STX_MAXLV, (S.prog && S.prog[k] && S.prog[k].lvl) || 1);
let nrgMax = k => 50 + 5 * stxLv(k);                       // 55 au niveau 1 → 300 au niveau 50
const sacOf = k => 3 + Math.floor(stxLv(k) / 10);           // 3 → 8
const stxTuto = () => { try { return typeof tuOn === 'function' && tuOn(); } catch (e) { return false; } };
function nrgOf(k) {
  const X = stxS(), now = Date.now(), M = nrgMax(k);
  let e = X.e[k]; if (!e) e = X.e[k] = { v: M, t: now };
  if (!(S.trips && S.trips[k])) e.v = Math.min(M, e.v + (now - e.t) / 60000 * M / 240);
  e.t = now; e.v = Math.max(0, Math.min(M, e.v));
  return e.v;
}
const nrgAdd = (k, n) => { nrgOf(k); const e = stxS().e[k]; e.v = Math.max(0, Math.min(nrgMax(k), e.v + n)); };
// coût d'un voyage (v249) : 10 + 5,7 × √km ; lieu difficile (palier 2 / 3) : +10 / +20.
// Énergie pleine = jusqu'où on peut aller : ~60 km au niveau 1, ~400 km au niveau 15, ~1 100 km au niveau 30.
function nrgCost(dest) {
  if (!dest) return 0;
  const km = stx$(() => kmBetween(homeObj(), dest), 0) || 0;
  const n = stx$(() => (typeof tyReq === 'function' ? (tyReq(dest) || {}).n : 1), 1) || 1;
  return Math.round(10 + 5.7 * Math.sqrt(km)) + (n - 1) * 10;
}
const stxKey = d => d ? `${(+d.lon).toFixed(3)}:${(+d.lat).toFixed(3)}` : '';
// multiplicateur d'expérience selon la nouveauté du lieu (et la distance)
function stxNovelty(dest, km) {
  const v = stxS().v[stxKey(dest)] || 0;
  if (!v) return { m: 2, lbl: 'lieu nouveau' };
  if (v === 1) return { m: 1, lbl: '' };
  if (km >= 30) return { m: 0.7, lbl: 'déjà visité' };
  return { m: v === 2 ? 0.5 : 0.2, lbl: 'déjà visité' };
}
const stxDistXP = km => Math.round(6 * Math.sqrt(Math.max(0, km)));
// goûters : les objets de nourriture (cat 'n')
const snackOf = () => (S.inv || []).filter(i => i && i.cat === 'n' && !i.special && !i.qid).sort((a, b) => (a.rarity || 0) - (b.rarity || 0))[0];
const snackVal = it => 15 + 10 * ((it && it.rarity) || 0);
function stxSnack(k) {
  const it = snackOf(); if (!it) { toast('Pas de goûter dans le sac : récoltez de la nourriture près de chez vous (boulangerie, marché…).'); return; }
  S.inv.splice(S.inv.indexOf(it), 1); const g = snackVal(it); nrgAdd(k, g); save();
  toast(`${CHARS[k].name} mange « ${it.name} » : +${g} ❤️`);
  stx$(() => renderComps()); stx$(() => renderPanel());
}

const stxLvFor = c => Math.min(STX_MAXLV, Math.max(1, Math.ceil((c - 50) / 5)));
const stxMaxKm = k => Math.round(Math.pow(Math.max(0, nrgMax(k) - 10) / 5.7, 2));
function stxWait(k, c) { const m = Math.ceil((c - nrgOf(k)) / (nrgMax(k) / 240)); return m < 60 ? `${Math.max(1, m)} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; }
// ---------- départ : on paie l'énergie, ou on ne part pas ----------
startTrip = (orig => function () {
  const k = S.sel, dest = plan.dest;
  if (!k || !dest || stxTuto()) return orig.apply(this, arguments);
  const c = nrgCost(dest), v = nrgOf(k);
  if (c > nrgMax(k)) { toast(`Trop loin pour ${CHARS[k].name} : il faut le niveau ${stxLvFor(c)}.`); return; }
  if (v < c) { toast(`${CHARS[k].name} n’a pas assez d’énergie (${Math.floor(v)} / ${c} ❤️). Un goûter, ou un peu de repos !`); stx$(() => renderPanel()); return; }
  const before = S.trips[k], r = orig.apply(this, arguments);
  stx$(() => { const t = S.trips[k]; if (t && t !== before && !t.stxPaid) { t.stxPaid = c; t.stxKm = Math.round(kmBetween(t.from || homeObj(), t.dest)); stxS().e[k].v = Math.max(0, v - c); save(); renderComps(); } });
  return r;
})(startTrip);

// ---------- retour : l'expérience dépend du voyage ; niveau maximum 50 ----------
let stxMul = null;
addXP = (orig => function (k, amount) {
  const p = S.prog && S.prog[k];
  if (p && p.lvl >= STX_MAXLV) { p.xp = 0; return 0; }
  if (stxMul && stxMul.k === k) { amount = Math.round(amount * stxMul.m + stxMul.add); stxMul = null; }
  const g = orig.call(this, k, amount, arguments[2]);
  if (p && p.lvl >= STX_MAXLV) { p.lvl = STX_MAXLV; p.xp = 0; }
  return g;
})(addXP);
collect = (orig => function () {
  const k = S.sel, t = S.trips && S.trips[k];
  if (t && t.done && !t.tuto && t.dest) stx$(() => {
    const km = t.stxKm != null ? t.stxKm : Math.round(t.dist || 0), N = stxNovelty(t.dest, km);
    stxMul = { k, m: N.m, add: stxDistXP(km) };
    t.stxNote = N.lbl; const key = stxKey(t.dest); stxS().v[key] = (stxS().v[key] || 0) + 1;
  });
  try { return orig.apply(this, arguments); } finally { stxMul = null; }
})(collect);

// ---------- le sac : nombre de sortes d'objets rapportées ----------
if (typeof lootTrim === 'function') lootTrim = (orig => function (t, k) {
  if (!t || !t.bag) return;
  const d = t.dist; t.dist = 0; // neutralise la règle par distance : on réécrit le plafond ci-dessous
  const K = sacOf(k || t.comp), bag = t.bag;
  // on reprend la logique d'origine avec la taille du sac (on appelle l'original pour les règles « importants d'abord »)
  try {
    if (K <= 3) return orig.call(this, t, k);
    const keepImp = it => !!(it.special || it.tresor || it.mys || it.xpr || it.usb || it.f3 || it.map || it.cap || it.trophy || it.quest || it.qid);
    let want = new Set(); try { want = btWanted(); } catch (e) {}
    const kinds = new Map();
    for (const it of bag) { if (!kinds.has(it.name)) kinds.set(it.name, { r: 0, n: 0, imp: false, L: [] }); const g = kinds.get(it.name); g.L.push(it); g.n++; g.r = Math.max(g.r, it.rarity || 0); if (keepImp(it) || want.has(it.name)) g.imp = true; }
    const all = [...kinds.values()], imp = all.filter(g => g.imp), rest = all.filter(g => !g.imp).sort((a, b) => (b.r - a.r) || (b.n - a.n));
    const chosen = [...imp, ...rest.slice(0, Math.max(1, K - imp.length))], before = bag.length;
    t.bag = chosen.flatMap(g => g.imp ? g.L : g.L.slice(0, 3)); t.trimmed = before - t.bag.length;
  } finally { t.dist = d; }
})(lootTrim);

// ---------- v249 · l'énergie remplace l'ancienne portée (Endurance / boussole / plats d'endurance) ----------
if (typeof dfRange === 'function') dfRange = (orig => function (k) {
  const R = orig.apply(this, arguments) || {};
  if (!CHARS[k]) return R;
  const km = stxMaxKm(k);
  return Object.assign({}, R, { km, parts: [{ id: 'base', lbl: 'Énergie pleine', km }], sum: km });
})(dfRange);
if (typeof dfCheck === 'function') dfCheck = (orig => function (k, d) {
  const C = orig.apply(this, arguments) || {};
  return Object.assign({}, C, { ok: true, ex: false, msg: '' });
})(dfCheck);

// v251 : plus de compagnon de route
if (typeof eqPlanDuo === 'function') eqPlanDuo = () => { try { plan.eqDuo = null; } catch (e) {} return null; };

// ---------- 1 · barre d'énergie sous chaque portrait ----------
renderComps = (orig => function () {
  const r = orig.apply(this, arguments);
  stx$(() => document.querySelectorAll('#hudComps .hc-btn[data-sel]').forEach(b => {
    const k = b.dataset.sel; if (!CHARS[k]) return;
    const v = nrgOf(k), M = nrgMax(k), f = v / M;
    let bar = b.querySelector('.stx-hb'); if (!bar) { bar = document.createElement('i'); bar.className = 'stx-hb'; bar.innerHTML = '<b></b>'; b.appendChild(bar); }
    bar.firstChild.style.width = Math.round(f * 100) + '%'; bar.classList.toggle('low', f < 0.25);
    bar.title = `Énergie ${Math.floor(v)} / ${M}`;
  }));
  return r;
})(renderComps);
setInterval(() => { if (document.hidden) return; stx$(() => { if (document.querySelector('#hudComps .stx-hb')) document.querySelectorAll('#hudComps .hc-btn[data-sel]').forEach(b => { const k = b.dataset.sel, bar = b.querySelector('.stx-hb'); if (bar && CHARS[k]) { const f = nrgOf(k) / nrgMax(k); bar.firstChild.style.width = Math.round(f * 100) + '%'; bar.classList.toggle('low', f < 0.25); } }); }); }, 20000);

// ---------- 2 · écran du voyage : ce que coûte et rapporte ce voyage ----------
renderVoyage = (orig => function (box) {
  const r = orig.apply(this, arguments);
  stx$(() => {
    const k = S.sel, d = plan.dest; if (!k || !d || S.trips[k] || stxTuto() || !box) return;
    const c = nrgCost(d), v = nrgOf(k), M = nrgMax(k), ok = v >= c, km = Math.round(kmBetween(homeObj(), d));
    const N = stxNovelty(d, km), sn = snackOf();
    const xpTxt = N.m >= 2 ? '<b class="up">beaucoup (lieu nouveau)</b>' : N.m >= 1 ? 'normale' : '<b class="dn">peu (déjà visité)</b>';
    const h = `<div class="stx-v ${ok ? '' : 'no'}">
      <div class="stx-l"><span>❤️ Énergie</span><span class="stx-nb"><i style="width:${Math.round(Math.max(0, v - (ok ? c : 0)) / M * 100)}%"></i><em style="left:${Math.round(Math.max(0, v - c) / M * 100)}%;width:${Math.round(Math.min(v, c) / M * 100)}%"></em></span><b>${Math.floor(v)} → ${ok ? Math.floor(v - c) : '—'} <small>(−${c})</small></b></div>
      <div class="stx-l"><span>🎒 Sac</span><b>${sacOf(k)} objets différents <small>(${sacOf(k) < 8 ? `${sacOf(k) + 1} au niv. ${(sacOf(k) - 2) * 10}` : 'maximum'})</small></b></div>
      <div class="stx-l"><span>⭐ Expérience</span>${xpTxt}</div>
      ${ok ? '' : c > M ? `<div class="stx-warn">Trop loin pour ${esc(CHARS[k].name)} : il faut le niveau ${stxLvFor(c)}. Visez plus près.</div>` : `<div class="stx-warn">Pas assez d’énergie : prêt dans ${stxWait(k, c)}.${sn ? ` <button class="btn green" data-stxsnack="${k}">🍎 ${esc(sn.name)} (+${snackVal(sn)} ❤️)</button>` : ' Ou récoltez un goûter tout près (boulangerie, marché…).'}</div>`}
    </div>`;
    const lock = box.querySelector('.ty-lock');
    if (lock) lock.insertAdjacentHTML('afterend', h); else box.insertAdjacentHTML('afterbegin', h);
    stxTidy(box, k, d);
    if (!ok) box.querySelectorAll('[data-go], .go, #goBtn, [data-start]').forEach(b => b.classList.add('ty-off'));
  });
  return r;
})(renderVoyage);
// v249 · « trop long, trop d'infos, Endurance / Flair / Robustesse en doublon » : un seul écran, dans cet ordre :
// destination → type du lieu → qui part → énergie / sac / expérience → à trouver ici → bouton Partir. Le reste est retiré.
function stxTidy(box, k, d) {
  const q = s => box.querySelector(s);
  const head = q('.dhead, .poihead'), lock = q('.ty-lock'), stats = q('.stx-v');
  let loot = q('.cm-loot');
  const who = q('.dpt-who2'), go = q('.gobar');
  // v258 : les lieux du quartier (« Récolter ici ») n'avaient pas de « À trouver ici » : on le construit
  if (!loot) stx$(() => {
    const T = stx$(() => lootTable(d.poi ? [d.cat] : (d.tags || ['campagne'])), []), common = T.filter(x => x.d[3] < 2).slice(0, 5), rare = T.filter(x => x.d[3] >= 2).sort((a, b) => b.d[3] - a.d[3]).slice(0, 2);
    const ic = (x, r) => { const it = { name: x.d[0], cat: x.d[1], sub: x.d[2], rarity: x.d[3], look: x.d[4], color: x.d[5] }; return `<span class="dfl${r ? ' rare' : ''}" title="${esc(it.name)}">${itemIcon(it)}</span>`; };
    const w = document.createElement('div'); w.className = 'cm-loot';
    w.innerHTML = `<h4 class="dfh">À trouver ici</h4>${common.length + rare.length ? `<div class="dfls">${common.map(x => ic(x, 0)).join('')}${rare.map(x => ic(x, 1)).join('')}</div>` : ''}`;
    box.insertBefore(w, go); loot = w;
  });
  const keep = [head, lock, who, stats, loot, go].filter(Boolean);
  if (!head || !go) return;
  // l'habitant du lieu (familier sauvage) : une petite ligne sous « à trouver ici »
  const nb = q('.nsbait'); let fauna = '';
  if (nb) { const m = (nb.textContent || '').match(/([A-ZÀ-Ý][\wÀ-ÿ’' -]{1,30}?) vit ici/); if (m && !/aucun/i.test(m[1])) fauna = `<p class="stx-fauna">🐾 ${esc(m[1].trim())} vit ici</p>`; }
  [...box.children].forEach(c => { if (!keep.includes(c)) c.remove(); });
  keep.forEach(e => box.appendChild(e));
  // v254 · « pas clair qui peut partir, le type n'est pas affiché » : le type du lieu va dans l'en-tête de « Qui part ? »
  // et chaque familier porte son type (ceux qui ne peuvent pas y aller sont pâlis, avec une petite croix).
  const R = stx$(() => tyReq(d), null);
  if (R && TY[R.t] && who) {
    const T = TY[R.t], lab = who.querySelector('.trjwk');
    if (lab) lab.remove();
    who.insertAdjacentHTML('beforebegin', `<p class="stx-wh"><span>Qui part ?</span><em class="stx-ty t-${R.t}">${tyIco(R)} Ici : familiers <b>${tyNm(R)}</b> uniquement${R.n > 1 ? ` · niv. ${TY_LV[R.n - 1]}+` : ''}</em><button class="ty-q" data-tyguide="1" aria-label="Les types">?</button></p>`);
    who.querySelectorAll('.trjwb[data-trjwho]').forEach(b => {
      const kk = b.dataset.trjwho, t = stx$(() => tyOf(kk), null), okT = t === R.t || (!!R.alt && t === R.alt);
      b.insertAdjacentHTML('beforeend', `<i class="stx-tyc${okT ? ' ok' : ''}">${t && TY[t] ? TY[t].ico : '?'}</i>`);
      if (!okT) b.classList.add('stx-no');
    });
    if (!who.querySelector('.trjwb:not(.stx-no)')) who.insertAdjacentHTML('afterend', `<p class="stx-none">Aucun de vos familiers n’est ${tyIco(R)} ${tyNm(R)} pour l’instant : choisissez un autre lieu.</p>`);
    if (lock) lock.remove();
  } else if (lock) lock.classList.add('stx-mini');
  box.querySelectorAll('.dpt-duo, .eqd').forEach(e => e.remove()); // v251 : « Avec qui ? » retiré
  // v257 · objets ET familiers qu'on peut trouver ici : déjà obtenus = en couleur, sinon silhouette (comme au Familidex)
  if (loot) stx$(() => {
    const h4 = loot.querySelector('h4.dfh'); if (h4) h4.innerHTML = 'À trouver ici <small class="stx-lg">en gris : pas encore trouvé</small>';
    loot.querySelectorAll('.dfl').forEach(t => { const nm = (t.getAttribute('title') || '').split(' · ')[0]; if (!(S.dex && S.dex[nm])) t.classList.add('stx-sil'); });
    const L = stx$(() => habCands(d), []).sort((a, b) => (a.rare || 0) - (b.rare || 0));
    if (L.length) loot.insertAdjacentHTML('beforeend', `<p class="stx-fh">🐾 Familiers qui vivent ici</p><div class="stx-fams">${L.map(f => { const got = stx$(() => habHas(f.id), false);
      return `<button class="stx-fam${got ? ' got' : ''}${f.rare ? ' rare' : ''}" data-habinfo="${f.id}" title="${got ? esc(f.nm) : 'Pas encore rencontré'}">${f.rare ? '<i>★</i>' : ''}<span>${stx$(() => habArt(f.id, 'content'), '')}</span><small>${got ? esc(f.nm) : '???'}</small></button>`; }).join('')}</div>`);
    else if (fauna) loot.insertAdjacentHTML('beforeend', fauna);
  });
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-stxsnack]'); if (!b) return; ev.stopPropagation(); stxSnack(b.dataset.stxsnack); }, true);
// nourrir un compagnon (onglet Compagnons) rend aussi de l'énergie
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-feed]'); if (!b) return; stx$(() => { const it = (S.inv || []).find(i => i.id === b.dataset.feed); if (it && it.cat === 'n' && S.sel) { nrgAdd(S.sel, snackVal(it)); setTimeout(() => stx$(() => renderComps()), 50); } }); }, true);

// ---------- 3 · fiche du familier : maintenant / à gagner, et le chemin ----------
function stxSheetHTML(k) {
  const lv = stxLv(k), v = nrgOf(k), M = nrgMax(k), MX = 50 + 5 * STX_MAXLV, sac = sacOf(k);
  const P = [[1, '🐾', 'Départ'], [15, '🌊', 'Grands fleuves'], [30, '🏔️', 'Hauts sommets'], [50, '👑', 'Maître']];
  const pos = l => 3 + (l - 1) / (STX_MAXLV - 1) * 94;
  let h = `<div class="stx-s">`;
  h += `<div class="stx-r"><div class="stx-h"><span>❤️ Énergie</span><b>${Math.floor(v)} / ${M} <small>→ ${MX} au niv. 50</small></b></div>
    <div class="stx-g"><i class="cap" style="width:${(M / MX * 100).toFixed(1)}%"></i><i class="cur" style="width:${(v / MX * 100).toFixed(1)}%"></i></div></div>`;
  h += `<div class="stx-r"><div class="stx-h"><span>🎒 Sac</span><b>${sac} <small>→ 8</small></b></div><div class="stx-sac">${Array.from({ length: 8 }, (_, i) => `<i class="${i < sac ? 'on' : ''}">${i >= sac ? `<small>${(i - 2) * 10}</small>` : ''}</i>`).join('')}</div></div>`;
  h += `<div class="stx-r"><div class="stx-h"><span>🧭 Le chemin</span><b>niv. ${lv} / ${STX_MAXLV}</b></div><div class="stx-path"><span class="ln"></span><span class="done" style="width:${(pos(lv) - 3).toFixed(1)}%"></span>
    ${P.map(([l, ic, nm]) => `<span class="pt ${lv >= l ? 'on' : ''}" style="left:${pos(l).toFixed(1)}%"><i>${ic}</i><small>${l}<br>${nm}</small></span>`).join('')}
    <span class="me" style="left:${pos(lv).toFixed(1)}%"></span></div></div>`;
  return h + `<p class="stx-leg">Plein = maintenant · pointillés = à gagner</p></div>`;
}
if (typeof fdxInfoHTML === 'function') fdxInfoHTML = (orig => function (k) {
  const h = orig.apply(this, arguments);
  return stx$(() => h.replace(/(<div class="fdi-lv">[\s\S]*?<\/small><\/div>)/, `$1${stxSheetHTML(k)}`), h);
})(fdxInfoHTML);

(() => { const st = document.createElement('style'); st.textContent = `
.hc-btn{position:relative}.stx-hb{position:absolute;left:14%;right:14%;bottom:21px;height:6px;border-radius:4px;background:#f3e3df;border:1.5px solid var(--ink,#4a3528);overflow:hidden;z-index:2;pointer-events:none}
.stx-hb b{display:block;height:100%;background:#e5484d;border-radius:3px;transition:width .4s}.stx-hb.low b{background:#f08a3c}
.stx-v{margin:0 0 10px;padding:8px 12px;border-radius:16px;border:2.5px solid var(--ink,#4a3528);background:#fffaf0;display:flex;flex-direction:column;gap:5px;font-size:13px}
.stx-v.no{border-color:#e5868a;background:#fdeff0}
.stx-l{display:flex;align-items:center;gap:8px}.stx-l>span:first-child{width:92px;flex:none;font-weight:700}.stx-l b{font:800 13px var(--display)}.stx-l small{font-weight:600;color:var(--ink2)}
.stx-l .up{color:#2b8a4a}.stx-l .dn{color:#b0703a}
.stx-nb{flex:1;position:relative;height:10px;border-radius:6px;background:#f3e3df;overflow:hidden}.stx-nb i{position:absolute;left:0;top:0;bottom:0;background:#e5484d}
.stx-nb em{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,#e5484d 0 3px,#f6b3b5 3px 6px)}
.stx-warn{font-weight:700;color:#a8323a;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.stx-warn .btn{padding:5px 10px;font-size:13px}
.stx-s{display:flex;flex-direction:column;gap:9px;margin:6px 0 4px;width:100%}
.stx-h{display:flex;justify-content:space-between;font-size:13px;font-weight:700}.stx-h b{font:800 13px var(--display)}.stx-h small{color:var(--ink2);font-weight:600}
.stx-g{position:relative;height:14px;border-radius:8px;border:1.5px dashed #b9a98d;margin-top:3px;overflow:hidden;background:#fffdf7}
.stx-g i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}.stx-g .cap{background:#f8cfd0}.stx-g .cur{background:#e5484d}
.stx-sac{display:flex;gap:4px;margin-top:3px}.stx-sac i{flex:1;height:20px;border-radius:6px;border:1.5px dashed #b9a98d;display:flex;align-items:center;justify-content:center}
.stx-sac i.on{background:#c98a3a;border:1.5px solid #8a5a1e}.stx-sac small{font-size:9px;color:#a89878;font-weight:700}
.stx-path{position:relative;height:58px;margin-top:4px}.stx-path .ln{position:absolute;left:3%;right:3%;top:13px;border-top:3px dashed #cdbf9f}
.stx-path .done{position:absolute;left:3%;top:12px;height:5px;border-radius:3px;background:#f2b32e}
.stx-path .pt{position:absolute;top:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;opacity:.5}
.stx-path .pt i{font-style:normal;width:28px;height:28px;border-radius:50%;background:#fff;border:2px dashed #b9a98d;display:flex;align-items:center;justify-content:center;font-size:14px}
.stx-path .pt.on{opacity:1}.stx-path .pt.on i{border:2.5px solid #f2b32e;background:#fff6dc}
.stx-path .pt small{font-size:9.5px;line-height:1.15;text-align:center;font-weight:700;margin-top:2px;white-space:nowrap}
.stx-path .me{position:absolute;top:6px;width:16px;height:16px;border-radius:50%;background:#f2b32e;border:2.5px solid var(--ink,#4a3528);transform:translateX(-50%);box-shadow:0 0 0 4px rgba(242,179,46,.3)}
.ty-lock.stx-mini{padding:6px 10px!important;margin-bottom:8px!important}.ty-lock.stx-mini .ty-big{font-size:22px!important}.ty-lock.stx-mini div>small,.ty-lock.stx-mini div>span:not(:first-child){font-size:12px}
.dpt-who2{margin:6px 0 10px}.stx-fauna{margin:6px 0 0;font-size:13px;font-weight:700;color:var(--ink2)}
.stx-wh{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 6px}.stx-wh>span{font:800 12.5px var(--display);letter-spacing:.06em;text-transform:uppercase;color:var(--ink2)}
.stx-ty{font-style:normal;font-size:13px;font-weight:700;padding:3px 9px;border-radius:999px;background:#eef6ea;border:2px solid #9fd0a6}.stx-ty b{font:800 13px var(--display)}
.stx-ty.t-eau{background:#e8f2fc;border-color:#9cc4ec}.stx-ty.t-ville{background:#fff2dc;border-color:#ecc27a}.stx-ty.t-montagne{background:#f5ebe2;border-color:#c9a283}.stx-ty.t-glace{background:#eef8fc;border-color:#b5dbe9}.stx-ty.t-chaud{background:#fdebe4;border-color:#ef9f86}
.stx-wh .ty-q{position:static!important;width:26px;height:26px;font-size:13px;flex:none}.stx-none{margin:4px 0 0;font-size:12.5px;font-weight:700;color:#a8323a}
.trjwb{position:relative}.stx-tyc{position:absolute;top:-2px;left:-2px;width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid #e5d6bb;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;z-index:2}
.stx-tyc.ok{border-color:#4caf50}.trjwb.stx-no{opacity:.4;filter:grayscale(.6)}.trjwb.stx-no::after{content:'✕';position:absolute;top:2px;right:6px;font:800 14px var(--display);color:#c0392b}
.stx-lg{font:600 11px var(--body,inherit);text-transform:none;letter-spacing:0;color:#a89878;margin-left:6px}
.dfl.stx-sil svg,.dfl.stx-sil img{filter:brightness(0);opacity:.22}.dfl.stx-sil{background:#f6f1e6;border-style:dashed}
.stx-fh{margin:10px 0 4px;font:800 12.5px var(--display);color:var(--ink2)}
.stx-fams{display:flex;flex-wrap:wrap;gap:6px}.stx-fam{position:relative;width:62px;border:2px dashed #d8c9ab;border-radius:12px;background:#f6f1e6;padding:2px 2px 3px;display:flex;flex-direction:column;align-items:center;cursor:pointer}
.stx-fam span{width:52px;height:52px;display:block}.stx-fam span svg{width:100%;height:100%;filter:brightness(0);opacity:.2}
.stx-fam small{font:800 10.5px var(--display);color:#a89878;max-width:58px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stx-fam.got{border:2px solid #9fd0a6;background:#fff}.stx-fam.got span svg{filter:none;opacity:1}.stx-fam.got small{color:var(--ink)}
.stx-fam i{position:absolute;top:1px;right:4px;font-style:normal;color:#e0a800;font-size:12px}.stx-fam.rare{border-color:#e6c97a}
.stx-leg{margin:0;font-size:11px;color:var(--ink2);text-align:center}
`; document.head.appendChild(st); })();
window.__stx = { dest: (lon, lat, nm, cat, poi) => { plan.dest = { name: nm || "Test", lon, lat, tags: ["ville"], cat: cat || "boulangerie", poi: !!poi }; openSheet("voyage"); }, nrgOf, nrgMax, nrgCost, sacOf, nrgAdd, snackOf, sheet: stxSheetHTML, S: stxS };
