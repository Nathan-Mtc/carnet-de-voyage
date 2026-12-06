// ================= v250 · LES COMBATS ET L'ÉQUIPEMENT (comme Pokémon) =================
// Décidé avec le joueur (06/12, maquette jouable validée) :
// • 4 stats : ❤️ PV (= l'énergie : un combat perdu fatigue), ⚔️ Attaque, 🛡️ Défense, 💨 Vitesse (qui frappe en premier).
//   Elles montent avec le niveau ; chaque type a ses points forts.
// • L'ÉQUIPEMENT ne sert QU'À augmenter ces 4 stats (rien d'autre : pas de portée, pas de vision…). 3 cases par familier,
//   on équipe avant de partir (écran du voyage) ; fabriqué à l'atelier avec des objets récoltés (tout objet sert).
// • COMBAT au tour par tour contre le familier sauvage rencontré : Attaquer · Sac (goûters, appât) · Apprivoiser · Fuir.
//   Plus il est affaibli, plus il est facile à apprivoiser (étoiles) ; K.O., il s'enfuit. Les types comptent (« super efficace ! »).
// État : S.gq = { n: compteur, items: [{ id, s, t }], on: { k: [id, id, id] } }.
const cb$ = (f, d) => { try { return f(); } catch (e) { console.error('combat', e); return d; } };
const CB_ST = ['pv', 'att', 'def', 'vit'];
const CB_IC = { pv: '❤️', att: '⚔️', def: '🛡️', vit: '💨' }, CB_NM = { pv: 'PV', att: 'Attaque', def: 'Défense', vit: 'Vitesse' };
// points forts par type (multiplicateurs)
const CB_PROF = {
  ville: { att: 1.05, def: 1, vit: 1.05 }, nature: { att: 1, def: 1.1, vit: 1 }, eau: { att: 1, def: 0.95, vit: 1.2 },
  montagne: { att: 1, def: 1.3, vit: 0.8 }, glace: { att: 1.1, def: 1.1, vit: 0.9 }, chaud: { att: 1.3, def: 0.9, vit: 1 },
};
// qui bat qui (×1,5) ; l'inverse est « pas très efficace » (×0,7). La Ville est neutre.
const CB_BEATS = { eau: ['chaud', 'montagne'], chaud: ['glace', 'nature'], glace: ['nature', 'eau'], nature: ['eau', 'montagne'], montagne: ['chaud', 'glace'] };
const cbEff = (a, d) => (CB_BEATS[a] || []).includes(d) ? 1.5 : (CB_BEATS[d] || []).includes(a) ? 0.7 : 1;
const cbBase = (lv, ty) => { const p = CB_PROF[ty] || CB_PROF.ville; return { att: Math.round((10 + 2 * lv) * p.att), def: Math.round((8 + 1.8 * lv) * p.def), vit: Math.round((9 + 1.5 * lv) * p.vit) }; };

// ---------- l'équipement ----------
const GQ = {
  att: { nm: ['Bandeau', 'Bandeau pro', 'Bandeau légendaire'], v: [5, 10, 18], ic: '🎀' },
  def: { nm: ['Carapace', 'Carapace pro', 'Carapace légendaire'], v: [5, 10, 18], ic: '🐚' },
  vit: { nm: ['Plumes', 'Plumes pro', 'Plumes légendaires'], v: [4, 8, 14], ic: '🪶' },
  pv: { nm: ['Cœur de chêne', 'Cœur de chêne pro', 'Cœur de chêne légendaire'], v: [12, 25, 45], ic: '🌰' },
};
// recette : 4 objets du sac (palier 1 : n'importe lesquels ; 2 : peu communs ou mieux ; 3 : rares ou mieux)
const GQ_MINR = [0, 2, 3], GQ_N = 4;
const gqS = () => { if (!S.gq || typeof S.gq !== 'object') S.gq = { n: 0, items: [], on: {} }; S.gq.items = S.gq.items || []; S.gq.on = S.gq.on || {}; return S.gq; };
const gqById = id => gqS().items.find(x => x.id === id);
const gqNm = q => GQ[q.s].nm[q.t - 1], gqVal = q => GQ[q.s].v[q.t - 1];
const gqOn = k => (gqS().on[k] || []).map(gqById).filter(Boolean);
const gqWho = id => Object.keys(gqS().on).find(k => (gqS().on[k] || []).includes(id));
let gqBonus = k => { const b = { pv: 0, att: 0, def: 0, vit: 0 }; gqOn(k).forEach(q => { b[q.s] += gqVal(q); }); return b; };
const gqMat = t => (S.inv || []).filter(it => it && !it.special && !it.qid && !it.quest && !it.equipped && !it.locked && it.cat !== 'n' && (it.rarity || 0) >= GQ_MINR[t - 1])
  .sort((a, b) => (a.rarity || 0) - (b.rarity || 0));
