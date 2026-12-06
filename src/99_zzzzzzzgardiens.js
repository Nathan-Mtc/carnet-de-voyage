// ================= v253 · UN FAMILIER GARDE LE LIEU =================
// Le joueur (06/12) : « on enlève le fait d'avoir besoin d'équipement pour les gardiens, on remplace avec un familier qui
// garde le lieu, et idem pour les défis ».
// • Lieux à défi (cadenas), lieux verrouillés (Mont-Blanc, Padirac…) et frontières (traversées) : plus d'équipement,
//   de provisions, de matériaux ni de terrain exigés. Un familier gardien les garde : on l'affronte (combat, même système
//   que les sauvages, sans apprivoiser) ; une fois battu, le lieu est ouvert pour toujours.
// • Niveau du gardien : défi ★ 4 · ★★ 12 · ★★★ 22 ; lieu verrouillé 25 ; frontière = l'ancien niveau demandé + 2.
// État : S.gdb = { clé: date de la victoire }.
const gdx$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { console.error('gardiens', e); return d; } };
const gdS = () => { if (!S.gdb || typeof S.gdb !== 'object') S.gdb = {}; return S.gdb; };
const gdBeat = key => !!gdS()[key];
const gdH = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// l'espèce du gardien : un familier du bon type, toujours le même pour un lieu donné
function gdSp(key, ty) {
  const L = gdx$(() => HAB_SP.filter(h => tySp(h.id) === ty), []), P = L.length ? L : HAB_SP;
  return P[gdH(key) % P.length].id;
}
const GD_FAMTY = { ancien: 'ville', eau: 'eau', hauteur: 'montagne', nature: 'nature' };
const GD_TERTY = { montagne: 'montagne', mer: 'eau', riviere: 'eau', marais: 'eau', ocean: 'eau', foret: 'nature', jungle: 'nature', campagne: 'nature', desert: 'chaud', froid: 'glace', glace: 'glace', libre: 'ville', route: 'ville' };
function gdOf(key, ty, lv, place, extra) {
  const sp = gdSp(key, ty), h = gdx$(() => habById(sp), null);
  return Object.assign({ key, sp, ty, lv, place, nm: h ? h.nm : 'Le gardien', win: () => { gdS()[key] = Date.now(); } }, extra || {});
}
const gdLine = (G, ok) => `<li class="${ok ? 'ok' : ''}">👑 ${ok ? `${esc(G.nm)} est battu : le lieu est ouvert` : `${esc(G.nm)} (${TY[G.ty].ico} niv. ${G.lv}) garde ce lieu`}${ok ? '' : ` <button class="gd-go" data-gd="${esc(G.key)}">⚔️ Affronter</button>`}</li>`;
const GD_REG = {}; // clé → fabrique du gardien (pour le bouton « Affronter »)
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-gd]'); if (!b) return; ev.stopPropagation(); ev.preventDefault();
  const f = GD_REG[b.dataset.gd]; if (!f) return; const G = f(); if (!G) return;
  gdx$(() => { const g = document.getElementById('psG'); if (g) g.remove(); });
  cbGuard(G);
}, true);

// ---------- 1 · les lieux à défi : un seul cadenas, le gardien ----------
const GD_LDLV = [0, 4, 12, 22];
if (typeof ldOf === 'function') ldOf = (orig => function (p) {
  const D = orig.apply(this, arguments);
  if (D && !D._gd) {
    D._gd = 1; const ty = GD_FAMTY[D.fam] || 'ville', key = 'ld:' + D.id;
    D.locks = [{ t: 'gd', id: key }];
    GD_REG[key] = () => gdOf(key, ty, GD_LDLV[D.s] || 4, D.p.name, { msg: `${D.p.name} est ouvert : partez quand vous voulez.`, btn: 'Voir le lieu', after: () => ldFiche(D.id) });
  }
  return D;
})(ldOf);
if (typeof ldOpen === 'function') ldOpen = (orig => function (L) { return L && L.t === 'gd' ? gdBeat(L.id) : orig.apply(this, arguments); })(ldOpen);
if (typeof ldLabel === 'function') ldLabel = (orig => function (L) { if (L && L.t === 'gd') { const G = GD_REG[L.id] && GD_REG[L.id](); return G ? `${G.nm} · ${TY[G.ty].ico} niv. ${G.lv}` : 'Le gardien'; } return orig.apply(this, arguments); })(ldLabel);
if (typeof ldHint === 'function') ldHint = (orig => function (L) { if (L && L.t === 'gd') return gdBeat(L.id) ? 'Battu : le lieu est ouvert pour toujours' : 'Un familier garde ce lieu : battez-le en combat pour l’ouvrir'; return orig.apply(this, arguments); })(ldHint);
if (typeof ldFiche === 'function') ldFiche = (orig => function (id) {
  const r = orig.apply(this, arguments);
  gdx$(() => {
    const D = LD_CACHE[id], L = D && D.locks[0]; if (!L || L.t !== 'gd' || gdBeat(L.id)) return;
    const b = document.querySelector('#modal .ld-f .ld-b'); if (b) b.innerHTML = `<button class="btn green" data-gd="${esc(L.id)}">⚔️ Affronter le gardien</button>`;
  });
  return r;
})(ldFiche);