function gqCraft(s, t) {
  const M = gqMat(t); if (M.length < GQ_N) { toast(`Il faut ${GQ_N} objets${t > 1 ? (t === 2 ? ' peu communs ou mieux' : ' rares ou mieux') : ''} dans le sac.`); return null; }
  const used = M.slice(0, GQ_N); S.inv = S.inv.filter(it => !used.includes(it));
  const X = gqS(), q = { id: 'gq' + (++X.n), s, t }; X.items.push(q); save();
  try { sfx('pop'); } catch (e) {}
  toast(`${GQ[s].ic} ${gqNm(q)} fabriqué (${used.map(i => i.name).join(', ')})`);
  return q;
}
function gqEquip(k, id) {
  const X = gqS(); Object.keys(X.on).forEach(kk => { X.on[kk] = (X.on[kk] || []).filter(x => x !== id); });
  const L = X.on[k] = X.on[k] || []; if (L.length >= 3) L.shift(); L.push(id); save();
}
const gqUnequip = (k, id) => { const X = gqS(); X.on[k] = (X.on[k] || []).filter(x => x !== id); save(); };

// ---------- les stats d'un familier ----------
function cbStats(k) {
  const lv = stxLv(k), ty = cb$(() => tyOf(k), 'ville'), b = cbBase(lv, ty), g = gqBonus(k);
  return { lv, ty, pvMax: nrgMax(k), pv: Math.floor(nrgOf(k)), att: b.att + g.att, def: b.def + g.def, vit: b.vit + g.vit, g };
}
// l'équipement ❤️ augmente l'énergie maximale
nrgMax = (orig => k => orig(k) + (CHARS[k] ? gqBonus(k).pv : 0))(nrgMax);

// ---------- l'écran de l'atelier / du choix d'équipement ----------
let gqFor = null;
function gqHTML(k) {
  gqFor = k; const st = cbStats(k), on = gqOn(k), X = gqS();
  const chip = q => `${GQ[q.s].ic} <b>${esc(gqNm(q))}</b> <small>+${gqVal(q)} ${CB_NM[q.s]}</small>`;
  let h = `<div class="gq"><h2>Équiper ${esc(CHARS[k].name)}</h2>
  <div class="cb-stats">${CB_ST.map(s => `<span>${CB_IC[s]} ${CB_NM[s]} <b>${s === 'pv' ? st.pvMax : st[s]}</b>${st.g[s] ? ` <em>+${st.g[s]}</em>` : ''}</span>`).join('')}</div>
  <div class="gq-slots">${[0, 1, 2].map(i => on[i] ? `<button class="gq-slot on" data-gqoff="${on[i].id}">${chip(on[i])}<i>✕</i></button>` : `<div class="gq-slot">case libre</div>`).join('')}</div>`;
  const free = X.items.filter(q => !gqWho(q.id) || gqWho(q.id) === k).filter(q => !on.includes(q));
  const busy = X.items.filter(q => gqWho(q.id) && gqWho(q.id) !== k);
  h += `<h3>Mes équipements</h3>${free.length || busy.length ? `<div class="gq-list">${free.map(q => `<button class="gq-it" data-gqon="${q.id}">${chip(q)}<i>Équiper</i></button>`).join('')}${busy.map(q => `<button class="gq-it busy" data-gqon="${q.id}">${chip(q)}<i>porté par ${esc((CHARS[gqWho(q.id)] || {}).name || '?')}</i></button>`).join('')}</div>` : '<p class="small">Aucun pour l’instant : fabriquez-en un ci-dessous.</p>'}`;
  h += `<h3>Fabriquer <small>(${GQ_N} objets du sac)</small></h3><div class="gq-craft">${[1, 2, 3].map(t => {
    const n = gqMat(t).length, ok = n >= GQ_N, lab = ['objets quelconques', 'objets peu communs+', 'objets rares+'][t - 1];
    return `<div class="gq-row ${ok ? '' : 'no'}"><span class="gq-tier">${['Basique', 'Pro', 'Légendaire'][t - 1]}<small>${GQ_N} ${lab} · vous en avez ${n}</small></span>${CB_ST.map(s => `<button class="gq-mk" data-gqmk="${s}:${t}" ${ok ? '' : 'disabled'}>${GQ[s].ic}<small>+${GQ[s].v[t - 1]}</small></button>`).join('')}</div>`;
  }).join('')}</div><p class="small gq-leg">⚔️ ${GQ.att.ic} Attaque · 🛡️ ${GQ.def.ic} Défense · 💨 ${GQ.vit.ic} Vitesse · ❤️ ${GQ.pv.ic} PV</p>
  <div class="cp-acts"><button class="btn green" data-gqclose="1">Terminé</button></div></div>`;
  return h;
}
let gqOpen = k => { if (CHARS[k]) showModal(gqHTML(k)); };
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-gqon],[data-gqoff],[data-gqmk],[data-gqclose],[data-gqopen]'); if (!t) return;
  ev.stopPropagation(); const k = gqFor || S.sel;
  if (t.dataset.gqopen) return gqOpen(t.dataset.gqopen);
  if (t.dataset.gqclose) { $('modal').hidden = true; cb$(() => renderPanel()); cb$(() => renderComps()); return; }
  if (t.dataset.gqon) gqEquip(k, t.dataset.gqon);
  else if (t.dataset.gqoff) gqUnequip(k, t.dataset.gqoff);
  else if (t.dataset.gqmk) { const [s, tt] = t.dataset.gqmk.split(':'); const q = gqCraft(s, +tt); if (q && (gqS().on[k] || []).length < 3) gqEquip(k, q.id); }
  showModal(gqHTML(k));
}, true);

// ---------- écran du voyage : les 4 stats et les 3 cases, avant de partir ----------
renderVoyage = (orig => function (box) {
  const r = orig.apply(this, arguments);
  cb$(() => {
    const k = S.sel, d = plan.dest, v = box && box.querySelector('.stx-v'); if (!k || !d || !v || S.trips[k]) return;
    const st = cbStats(k), n = cb$(() => usWornItems(k).length, 0);
    v.insertAdjacentHTML('beforeend', `<div class="stx-l cb-vrow"><span>👕 Équip.</span><button class="cb-eqbtn" data-gqopen="${k}"><small>${n ? `${n} habit${n > 1 ? 's' : ''}` : 'aucun habit'}</small><b>${CB_ST.slice(1).map(s => `${CB_IC[s]}${st[s]}`).join(' ')}</b><em>›</em></button></div>`);
  });
  return r;
})(renderVoyage);