// ---------- 2 · les lieux verrouillés (Mont-Blanc, Padirac…) ----------
if (typeof XP_PLACES !== 'undefined') XP_PLACES.forEach(P => {
  const key = 'xp:' + P.id;
  GD_REG[key] = () => gdOf(key, GD_TERTY[P.terr] || 'montagne', 25, P.name, { msg: `${P.name} est ouvert.` });
});
if (typeof xpConds === 'function') xpConds = function (P) {
  const key = 'xp:' + P.id, G = GD_REG[key] && GD_REG[key](), ok = gdBeat(key);
  return [{ ok, ico: '👑', lbl: G ? `Battre ${G.nm} (niv. ${G.lv})` : 'Battre le gardien', have: ok ? 'battu' : 'à affronter' }];
};
// l'écran du voyage : si un gardien garde la destination, on l'affronte avant de partir
const gdKeyOf = d => d ? (d.ld ? 'ld:' + d.ld : d.xpl ? 'xp:' + d.xpl : '') : '';
renderVoyage = (orig => function (box) {
  const r = orig.apply(this, arguments);
  gdx$(() => {
    const k = S.sel, d = plan.dest, key = gdKeyOf(d); if (!k || !d || !key || S.trips[k] || !box) return;
    const f = GD_REG[key]; if (!f || gdBeat(key)) return; const G = f();
    const v = box.querySelector('.stx-v'), h = `<div class="gd-v"><span>👑</span><div><b>${esc(G.nm)} garde ce lieu</b><small>${TY[G.ty].ico} niveau ${G.lv} · battez-le pour pouvoir y aller</small></div><button class="btn green" data-gd="${esc(key)}">⚔️ Affronter</button></div>`;
    if (v) v.insertAdjacentHTML('beforebegin', h); else box.insertAdjacentHTML('afterbegin', h);
    box.querySelectorAll('#goBtn').forEach(b => b.classList.add('ty-off'));
  });
  return r;
})(renderVoyage);
startTrip = (orig => function () {
  const d = plan.dest, key = gdKeyOf(d);
  if (key && GD_REG[key] && !gdBeat(key) && !gdx$(() => tuOn(), false)) { const G = GD_REG[key](); toast(`👑 ${G.nm} garde ce lieu : battez-le d’abord.`); return; }
  return orig.apply(this, arguments);
})(startTrip);

// ---------- 3 · les frontières (traversées) ----------
if (typeof tvReq === 'function') tvReq = (orig => function (E, k) {
  const R = orig.apply(this, arguments);
  return gdx$(() => {
    const key = 'tv:' + psKey(E), from = psFrom(E), st = (tvSt()[psKey(E)] || {}).stage || 0;
    const lv = gdx$(() => psLv(E), 3) + 2, nm = gdx$(() => zrGdNm(E), '');
    GD_REG[key] = () => gdOf(key, GD_TERTY[E[2]] || 'ville', lv, nm || (E[3] || ''), { msg: 'La frontière est ouverte : touchez le passage pour partir.', btn: 'Super !', after: () => gdx$(() => psOpen(psKey(E))) });
    const n = gdx$(() => zrCount(from), 0), okT = n >= ZR_NEED, ok = gdBeat(key) || st > 0, G = GD_REG[key]();
    const html = `<ul class="ps-req">
<li class="${R.okK ? 'ok' : ''}">🗺️ Bien connaître ${esc(RG[from].short || RG[from].name)}</li>
<li class="${okT ? 'ok' : ''}">📒 ${ZR_NEED} tampons du carnet · vous en avez ${n}${okT ? '' : ` <button class="zr-gdgo" data-zropen="${from}">Voir le carnet</button>`}</li>
${gdLine(G, ok)}</ul>`;
    return Object.assign({}, R, { okG: true, okL: true, okP: true, ok: R.okK && okT && ok, html });
  }, R);
})(tvReq);
// plus de provisions à manger pendant la traversée
if (typeof tvEat === 'function') tvEat = () => true;
gdx$(() => { const C = AK_CH.find(c => c.nm === 'La première frontière'); if (C) C.steps[0].sub = 'Bien connaître la région, puis battre le familier qui garde la frontière : ensuite 3 étapes. Touchez l’icône du passage sur la carte.'; });

(() => { const st = document.createElement('style'); st.textContent = `
.gd-go{margin-left:6px;padding:3px 10px;border-radius:10px;border:2px solid var(--ink,#4a3528);background:#e3f5e4;font:800 12px var(--display);cursor:pointer}
.gd-v{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:8px 10px;border-radius:16px;border:2.5px solid #e6c97a;background:#fff6dc}
.gd-v>span{font-size:24px}.gd-v>div{flex:1;display:flex;flex-direction:column}.gd-v b{font:800 14px var(--display)}.gd-v small{font-size:12px;color:var(--ink2);font-weight:700}
.gd-v .btn{padding:6px 10px;font-size:13px;white-space:nowrap}
`; document.head.appendChild(st); })();
window.__gd = { tv: i => { const E = PS_EDGES.filter(x => x[2] !== 'libre')[i || 0]; psOpen(psKey(E)); return psKey(E); }, st: gdS, reg: () => Object.keys(GD_REG).length, fight: key => GD_REG[key] && cbGuard(GD_REG[key]()), ld: () => Object.keys(LD_CACHE).slice(0, 3) };