// ---------- fiche du familier : les 4 stats ----------
if (typeof fdxInfoHTML === 'function') fdxInfoHTML = (orig => function (k) {
  const h = orig.apply(this, arguments);
  return cb$(() => { const st = cbStats(k); return h.replace('<div class="stx-s">', `<div class="stx-s"><div class="cb-stats">${CB_ST.slice(1).map(s => `<span>${CB_IC[s]} ${CB_NM[s]} <b>${st[s]}</b>${st.g[s] ? ` <em>+${st.g[s]}</em>` : ''}</span>`).join('')}<button class="btn cream sm" data-gqopen="${k}">👕 Équiper</button></div>`); }, h);
})(fdxInfoHTML);

// ---------- le combat ----------
let CB = null;
function cbStart() {
  const s = habSt(), P = s.pend; if (!P) return false;
  const h = habById(P.sp); if (!h) { s.pend = null; return false; }
  const k = P.k && S.comps[P.k] ? P.k : S.sel; if (!CHARS[k]) return false;
  const me = cbStats(k), wty = cb$(() => tySp(h.id), 'ville');
  const wl = Math.max(1, Math.round(me.lv * 0.9 + (h.rare ? 3 : 0) + Math.floor(Math.random() * 3) - 1));
  const wb = cbBase(wl, wty), wmax = 30 + 6 * wl;
  CB = { k, h, P, wty, wl, w: { hp: wmax, max: wmax, att: wb.att, def: wb.def, vit: wb.vit }, bait: 0, log: `${h.id === 'miette' ? 'Une petite souris' : esc(h.art.charAt(0).toUpperCase() + h.art.slice(1))} sauvage apparaît !`, mode: '', over: '', busy: false };
  return true;
}
// v253 · un familier GARDE certains lieux (défis, lieux verrouillés, frontières) : on le bat (K.O.) pour passer.
function cbGuard(G) {
  const k = S.sel; if (!CHARS[k]) return;
  if (S.trips && S.trips[k]) { toast(`${CHARS[k].name} est en voyage : choisissez un autre compagnon en haut de l’écran.`); return; }
  const b = cbBase(G.lv, G.ty), mx = 40 + 8 * G.lv, h = habById(G.sp) || HAB_SP[0];
  CB = { k, h, P: { place: G.place || '' }, wty: G.ty, wl: G.lv, gd: G, w: { hp: mx, max: mx, att: Math.round(b.att * 1.15), def: Math.round(b.def * 1.15), vit: Math.round(b.vit * 1.1) }, bait: 0,
    log: `👑 ${esc(G.nm)} garde ${G.place ? `« ${esc(G.place)} »` : 'ce lieu'}. Battez-le pour passer !`, mode: '', over: '', busy: false };
  cbShow();
}
const cbTame = () => { const f = CB.w.hp / CB.w.max; return Math.min(0.95, (0.08 + 0.8 * (1 - f)) * (CB.h.rare ? 0.7 : 1) + CB.bait); };
const cbDmg = (a, d, e) => Math.max(2, Math.round((a * e - d * 0.5) * (0.85 + Math.random() * 0.3)));
function cbHTML() {
  const C = CB, me = cbStats(C.k), h = C.h, w = C.w, ty = me.ty;
  const bar = (v, m) => { const f = Math.max(0, v) / m; return `<span class="cb-hp"><i style="width:${(f * 100).toFixed(0)}%;background:${f < 0.3 ? '#e5484d' : f < 0.6 ? '#f2a33a' : '#4caf50'}"></i></span>`; };
  const stars = Math.round(cbTame() * 5);
  const sts = o => `<span class="cb-sts"><i>⚔️ ${o.att}</i><i>🛡️ ${o.def}</i><i>💨 ${o.vit}</i></span>`;
  let acts = '';
  if (C.over === 'gdwin') acts = `<button class="btn green" data-cb="end">${esc(C.gd.btn || 'Continuer')}</button>`;
  else if (C.over) acts = C.over === 'win' ? `<button class="btn green" data-cb="fdx">📖 Voir au Familidex</button><button class="btn cream sm" data-cb="end">Plus tard</button>` : `<button class="btn green" data-cb="end">Continuer</button>`;
  else if (C.mode === 'bag') {
    const foods = {}; (S.inv || []).filter(i => i && i.cat === 'n' && !i.special && !i.qid).forEach(i => { (foods[i.name] = foods[i.name] || []).push(i); });
    const bait = C.gd ? null : habBait(h);
    acts = Object.entries(foods).slice(0, 4).map(([n, L]) => `<button class="cb-b" data-cb="eat:${esc(n)}">🍎 ${esc(n)} ×${L.length}<small>+${snackVal(L[0])} ❤️</small></button>`).join('')
      + (bait ? `<button class="cb-b gold" data-cb="bait">🎁 ${esc(bait.name)}<small>plus facile à apprivoiser</small></button>` : '')
      + (Object.keys(foods).length || bait ? '' : '<p class="small">Rien à utiliser dans le sac (goûters, appâts…).</p>')
      + `<button class="cb-b cream" data-cb="back">← Retour</button>`;
  } else if (C.gd) acts = `<button class="cb-b red" data-cb="atk">⚔️ Attaquer</button><button class="cb-b" data-cb="bag">🎒 Sac</button><button class="cb-b cream" data-cb="run" style="grid-column:1/-1">🏃 Fuir</button>`;
  else acts = `<button class="cb-b red" data-cb="atk">⚔️ Attaquer</button><button class="cb-b" data-cb="bag">🎒 Sac</button>
    <button class="cb-b green" data-cb="tame">🐾 Apprivoiser<small>${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</small></button><button class="cb-b cream" data-cb="run">🏃 Fuir</button>`;
  return `<div class="cb ${C.busy ? 'busy' : ''}">
  <div class="cb-side foe"><div class="cb-card"><b>${esc(C.gd ? C.gd.nm : h.nm)} <small>${TY[C.wty].ico} niv. ${C.wl}${C.gd ? ' · 👑' : h.rare ? ' · ★ rare' : ''}</small></b>${sts(w)}${bar(w.hp, w.max)}<small>❤️ ${Math.max(0, Math.round(w.hp))} / ${w.max}</small></div><span class="cb-pet ${C.over === 'ko' ? 'cb-flee' : ''}">${habArt(h.id, C.over === 'win' ? 'rire' : 'content')}</span></div>
  <div class="cb-side me"><span class="cb-pet">${cb$(() => drawChar(C.k, null, 'content', 'cbme' + uidGen()), '')}</span><div class="cb-card"><b>${esc(CHARS[C.k].name)} <small>${TY[ty].ico} niv. ${me.lv}</small></b>${sts(me)}${bar(me.pv, me.pvMax)}<small>❤️ ${me.pv} / ${me.pvMax}</small></div></div>
  <p class="cb-log">${C.log}</p><div class="cb-acts">${acts}</div></div>`;
}
const cbShow = () => showModal(cbHTML());
const cbFoeNm = () => CB.gd ? CB.gd.nm : CB.h.nm;
function cbFoeTurn(pre) {
  CB.busy = true; cbShow();
  setTimeout(() => {
    if (!CB || CB.over) return; const me = cbStats(CB.k), e = cbEff(CB.wty, me.ty), d = cbDmg(CB.w.att, me.def, e);
    nrgAdd(CB.k, -d); CB.busy = false;
    const tag = e > 1 ? ' C’est super efficace !' : e < 1 ? ' Ce n’est pas très efficace.' : '';
    if (nrgOf(CB.k) <= 0) { CB.over = 'lose'; CB.log = `${pre} ${esc(cbFoeNm())} riposte : −${d}.${tag} ${esc(CHARS[CB.k].name)} est épuisé et rentre se reposer.`; habSt().pend = null; }
    else CB.log = `${pre} ${esc(cbFoeNm())} riposte : −${d} ❤️.${tag}`;
    save(); cbShow(); cb$(() => renderComps());
  }, 750);
}
function cbAttack() {
  const me = cbStats(CB.k), e = cbEff(me.ty, CB.wty), tag = e > 1 ? ' C’est super efficace !' : e < 1 ? ' Ce n’est pas très efficace…' : '';
  const hit = () => { const d = cbDmg(me.att, CB.w.def, e); CB.w.hp -= d; return d; };
  const ko = () => { if (CB.w.hp > 0) return false;
    if (CB.gd) { CB.over = 'gdwin'; cb$(() => CB.gd.win()); save(); CB.log = `👑 ${esc(CB.gd.nm)} est battu ! ${esc(CB.gd.msg || 'Le lieu est ouvert.')}`; try { confetti(false); } catch (e) {} return true; }
    CB.over = 'ko'; habSt().pend = null; save(); CB.log = `${esc(CB.h.nm)} est K.O. et s’enfuit… Il fallait l’apprivoiser avant !`; return true; };
  if (me.vit >= CB.w.vit) { const d = hit(); if (ko()) return cbShow(); cbFoeTurn(`${esc(CHARS[CB.k].name)} frappe le premier : −${d}.${tag}`); }
  else {
    CB.busy = true; const d0 = cbDmg(CB.w.att, me.def, cbEff(CB.wty, me.ty)); nrgAdd(CB.k, -d0);
    CB.log = `${esc(cbFoeNm())} est plus rapide : −${d0} ❤️.`; cbShow();
    setTimeout(() => {
      CB.busy = false;
      if (nrgOf(CB.k) <= 0) { CB.over = 'lose'; habSt().pend = null; CB.log = `${esc(CHARS[CB.k].name)} est épuisé et rentre se reposer.`; save(); return cbShow(); }
      const d = hit(); if (!ko()) CB.log = `${esc(CHARS[CB.k].name)} frappe : −${d}.${tag}`; save(); cbShow(); cb$(() => renderComps());
    }, 750);
  }
}
function cbWin() {
  const { h, P } = CB, s = habSt(), before = new Set(Object.keys(S.comps));
  addComp({ sp: h.id, from: { how: 'rencontre', place: P.place } });
  const id = Object.keys(S.comps).find(x => !before.has(x)); s.got[h.id] = (s.got[h.id] || 0) + 1; s.pend = null;
  // v251 : un nouveau familier ne rejoint jamais directement l'équipe : il est rangé au Familidex
  cb$(() => { if (id && S.fdxT && S.fdxT.includes(id) && S.fdxT.length > 1) S.fdxT = S.fdxT.filter(x => x !== id); });
  save(); cb$(() => renderComps());
  const nm = (id && S.comps[id] && S.comps[id].name) || h.nm;
  CB.over = 'win'; CB.log = `${esc(nm)} vous fait confiance ! ${h.fem ? "Elle" : "Il"} est rangé${h.fem ? "e" : ""} dans votre Familidex 📖 (partie « Rangés »). Touchez-${h.fem ? "la" : "le"} pour le prendre dans l’équipe.`;
  try { confetti(false); } catch (e) {}
  cbShow();
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-cb]'); if (!b || !CB) return; ev.stopPropagation();
  if (CB.busy) return;
  const a = b.dataset.cb;
  if (a === 'end' && CB.gd && CB.over === 'gdwin' && CB.gd.after) { const f = CB.gd.after; CB = null; $('modal').hidden = true; cb$(f); return; }
  if (a === 'end') { CB = null; $('modal').hidden = true; cb$(() => renderComps()); return; }
  if (a === 'fdx') { CB = null; $('modal').hidden = true; cb$(() => renderComps()); setTimeout(() => cb$(() => fdxOpen()), 80); return; }
  if (a === 'bag') { CB.mode = 'bag'; return cbShow(); }
  if (a === 'back') { CB.mode = ''; return cbShow(); }
  if (a === 'run') { habSt().pend = null; save(); CB.over = 'run'; CB.log = `${esc(CHARS[CB.k].name)} rentre tranquillement.`; return cbShow(); }
  if (a === 'atk') return cbAttack();
  if (a === 'tame') {
    if (Math.random() < cbTame()) return cbWin();
    return cbFoeTurn(`${esc(CB.h.nm)} se méfie encore. Affaiblissez-le un peu plus.`);
  }
  if (a.startsWith('eat:')) {
    const n = a.slice(4), it = (S.inv || []).find(i => i && i.cat === 'n' && i.name === n); if (!it) return;
    S.inv.splice(S.inv.indexOf(it), 1); const g = snackVal(it); nrgAdd(CB.k, g); CB.mode = '';
    return cbFoeTurn(`${esc(CHARS[CB.k].name)} mange « ${esc(n)} » : +${g} ❤️.`);
  }
  if (a === 'bait') {
    const bt = habBait(CB.h); if (!bt) return; S.inv = S.inv.filter(i => i !== bt); CB.bait += 0.25; CB.mode = '';
    return cbFoeTurn(`${esc(CB.h.nm)} renifle ${esc(bt.name)}… il a l’air plus confiant.`);
  }
}, true);
// la rencontre devient un combat
habShow = (orig => function () {
  const m = $('modal'); if (!m || !m.hidden || document.getElementById('ptFx') || document.getElementById('gvX')) return;
  if (CB || !cbStart()) return orig.apply(this, arguments);
  cbShow();
})(habShow);

(() => { const st = document.createElement('style'); st.textContent = `
.cb{display:flex;flex-direction:column;gap:8px;user-select:none}.cb.busy .cb-acts{opacity:.5;pointer-events:none}
.cb-side{display:flex;align-items:center;gap:8px}.cb-side.foe{flex-direction:row}.cb-side.me{flex-direction:row}
.cb-pet{width:110px;height:110px;flex:none;display:flex;align-items:center;justify-content:center}.cb-pet svg{width:100%;height:100%}
.cb-side.foe .cb-pet{animation:cbIn .5s ease-out}.cb-flee{animation:cbFlee .8s ease-in forwards!important}
@keyframes cbIn{from{transform:translateX(60px);opacity:0}}@keyframes cbFlee{to{transform:translateX(120px) scale(.6);opacity:0}}
.cb-card{flex:1;background:#fffaf0;border:2.5px solid var(--ink,#4a3528);border-radius:14px;padding:6px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}
.cb-card b{font:800 14px var(--display);display:flex;justify-content:space-between;gap:6px}.cb-card b small{font:700 11px var(--body,inherit);color:var(--ink2)}.cb-card>small{font-size:11px;color:var(--ink2);font-weight:700}
.cb-hp{display:block;height:10px;border-radius:6px;background:#efe6d6;overflow:hidden;border:1.5px solid rgba(0,0,0,.15)}.cb-hp i{display:block;height:100%;transition:width .45s}
.cb-sts{display:flex;gap:4px;flex-wrap:wrap}.cb-sts i{font-style:normal;font:800 11.5px var(--display);background:#f6efe2;border-radius:8px;padding:1px 6px}
.cb-log{margin:2px 0;min-height:42px;font-size:14px;line-height:1.4;font-weight:700;background:#fff;border-radius:12px;padding:8px 10px;border:2px solid #eadfca}
.cb-acts{display:grid;grid-template-columns:1fr 1fr;gap:7px}.cb-acts>.btn{grid-column:1/-1}.cb-acts>p{grid-column:1/-1;margin:0}
.cb-b{border:2.5px solid var(--ink,#4a3528);border-radius:14px;background:#fff;padding:9px 6px;font:800 14px var(--display);display:flex;flex-direction:column;align-items:center;gap:1px;box-shadow:0 3px 0 var(--ink,#4a3528);cursor:pointer}
.cb-b small{font:700 11px var(--body,inherit);color:var(--ink2)}.cb-b.red{background:#ffe3df}.cb-b.green{background:#e3f5e4}.cb-b.gold{background:#fff1c9}.cb-b.cream{background:#f7f1e6}
.cb-b:active{transform:translateY(2px);box-shadow:0 1px 0 var(--ink,#4a3528)}
.cb-stats{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.cb-stats span{background:#f6efe2;border-radius:10px;padding:4px 8px;font-size:12px;font-weight:700}.cb-stats b{font:800 13px var(--display)}.cb-stats em{font-style:normal;color:#2b8a4a;font-weight:800}
.cb-stats .btn{margin-left:auto}
.cb-vrow .cb-eqbtn{flex:1;display:flex;align-items:center;gap:4px;border:2px solid #e3d6bd;border-radius:12px;background:#fff;padding:3px 8px;cursor:pointer}
.cb-eqbtn i{font-style:normal;width:24px;height:24px;border-radius:7px;background:#fff6dc;border:1.5px solid #e6c97a;display:flex;align-items:center;justify-content:center;font-size:14px}.cb-eqbtn i.e{background:#faf6ee;border:1.5px dashed #cbbd9f}
.cb-eqbtn small{font-size:12px;font-weight:700;color:var(--ink2)}.cb-eqbtn b{margin-left:auto;font:800 12px var(--display)}.cb-eqbtn em{font-style:normal;font-weight:800;color:var(--ink2)}
.gq{display:flex;flex-direction:column;gap:8px}.gq h2{margin:0;text-align:center}.gq h3{margin:4px 0 0;font:800 14px var(--display)}.gq h3 small{font-weight:600;color:var(--ink2)}
.gq-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.gq-slot{min-height:46px;border-radius:12px;border:2px dashed #cbbd9f;display:flex;align-items:center;justify-content:center;font-size:11px;color:#a89878;font-weight:700;text-align:center;padding:3px;position:relative;background:#fffdf7}
.gq-slot.on{border:2px solid #e6c97a;background:#fff6dc;color:var(--ink);flex-direction:column;cursor:pointer}.gq-slot.on i{position:absolute;top:1px;right:5px;font-style:normal;font-size:10px}
.gq-slot b,.gq-it b{font:800 12px var(--display)}.gq-slot small,.gq-it small{font-size:10.5px;color:#2b8a4a;font-weight:800}
.gq-list{display:flex;flex-direction:column;gap:4px}.gq-it{display:flex;align-items:center;gap:6px;border:2px solid #eadfca;border-radius:12px;background:#fff;padding:6px 8px;cursor:pointer;text-align:left}
.gq-it i{margin-left:auto;font-style:normal;font-size:11px;font-weight:800;color:#2b7a44}.gq-it.busy i{color:#a89878}
.gq-craft{display:flex;flex-direction:column;gap:5px}.gq-row{display:flex;align-items:center;gap:4px;background:#faf6ee;border-radius:12px;padding:5px 6px}.gq-row.no{opacity:.55}
.gq-tier{flex:1;display:flex;flex-direction:column;font:800 13px var(--display);min-width:0}.gq-tier small{font:600 10.5px var(--body,inherit);color:var(--ink2)}
.gq-mk{width:42px;height:42px;border-radius:10px;border:2px solid var(--ink,#4a3528);background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:16px;line-height:1;cursor:pointer}.gq-mk small{font:800 10px var(--display);color:#2b8a4a}
.gq-mk[disabled]{border-color:#cbbd9f;cursor:default}.gq-leg{margin:0;text-align:center;color:var(--ink2)}
`; document.head.appendChild(st); })();
window.__cb = { force: k => { habSt().pend = { sp: (HAB_SP.find(h => h.sec === 'montagne') || HAB_SP[0]).id, k: k || S.sel, place: 'Test' }; CB = null; $('modal').hidden = true; habShow(); }, st: cbStats, gq: gqS, open: gqOpen, craft: gqCraft, give: n => { for (let i = 0; i < n; i++) S.inv.push(Object.assign({}, S.inv.find(x => x.cat !== 'n') || {}, { id: 'tst' + i + uidGen() })); } };
