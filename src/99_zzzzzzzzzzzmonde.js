// ================= v263 · UN GARDIEN ET UN BADGE PAR RÉGION · LE GRAND VOYAGE SE LIT DE HAUT EN BAS =================
// Le joueur (10/12) : « le grand voyage, on ne comprend pas s'il se lit de haut en bas ; Augustine, 41 régions, Suisse,
// Italie, Provence, gardien : tout est mélangé » → maquette validée. Et : « le but, c'est d'explorer le monde entier, pas
// juste Rhône-Alpes → Italie, mais d'avoir des badges et des gardiens pour CHAQUE région ».
// • Chaque région a SON gardien (un familier du type de la région) et SON badge. Le battre ouvre tous les passages qui
//   sortent de la région. On l'affronte quand le carnet de la région a 14 tampons.
// • Le grand voyage : le but (le monde entier : régions, badges) → 1 · où vous êtes → 2 · le gardien de la région →
//   3 · les routes possibles (en choix, côte à côte) ; les régions déjà visitées dans une ligne repliable.
const mo$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { console.error('monde', e); return d; } };
const MO_ICO = { mont: '⛰️', flocon: '❄️', cactus: '🌵', soleil: '☀️', palmier: '🌴', vague: '🌊', arbre: '🌳', feuille: '🍁', fleur: '🌸', pomme: '🍎', raisin: '🍇', tulipe: '🌷', chateau: '🏰', colonne: '🏛️', dome: '🕌', pagode: '🏯', torii: '⛩️', tour: '🗼', etoile: '⭐' };
const MO_TY = { mont: 'montagne', flocon: 'glace', cactus: 'chaud', soleil: 'chaud', palmier: 'chaud', vague: 'eau', arbre: 'nature', feuille: 'nature', fleur: 'nature', pomme: 'nature', raisin: 'nature', tulipe: 'nature', chateau: 'ville', colonne: 'ville', dome: 'ville', pagode: 'ville', torii: 'ville', tour: 'ville', etoile: 'ville' };
const moRegs = () => REGIONS.filter(R => R.id !== 'grand_large' && mo$(() => rcOk(R), true));
const moIco = id => MO_ICO[(RG[id] || {}).icon] || '🏅';
const moTy = id => MO_TY[(RG[id] || {}).icon] || 'ville';
const moNm = id => RG[id] ? RG[id].short || RG[id].name : '';
// niveau du gardien : d'après ses passages gardés (l'ancien niveau demandé + 2), sinon d'après l'éloignement
function moLv(id) {
  const L = mo$(() => PS_EDGES.filter(E => E[2] !== 'libre' && (E[0] === id || E[1] === id)).map(E => psLv(E) + 2), []);
  return L.length ? Math.max(4, Math.min(...L)) : 4 + 4 * ((RG[id] || {}).g || 0);
}
// battu ? (nouvelle clé « rg: », ou un ancien gardien de passage déjà battu depuis cette région)
const moBeat = id => gdBeat('rg:' + id) || mo$(() => PS_EDGES.some(E => E[2] !== 'libre' && E[0] === id && gdBeat('tv:' + psKey(E))), false);
function moGuard(id) {
  const key = 'rg:' + id;
  GD_REG[key] = () => gdOf(key, moTy(id), moLv(id), moNm(id), { msg: `Badge ${moIco(id)} ${moNm(id)} gagné ! Les passages qui sortent de la région sont ouverts.`, btn: 'Super !', after: () => mo$(() => gvOpen()) });
  return GD_REG[key]();
}
moRegs().forEach(R => moGuard(R.id));
// la frontière demande le gardien de la RÉGION (un seul combat ouvre tous ses passages)
if (typeof tvReq === 'function') tvReq = (orig => function (E, k) {
  const R = orig.apply(this, arguments);
  return mo$(() => {
    const from = psFrom(E), G = moGuard(from), st = (tvSt()[psKey(E)] || {}).stage || 0, beat = moBeat(from) || st > 0;
    const n = mo$(() => zrCount(from), 0), okT = n >= ZR_NEED;
    const html = `<ul class="ps-req">
<li class="${okT ? 'ok' : ''}">📒 ${ZR_NEED} tampons du carnet · vous en avez ${n}${okT ? '' : ` <button class="zr-gdgo" data-zropen="${from}">Voir le carnet</button>`}</li>
<li class="${beat ? 'ok' : ''}">👑 ${beat ? `Badge ${moIco(from)} ${esc(moNm(from))} gagné : le passage est ouvert` : `${esc(G.nm)} (${TY[G.ty].ico} niv. ${G.lv}) garde ${esc(moNm(from))}`}${beat || !okT ? '' : ` <button class="gd-go" data-gd="rg:${from}">⚔️ Affronter</button>`}</li></ul>`;
    return Object.assign({}, R, { ok: okT && beat, html });
  }, R);
})(tvReq);
// les badges : un par région
obBadges = () => moRegs().map(R => ({ key: 'rg:' + R.id, id: R.id, nm: moNm(R.id), ico: moIco(R.id) }));
obBadgeN = () => moRegs().filter(R => moBeat(R.id)).length;
obBadgesHTML = function () {
  const B = obBadges(), n = obBadgeN();
  return `<div class="ob-bw"><h2>Mes badges</h2><p class="small">Un badge par région : battez son gardien. En gris, ceux qui restent. ${n} / ${B.length}</p>
  <div class="ob-grid">${B.map(b => { const got = moBeat(b.id); return `<div class="ob-b${got ? ' got' : ''}"><span>${b.ico}</span><small>${esc(b.nm)}</small></div>`; }).join('')}</div>
  <div class="cp-acts"><button class="btn green" data-closemodal="1">Fermer</button></div></div>`;
};
// le combat contre un gardien se lance depuis le grand voyage : on ferme l'écran
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#gvX [data-gd]')) setTimeout(() => mo$(() => gvClose()), 0); }, true);

// ---------- le grand voyage, de haut en bas ----------
gvHTML = function () {
  const I = gvInfo(), cur = I.cur, G = moGuard(cur), beat = moBeat(cur), n = mo$(() => zrCount(cur), 0), need = ZR_NEED;
  const regs = moRegs(), open = I.open.filter(id => RG[id]), nB = obBadgeN();
  const tyOfR = id => `${TY[moTy(id)].ico} ${TY[moTy(id)].nm}`;
  let h = `<div class="gv-in mo"><button class="gv-x" data-gvx="1" aria-label="Fermer">✕</button>
  <header class="mo-goal"><span class="gv-k">Votre but</span><h2>🌍 Explorer le monde entier</h2>
   <div class="mo-gb"><span><b>${open.length}</b> / ${regs.length} régions</span><span><b>${nB}</b> / ${regs.length} badges 🏅</span></div>
   <span class="mo-bar"><i style="width:${(nB / Math.max(1, regs.length) * 100).toFixed(1)}%"></i></span>
   <p>Chaque région a son gardien : battez-le pour gagner son badge et ouvrir la suite. Augustine vous attend au bout du monde.</p></header>`;
  // 1 · où vous êtes
  h += `<p class="mo-k">1 · Où vous êtes</p><div class="mo-here"><span class="mo-ic">${moIco(cur)}</span><div><b>${esc(moNm(cur))}</b><small>${tyOfR(cur)} · ${esc((RG[cur] || {}).mood || '')}</small>
   <span class="mo-tb"><i style="width:${(Math.min(1, n / need) * 100).toFixed(0)}%"></i></span><small>📒 ${Math.min(n, need)} / ${need} tampons du carnet</small>
   <button class="btn cream sm" data-zropen="${cur}">Voir le carnet</button></div></div>`;
  // 2 · le gardien
  h += `<p class="mo-k">2 · Le gardien de la région</p><div class="mo-gd${beat ? ' won' : ''}"><span class="mo-gi">${beat ? moIco(cur) : '👑'}</span><div><b>${beat ? `Badge ${esc(moNm(cur))} gagné !` : esc(G.nm) + ', gardien'}</b>
   <small>${beat ? 'Les passages de la région sont ouverts.' : `${TY[G.ty].ico} niveau ${G.lv} · votre meilleur : ${I.best}`}</small></div>
   ${beat ? '' : n >= need ? `<button class="btn green" data-gd="rg:${cur}">⚔️ Affronter</button>` : `<em>encore ${need - n} tampon${need - n > 1 ? 's' : ''}</em>`}</div>`;
  // 3 · les routes possibles
  const nx = I.nexts.length ? I.nexts : mo$(() => rcNearest(RG[cur]).map(R => R.id).filter(id => !rcIsOpen(id)).slice(0, 3), []);
  h += `<p class="mo-k">3 · Ensuite, choisissez votre route</p><div class="mo-next">${nx.map(id => `<div class="mo-r"><span>${moIco(id)}</span><b>${esc(moNm(id))}</b><small>${tyOfR(id)}</small><em>${beat ? 'ouverte : allez-y !' : 'après le gardien'}</em></div>`).join('')}
   <div class="mo-r more"><span>🌍</span><b>+ ${Math.max(0, regs.length - open.length - nx.length)} autres</b><small>plus loin</small></div></div>`;
  // déjà visitées
  const done = open.filter(id => id !== cur);
  if (done.length) h += `<details class="mo-done"><summary>Déjà visitées (${done.length})</summary>${done.map(id => `<div class="mo-dn"><span>${moIco(id)}</span><b>${esc(moNm(id))}</b><small>${moBeat(id) ? '🏅 badge' : `${mo$(() => zrCount(id), 0)}/${need} tampons`}</small></div>`).join('')}</details>`;
  return h + `</div>`;
};
(() => { const st = document.createElement('style'); st.textContent = `
.gv-in.mo{display:flex;flex-direction:column;gap:8px}
.mo-goal{background:linear-gradient(135deg,#3a2f86,#6a5fd0);color:#fff;border-radius:20px;padding:14px;border:3px solid var(--ink,#4a3528);box-shadow:0 4px 0 var(--ink,#4a3528)}
.mo-goal .gv-k{color:#ffe08a}.mo-goal h2{margin:2px 0 8px;color:#fff;font:800 22px var(--display)}.mo-goal p{margin:8px 0 0;font-size:12.5px;opacity:.9;line-height:1.35}
.mo-gb{display:flex;justify-content:space-between;font-size:13px}.mo-gb b{font:800 17px var(--display);color:#ffe08a}
.mo-bar{display:block;height:10px;border-radius:6px;background:rgba(255,255,255,.2);margin-top:6px;overflow:hidden}.mo-bar i{display:block;height:100%;background:#ffd23f;border-radius:6px}
.mo-k{margin:8px 0 0;font:800 12px var(--display);letter-spacing:.06em;text-transform:uppercase;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.mo-here,.mo-gd{display:flex;align-items:center;gap:10px;border-radius:18px;padding:10px 12px;border:3px solid var(--ink,#4a3528);background:#fffaf0;box-shadow:0 3px 0 var(--ink,#4a3528)}
.mo-here{border-color:#e6a23c;background:#fff6dc}.mo-ic,.mo-gi{width:54px;height:54px;flex:none;border-radius:50%;background:#fff;border:2.5px solid var(--ink,#4a3528);display:flex;align-items:center;justify-content:center;font-size:28px}
.mo-here>div,.mo-gd>div{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.mo-here b,.mo-gd b{font:800 17px var(--display)}.mo-here small,.mo-gd small{font-size:12px;color:var(--ink2);line-height:1.3}
.mo-here .btn{align-self:flex-start;margin-top:4px}
.mo-tb{display:block;height:9px;border-radius:6px;background:#efe3c8;overflow:hidden;margin-top:4px}.mo-tb i{display:block;height:100%;background:#4caf50}
.mo-gd{background:#f1eefe;border-color:#534ab7}.mo-gd .mo-gi{background:#ffe9a8}.mo-gd em{font-style:normal;font:800 12px var(--display);color:#534ab7;white-space:nowrap}.mo-gd .btn{white-space:nowrap;padding:7px 12px}
.mo-gd.won{background:#eef8ec;border-color:#3f9a55}
.mo-next{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mo-r{display:flex;flex-direction:column;align-items:flex-start;gap:1px;border-radius:16px;padding:8px 10px;background:#fffaf0;border:2.5px dashed #b9a98d}
.mo-r span{font-size:22px}.mo-r b{font:800 14px var(--display)}.mo-r small{font-size:11.5px;color:var(--ink2)}.mo-r em{font-style:normal;font:800 11px var(--display);color:#6a5fd0;margin-top:2px}
.mo-r.more{opacity:.8;background:#f6f1e6}
.mo-done{background:#fffaf0;border-radius:16px;padding:8px 12px;border:2px solid #e3d6bd}.mo-done summary{font:800 13px var(--display);cursor:pointer}
.mo-dn{display:flex;align-items:center;gap:8px;padding:4px 0}.mo-dn b{flex:1;font:800 13px var(--display)}.mo-dn small{font-size:12px;color:var(--ink2)}
`; document.head.appendChild(st); })();

// ---------- v264 · Quêtes : 3 onglets — 🌍 Le grand voyage (en grand) · 📒 Objectif · ☀️ Du jour ----------
// Le joueur : « je suis obligé de cliquer sur le grand voyage pour qu'il s'affiche ; crée une case pour le prochain
// objectif et laisse le grand voyage en grand ».
mo$(() => {
  const hist0 = QM_HTML.hist;
  QM_HTML.voyage = () => mo$(() => { const T = document.createElement('div'); T.innerHTML = gvHTML(); T.querySelectorAll('.gv-x').forEach(e => e.remove()); return `<div class="mo-in">${T.innerHTML}</div>`; }, '');
  QM_HTML.hist = () => mo$(() => { const T = document.createElement('div'); T.innerHTML = hist0(); T.querySelectorAll('.gv-qbtn, .qz-route, .rt-map').forEach(e => e.remove()); return T.innerHTML; }, '');
  const NEW = [
    { id: 'voyage', ico: '🌍', nm: 'Le voyage', pitch: 'Explorer le monde entier, région par région.', rw: '' },
    { id: 'hist', ico: '📒', nm: 'Objectif', pitch: 'Ce qu’il faut faire ensuite.', rw: '' },
    { id: 'jour', ico: '☀️', nm: 'Du jour', pitch: 'Trois petites quêtes chaque jour.', rw: '' },
  ];
  QM_MODES.splice(0, QM_MODES.length, ...NEW);
  Object.keys(QM_BY).forEach(k => { delete QM_BY[k]; }); NEW.forEach(M => { QM_BY[M.id] = M; });
  qmTab = 'voyage';
});
if (typeof qmShow === 'function') qmShow = (orig => function (id) { return orig.call(this, QM_BY[id] ? id : 'voyage'); })(qmShow);
// un objectif à récupérer : le point vert va sur l'onglet Objectif
(() => { const st = document.createElement('style'); st.textContent = `
.mo-in .gv-in.mo{padding:0;background:none}.mo-in .mo-k{color:var(--ink2);text-shadow:none}
.mo-in .mo-goal h2{font-size:19px}
`; document.head.appendChild(st); })();

// ---------- v265 · les tampons du carnet rapportent de vraies récompenses, affichées AVANT ----------
// Le joueur : « dans le carnet, les tampons, il faut que ça nous donne des récompenses, sinon ça sert à rien ».
// Tampon : 40 🪙 + 10 💎 (★ difficile : 80 🪙 + 20 💎) · thème complet : un habit rare (équipement) · carnet complet :
// un habit légendaire + 90 💎 (un tirage ×10 au Portail). Les tampons « Faune » parlent des familiers de la région.
const MO_TR = h => h ? { c: 80, p: 20 } : { c: 40, p: 10 };
const moRwTxt = r => `${r.c} 🪙 + ${r.p} 💎`;
function moCloth(minR) {
  const L = RECIPES.filter(r => r.kind === 'Vêtement' && r.out && (r.out[3] || 0) >= minR); const P = L.length ? L : RECIPES.filter(r => r.kind === 'Vêtement');
  const R = P[Math.floor(Math.random() * P.length)]; if (!R) return null;
  const it = makeItem(R.out, 0, S.home, [], {}); it.rarity = Math.max(it.rarity || 0, minR); S.inv.push(it); return it;
}
mo$(() => {
  const own = (rid, f) => { const L = HAB_SP.filter(h => h.reg === rid), P = L.length ? L : HAB_SP; return P.filter(f).filter(h => mo$(() => habHas(h.id), false)).length; };
  const set = (id, txt, need, fn) => { const T = ZR_ST.find(x => x[0] === id); if (T) { T[2] = txt; T[3] = need; T[4] = fn; } };
  set('f_meet', 'Apprivoiser un familier de la région', 1, id => own(id, () => true));
  set('f_own', 'Apprivoiser 3 familiers différents de la région', 3, id => own(id, () => true));
  set('f_rare', 'Apprivoiser le familier rare ★ de la région', 1, id => own(id, h => h.rare));
});
zrCheck = function (rid, quiet) {
  if (!rid || !RG[rid]) return 0;
  const r = zrR(rid), news = []; let c = 0, p = 0; const gifts = [];
  for (const T of ZR_ST) if (!r.got[T[0]] && zrDone(rid, T)) { r.got[T[0]] = Date.now(); const R = MO_TR(T[5]); c += R.c; p += R.p; news.push(T); }
  for (const [th, ico, tn] of ZR_TH) if (!r.th[th] && ZR_ST.filter(T => T[1] === th).every(T => r.got[T[0]])) { r.th[th] = Date.now(); const it = moCloth(2); if (it) gifts.push(`${ico} ${tn} complet : ${it.name}`); }
  if (!r.full && ZR_ST.every(T => r.got[T[0]])) { r.full = Date.now(); p += 90; const it = moCloth(4); if (it) gifts.push(`📒 carnet complet : ${it.name} (légendaire)`); }
  if (!c && !p && !gifts.length) return 0;
  S.coins = (S.coins || 0) + c; mo$(() => gainStones(p)); mo$(() => renderTop()); mo$(save);
  if (!quiet || gifts.length) {
    const nm = moNm(rid), head = news.length === 1 ? `📒 Tampon ${nm} : ${news[0][2]}` : news.length ? `📒 ${news.length} tampons ${nm}` : `📒 ${nm}`;
    setTimeout(() => mo$(() => toast(`${head} · +${c} 🪙 +${p} 💎${gifts.length ? ` · 🎁 ${gifts.join(' · ')}` : ''}`)), 2600);
  }
  return p;
};
if (typeof zrHTML === 'function') zrHTML = (orig => function (rid) {
  const h = orig.apply(this, arguments);
  return mo$(() => {
    const T = document.createElement('div'); T.innerHTML = h; const id = zrCur;
    // la récompense de chaque tampon, visible avant
    T.querySelectorAll('.zr-s').forEach((el, i) => { const S0 = ZR_ST[i]; if (!S0) return; const ok = el.classList.contains('ok'); el.insertAdjacentHTML('beforeend', `<em class="mo-zrw${ok ? ' got' : ''}">${ok ? '✓ ' : '🎁 '}${moRwTxt(MO_TR(S0[5]))}</em>`); });
    T.querySelectorAll('.zr-th small').forEach(s => { s.textContent = s.textContent.replace(/ · ✓ \+5 ⭐/, ' · ✓ habit rare reçu'); s.insertAdjacentHTML('beforeend', s.textContent.includes('reçu') ? '' : ' · 🎁 un habit rare si complet'); });
    T.querySelectorAll('.zr-n').forEach(e => { e.textContent = 'Chaque tampon rapporte des pièces 🪙 et des pierres d’étoile 💎 ; un thème complet, un habit rare ; le carnet entier, un habit légendaire et 90 💎.'; });
    const gd = T.querySelectorAll('.zr-gd'); if (gd[0]) gd[0].remove();
    if (gd[1]) { const n = zrCount(id); gd[1].textContent = n >= ZR_NEED ? `👑 Le gardien de ${moNm(id)} vous attend : Quêtes › Le voyage › Affronter.` : `👑 Le gardien de ${moNm(id)} ne reçoit que les vrais connaisseurs : ${ZR_NEED} tampons (encore ${ZR_NEED - n}). Il donne le badge ${moIco(id)}.`; }
    T.querySelectorAll('.zr-sum').forEach(e => { e.innerHTML = e.innerHTML.replace(/ · ⭐ \d+ pierres d’étoile/, ''); });
    return T.innerHTML;
  }, h);
})(zrHTML);
(() => { const st = document.createElement('style'); st.textContent = `.mo-zrw{display:block;font-style:normal;font:800 11px var(--display);color:#9a6a00;margin-top:2px}.mo-zrw.got{color:#2b8a4a}`; document.head.appendChild(st); })();

// ---------- v266 · le gardien en entier (dessin, PV, stats) face à votre meilleur familier ; des routes qui donnent envie ----------
// Le joueur : « afficher le gardien avec ses PV, stats, pour voir quand on serait prêt à le battre ; ça sert à rien
// d'afficher Provence, Suisse si on ne sait pas ce que ça donne : il faut attirer l'œil, que le joueur se dise : on va
// là-bas parce qu'il y a ça ».
function moGdStats(G) { const b = cbBase(G.lv, G.ty); return { pv: 40 + 8 * G.lv, att: Math.round(b.att * 1.15), def: Math.round(b.def * 1.15), vit: Math.round(b.vit * 1.1) }; }
function moBestK() { const T = mo$(() => teamIds(), []).filter(k => CHARS[k]); return T.sort((a, b) => { const A = cbStats(a), B = cbStats(b); return (B.att + B.def + B.vit + B.pvMax / 3) - (A.att + A.def + A.vit + A.pvMax / 3); })[0]; }
function moGuardHTML(cur) {
  const G = moGuard(cur), g = moGdStats(G), k = moBestK(), me = k ? cbStats(k) : null, beat = moBeat(cur), n = mo$(() => zrCount(cur), 0);
  if (beat) return `<div class="mo-gd won"><span class="mo-gi">${moIco(cur)}</span><div><b>Badge ${esc(moNm(cur))} gagné !</b><small>Les passages de la région sont ouverts.</small></div></div>`;
  const pow = o => o.att + o.def + o.vit + o.pv / 3, ratio = me ? pow({ att: me.att, def: me.def, vit: me.vit, pv: me.pvMax }) / pow(g) : 0;
  const verdict = !me ? '' : ratio >= 1.05 ? ['ok', '💪 Vous êtes prêt !'] : ratio >= 0.85 ? ['mid', '⚖️ Combat serré : un habit ou deux niveaux de plus aideraient'] : ['ko', '😰 Trop fort pour l’instant : montez de niveau, équipez-vous'];
  const row = (ic, nm, a, b) => `<tr><td>${ic} ${nm}</td><td class="${me && b >= a ? 'up' : 'dn'}">${b == null ? '—' : b}</td><td><b>${a}</b></td></tr>`;
  return `<div class="mo-gd2"><div class="mo-gdh"><span class="mo-gart">${mo$(() => habArt(G.sp, 'content'), '👑')}</span><div><small>👑 Gardien de ${esc(moNm(cur))}</small><b>${esc(G.nm)}</b><span class="mo-tyb">${TY[G.ty].ico} ${TY[G.ty].nm} · niveau ${G.lv}</span><small>Battu, il donne le badge ${moIco(cur)}</small></div></div>
  <table class="mo-vs"><thead><tr><th></th><th>${me ? esc(CHARS[k].name) : 'Vous'}<small>niv. ${me ? me.lv : '—'}</small></th><th>Gardien</th></tr></thead><tbody>
  ${row('❤️', 'PV', g.pv, me && me.pvMax)}${row('⚔️', 'Attaque', g.att, me && me.att)}${row('🛡️', 'Défense', g.def, me && me.def)}${row('💨', 'Vitesse', g.vit, me && me.vit)}</tbody></table>
  ${verdict ? `<p class="mo-vd ${verdict[0]}">${verdict[1]}</p>` : ''}
  ${n >= ZR_NEED ? `<button class="btn green mo-go" data-gd="rg:${cur}">⚔️ Affronter</button>` : `<p class="mo-need">📒 Il vous recevra à ${ZR_NEED} tampons : encore ${ZR_NEED - n}.</p>`}</div>`;
}
function moRouteHTML(id, open) {
  const R = RG[id] || {}, t = moTy(id), res = (R.res || []).slice(0, 4);
  const items = res.map(x => mo$(() => `<i title="${esc(x.name)}">${itemIcon({ name: x.name, cat: x.cat, sub: x.sub, rarity: x.rar, color: x.color })}</i>`, '')).join('');
  const fam = HAB_SP.filter(h => h.reg === id), famTxt = fam.length ? `${fam.length} familiers à apprivoiser` : `des familiers ${TY[t].ico} ${TY[t].nm}`;
  return `<div class="mo-r2"><div class="mo-rh"><span>${moIco(id)}</span><div><b>${esc(moNm(id))}</b><small>${esc((R.mood || '').split(/[.,]/)[0])}</small></div><em class="${open ? 'op' : ''}">${open ? 'ouverte' : '🔒 après le gardien'}</em></div>
  <div class="mo-rl"><span>🐾 ${famTxt}</span><span>🏅 badge ${moIco(id)}</span></div>
  ${items ? `<div class="mo-ri"><small>Spécialités à rapporter</small><div>${items}</div></div>` : ''}</div>`;
}
gvHTML = (orig => function () {
  const h = orig.apply(this, arguments);
  return mo$(() => {
    const T = document.createElement('div'); T.innerHTML = h; const I = gvInfo(), cur = I.cur, beat = moBeat(cur);
    const gd = T.querySelector('.mo-gd'); if (gd) gd.outerHTML = moGuardHTML(cur);
    const nx = T.querySelector('.mo-next'); if (nx) {
      const ids = I.nexts.length ? I.nexts : mo$(() => rcNearest(RG[cur]).map(R => R.id).filter(id => !rcIsOpen(id)).slice(0, 3), []);
      const more = Math.max(0, moRegs().length - I.open.length - ids.length);
      nx.outerHTML = `<div class="mo-next2">${ids.map(id => moRouteHTML(id, beat)).join('')}<p class="mo-more">🌍 et ${more} autres régions plus loin, chacune avec son gardien et son badge.</p></div>`;
    }
    return T.innerHTML;
  }, h);
})(gvHTML);
(() => { const st = document.createElement('style'); st.textContent = `
.mo-gd2{border-radius:18px;padding:10px 12px;border:3px solid #534ab7;background:#f1eefe;box-shadow:0 3px 0 var(--ink,#4a3528);display:flex;flex-direction:column;gap:8px}
.mo-gdh{display:flex;align-items:center;gap:10px}.mo-gart{width:86px;height:86px;flex:none;border-radius:18px;background:radial-gradient(circle at 50% 40%,#fff6cf,#e7ddff);border:2.5px solid #534ab7;display:flex;align-items:center;justify-content:center;overflow:hidden}
.mo-gart svg{width:100%;height:100%}.mo-gdh>div{display:flex;flex-direction:column;gap:1px}.mo-gdh small{font-size:11.5px;color:#534ab7;font-weight:700}.mo-gdh b{font:800 19px var(--display)}
.mo-tyb{align-self:flex-start;font:800 12px var(--display);background:#fff;border-radius:999px;padding:2px 8px;border:1.5px solid #c9c2f0}
.mo-vs{width:100%;border-collapse:collapse;font-size:13px;background:#fff;border-radius:12px;overflow:hidden}.mo-vs th{font:800 12px var(--display);padding:5px 6px;background:#e7e2fb;text-align:center}.mo-vs th small{display:block;font:600 10.5px var(--body,inherit);color:var(--ink2)}
.mo-vs td{padding:4px 8px;border-top:1px solid #eee8fb;text-align:center}.mo-vs td:first-child{text-align:left;font-weight:700}.mo-vs td.up{color:#2b8a4a;font-weight:800}.mo-vs td.dn{color:#c0392b;font-weight:800}.mo-vs td b{font:800 13px var(--display)}
.mo-vd{margin:0;font:800 13px var(--display);border-radius:12px;padding:6px 10px}.mo-vd.ok{background:#dff3e4;color:#2b7a44}.mo-vd.mid{background:#fff1c9;color:#8a6300}.mo-vd.ko{background:#fde3e1;color:#a8323a}
.mo-need{margin:0;font:800 12.5px var(--display);color:#534ab7;text-align:center}.mo-go{align-self:stretch}
.mo-next2{display:flex;flex-direction:column;gap:8px}.mo-r2{border-radius:18px;padding:10px 12px;background:#fffaf0;border:2.5px solid #e0cfa8;display:flex;flex-direction:column;gap:6px}
.mo-rh{display:flex;align-items:center;gap:8px}.mo-rh>span{font-size:30px}.mo-rh>div{flex:1;display:flex;flex-direction:column;min-width:0}.mo-rh b{font:800 16px var(--display)}.mo-rh small{font-size:12px;color:var(--ink2);line-height:1.25}
.mo-rh em{font-style:normal;font:800 11px var(--display);color:#6a5fd0;white-space:nowrap}.mo-rh em.op{color:#2b8a4a}
.mo-rl{display:flex;gap:6px;flex-wrap:wrap}.mo-rl span{font:800 11.5px var(--display);background:#f3ead7;border-radius:999px;padding:3px 9px}
.mo-ri small{font:800 11px var(--display);color:var(--ink2)}.mo-ri>div{display:flex;gap:5px;margin-top:3px}.mo-ri i{width:40px;height:40px;border-radius:10px;background:#fff;border:2px solid #e8dcc2;display:flex;align-items:center;justify-content:center;font-style:normal}.mo-ri i svg{width:32px;height:32px}
.mo-more{margin:0;text-align:center;font:800 12.5px var(--display);color:var(--ink2)}
`; document.head.appendChild(st); })();

// ---------- v267 · comparer avec SON familier · l'arbre des routes · la fiche d'une région ----------
// Le joueur : « comparer mon familier actuel avec le gardien » ; « pour choisir ma route, un arbre de choix ; quand on
// clique, une description avec les spécialités et les familiers et gardiens du lieu ».
let moCmpK = null;
moBestK = () => { const T = mo$(() => teamIds(), []).filter(k => CHARS[k]); return (moCmpK && T.includes(moCmpK)) ? moCmpK : (T.includes(S.sel) ? S.sel : T[0]); };
const moAdj = id => mo$(() => [...new Set(PS_EDGES.filter(E => E[0] === id || E[1] === id).map(E => E[0] === id ? E[1] : E[0]))].filter(x => RG[x] && x !== 'grand_large'), []);
function moTreeHTML(cur, open) {
  const isOpen = id => mo$(() => rcIsOpen(id), false);
  const L1 = moAdj(cur).filter(id => !isOpen(id)).slice(0, 4), L2 = [], par = {};
  L1.forEach(p => moAdj(p).forEach(id => { if (id !== cur && !isOpen(id) && !L1.includes(id) && !L2.includes(id) && L2.length < 5) { L2.push(id); par[id] = p; } }));
  const x = (i, n) => ((i + 0.5) / n * 100);
  const lines = L1.map((id, i) => `<line x1="50" y1="12" x2="${x(i, L1.length)}" y2="50" />`).join('') + L2.map((id, i) => `<line class="l2" x1="${x(L1.indexOf(par[id]), L1.length)}" y1="50" x2="${x(i, L2.length)}" y2="88" />`).join('');
  const node = (id, cls, left, top) => `<button class="mo-tn ${cls}" style="left:${left}%;top:${top}%" data-moreg="${id}"><span>${moIco(id)}</span><b>${esc(moNm(id))}</b></button>`;
  return `<div class="mo-tree"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
   ${node(cur, 'root', 50, 12)}${L1.map((id, i) => node(id, open ? 'l1 op' : 'l1', x(i, L1.length), 50)).join('')}${L2.map((id, i) => node(id, 'l2', x(i, L2.length), 88)).join('')}</div>
   <p class="mo-tip">Touchez une région pour voir ses familiers, son gardien et ses spécialités.</p>`;
}
function moRegHTML(id) {
  const R = RG[id] || {}, t = moTy(id), G = moGuard(id), g = moGdStats(G), fam = HAB_SP.filter(h => h.reg === id), open = mo$(() => rcIsOpen(id), false), beat = moBeat(id);
  const famH = fam.length ? `<div class="mo-fams">${fam.slice(0, 12).map(h => { const got = mo$(() => habHas(h.id), false); return `<span class="${got ? 'got' : ''}">${mo$(() => habArt(h.id, 'content'), '')}</span>`; }).join('')}${fam.length > 12 ? `<em>+${fam.length - 12}</em>` : ''}</div><small>${fam.filter(h => mo$(() => habHas(h.id), false)).length} / ${fam.length} apprivoisés · en gris : pas encore rencontrés</small>`
    : `<p class="small">Des familiers surtout ${TY[t].ico} ${TY[t].nm}, à découvrir sur place.</p>`;
  const res = (R.res || []).map(x => mo$(() => `<div class="mo-sp"><i>${itemIcon({ name: x.name, cat: x.cat, sub: x.sub, rarity: x.rar, color: x.color })}</i><b>${esc(x.name)}</b><small>${'★'.repeat(x.rar || 0) || 'commune'}${x.cat === 'n' ? ' · se mange (énergie, XP)' : ' · matériau pour fabriquer des habits'}</small></div>`, '')).join('');
  return `<div class="mo-reg"><div class="mo-regh"><span>${moIco(id)}</span><div><h2>${esc(R.name || moNm(id))}</h2><small>${TY[t].ico} surtout ${TY[t].nm} · ${open ? '✅ ouverte' : '🔒 pas encore ouverte'}</small></div></div>
  <p class="mo-mood">${esc(R.mood || '')}</p>
  <h3>🐾 Les familiers</h3>${famH}
  <h3>👑 Le gardien</h3><div class="mo-rg"><span class="mo-gart sm">${mo$(() => habArt(G.sp, 'content'), '👑')}</span><div><b>${esc(G.nm)}</b><small>${TY[G.ty].ico} niveau ${G.lv} · ${beat ? '🏅 badge gagné' : `badge ${moIco(id)} à gagner`}</small><span class="mo-gs">❤️ ${g.pv} · ⚔️ ${g.att} · 🛡️ ${g.def} · 💨 ${g.vit}</span></div></div>
  ${res ? `<h3>🎁 Les spécialités <small>à rapporter : elles comptent pour le carnet</small></h3><div class="mo-sps">${res}</div>` : ''}
  <div class="cp-acts"><button class="btn green" data-moback="1">← Retour au voyage</button></div></div>`;
}
let moFromGv = false;
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-moreg],[data-moback]'); if (!t) return; ev.stopPropagation(); ev.preventDefault();
  if (t.dataset.mocmp) return;
  if (t.dataset.moreg) { moFromGv = !!document.getElementById('gvX'); mo$(() => gvClose()); showModal(moRegHTML(t.dataset.moreg)); return; }
  if (t.dataset.moback) { $('modal').hidden = true; if (moFromGv) gvOpen(); else mo$(() => { qmTab = 'voyage'; qtOpenPage(); }); }
}, true);
gvHTML = (orig => function () {
  const h = orig.apply(this, arguments);
  return mo$(() => {
    const T = document.createElement('div'); T.innerHTML = h; const I = gvInfo(), cur = I.cur;
    const nx = T.querySelector('.mo-next2'); if (nx) nx.outerHTML = moTreeHTML(cur, moBeat(cur));
    // choisir le familier à comparer : ses portraits au-dessus du tableau
    const vs = T.querySelector('.mo-vs'), team = mo$(() => teamIds(), []).filter(k => CHARS[k]), cmp = moBestK();
    if (vs && team.length > 1) vs.insertAdjacentHTML('beforebegin', `<div class="mo-cmp"><small>Comparer avec :</small>${team.map(k => `<button class="${k === cmp ? 'on' : ''}" data-mocmp="${k}"><img src="${mo$(() => portraitURI(k), '')}" alt=""><span>${esc(CHARS[k].name)}</span></button>`).join('')}</div>`);
    return T.innerHTML;
  }, h);
})(gvHTML);
(() => { const st = document.createElement('style'); st.textContent = `
.mo-cmp{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.mo-cmp small{font:800 11.5px var(--display);color:#534ab7}
.mo-cmp button{display:flex;align-items:center;gap:4px;border:2px solid #c9c2f0;background:#fff;border-radius:999px;padding:2px 8px 2px 2px;cursor:pointer}.mo-cmp button.on{border-color:#534ab7;background:#e7e2fb}
.mo-cmp img{width:26px;height:26px;border-radius:50%}.mo-cmp span{font:800 11.5px var(--display)}
.mo-tree{position:relative;height:270px;margin:4px 0;background:radial-gradient(circle at 50% 10%,#fff6dc,#f3ead7 70%);border-radius:18px;border:2.5px solid #e0cfa8}
.mo-tree svg{position:absolute;inset:0;width:100%;height:100%}.mo-tree line{stroke:#c9a86a;stroke-width:1.6;stroke-dasharray:3 2;vector-effect:non-scaling-stroke}.mo-tree line.l2{stroke:#d8c9ab;opacity:.8}
.mo-tn{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;cursor:pointer;padding:0;max-width:30%}
.mo-tn span{width:50px;height:50px;border-radius:50%;background:#fff;border:3px solid var(--ink,#4a3528);display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 3px 0 var(--ink,#4a3528)}
.mo-tn b{font:800 11.5px var(--display);background:#fffaf0;border-radius:8px;padding:1px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.mo-tn.root span{width:58px;height:58px;border-color:#e6a23c;background:#fff6dc;font-size:28px}.mo-tn.l1 span{border-color:#6a5fd0}.mo-tn.l1.op span{border-color:#3f9a55}
.mo-tn.l2 span{width:40px;height:40px;font-size:19px;opacity:.75;border-style:dashed;box-shadow:none}.mo-tn.l2 b{font-size:10.5px;opacity:.8}
.mo-tip{margin:0;text-align:center;font:700 12px var(--body,inherit);color:var(--ink2)}
.mo-reg{display:flex;flex-direction:column;gap:6px}.mo-regh{display:flex;align-items:center;gap:10px}.mo-regh>span{font-size:40px}.mo-regh h2{margin:0}.mo-regh small{font-size:12.5px;color:var(--ink2);font-weight:700}
.mo-mood{margin:0;font-size:14px;line-height:1.4;background:#fff6dc;border-radius:12px;padding:8px 10px}.mo-reg h3{margin:6px 0 0;font:800 15px var(--display)}.mo-reg h3 small{font:600 11.5px var(--body,inherit);color:var(--ink2)}
.mo-fams{display:flex;flex-wrap:wrap;gap:4px}.mo-fams span{width:44px;height:44px;border-radius:10px;background:#f6f1e6;border:2px dashed #d8c9ab}.mo-fams span svg{width:100%;height:100%;filter:brightness(0);opacity:.2}
.mo-fams span.got{background:#fff;border:2px solid #9fd0a6}.mo-fams span.got svg{filter:none;opacity:1}.mo-fams em{font-style:normal;font:800 12px var(--display);align-self:center}
.mo-rg{display:flex;align-items:center;gap:10px;background:#f1eefe;border-radius:14px;padding:8px;border:2px solid #c9c2f0}.mo-gart.sm{width:64px;height:64px}.mo-rg>div{display:flex;flex-direction:column;gap:1px}.mo-rg b{font:800 15px var(--display)}.mo-rg small{font-size:12px;color:var(--ink2);font-weight:700}.mo-gs{font:800 12.5px var(--display)}
.mo-sps{display:flex;flex-direction:column;gap:4px}.mo-sp{display:grid;grid-template-columns:42px 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;background:#fffaf0;border-radius:12px;padding:4px 8px;border:2px solid #eadfca}
.mo-sp i{grid-row:1/3;width:40px;height:40px;display:flex;align-items:center;justify-content:center}.mo-sp i svg{width:34px;height:34px}.mo-sp b{font:800 13px var(--display)}.mo-sp small{font-size:11.5px;color:var(--ink2)}
`; document.head.appendChild(st); })();

// ---------- v268 · corrections du grand voyage ----------
// Le joueur : « des branches que pour Val de Loire » ; « est-ce pertinent de voir les spécialités ? il faudrait exposer
// ce pour quoi on explore » ; « quand je choisis un familier à comparer, je remonte en haut » ; « l'onglet Le voyage
// est transparent, le texte blanc ne se voit pas » ; « Explorer le monde entier : trop grand, juste un titre ».
moTreeHTML = function (cur, open) {
  const isOpen = id => mo$(() => rcIsOpen(id), false);
  const L1 = moAdj(cur).filter(id => !isOpen(id)).slice(0, 4), taken = new Set([cur, ...L1]), kids = L1.map(() => []);
  // au plus 2 régions d'après par branche, tour à tour, pour que chaque branche ait sa suite
  for (let round = 0; round < 2; round++) L1.forEach((p, i) => { const nx = moAdj(p).find(id => !taken.has(id) && !isOpen(id)); if (nx && taken.size < 1 + L1.length + 6) { kids[i].push(nx); taken.add(nx); } });
  const L2 = []; kids.forEach((K, i) => K.forEach(id => L2.push([id, i])));
  const x = (i, n) => ((i + 0.5) / n * 100);
  const lines = L1.map((id, i) => `<line x1="50" y1="12" x2="${x(i, L1.length)}" y2="50" />`).join('') + L2.map(([id, p], i) => `<line class="l2" x1="${x(p, L1.length)}" y1="50" x2="${x(i, L2.length)}" y2="88" />`).join('');
  const node = (id, cls, left, top) => `<button class="mo-tn ${cls}" style="left:${left}%;top:${top}%" data-moreg="${id}"><span>${moIco(id)}</span><b>${esc(moNm(id))}</b></button>`;
  return `<div class="mo-tree"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
   ${node(cur, 'root', 50, 12)}${L1.map((id, i) => node(id, open ? 'l1 op' : 'l1', x(i, L1.length), 50)).join('')}${L2.map(([id], i) => node(id, 'l2', x(i, L2.length), 88)).join('')}</div>
   <p class="mo-tip">Touchez une région pour voir ce qu’elle vous apporte.</p>`;
};
// la fiche d'une région : d'abord « pourquoi y aller », les spécialités en petit
moRegHTML = (orig => function (id) {
  const h = orig.apply(this, arguments);
  return mo$(() => {
    const T = document.createElement('div'); T.innerHTML = h;
    const fam = HAB_SP.filter(x => x.reg === id), t = moTy(id), G = moGuard(id), nxt = moAdj(id).filter(x => !mo$(() => rcIsOpen(x), false) && x !== mo$(() => gvInfo().cur, '')).slice(0, 3);
    const why = `<h3>✨ Pourquoi y aller</h3><ul class="mo-why">
      <li><b>🐾 ${fam.length ? `${fam.length} familiers à apprivoiser` : `de nouveaux familiers`}</b><small>surtout ${TY[t].ico} ${TY[t].nm}${fam.some(x => x.rare) ? ', dont des rares ★' : ''}</small></li>
      <li><b>🏅 Le badge ${moIco(id)} ${esc(moNm(id))}</b><small>en battant ${esc(G.nm)} (niv. ${G.lv})</small></li>
      <li><b>📒 20 tampons du carnet</b><small>des pièces 🪙, des pierres d’étoile 💎, des habits rares et un habit légendaire</small></li>
      ${nxt.length ? `<li><b>🌍 La route vers ${nxt.map(x => esc(moNm(x))).join(', ')}</b><small>ses passages mènent plus loin</small></li>` : ''}</ul>`;
    const mood = T.querySelector('.mo-mood'); if (mood) mood.insertAdjacentHTML('afterend', why);
    // spécialités : une simple rangée d'images
    const sps = T.querySelector('.mo-sps'); if (sps) { const ic = [...sps.querySelectorAll('.mo-sp')].map(s => `<i title="${esc(s.querySelector('b').textContent)}">${s.querySelector('i').innerHTML}</i>`).join(''); sps.outerHTML = `<div class="mo-ri"><div>${ic}</div></div>`; const h3 = T.querySelector('.mo-reg h3:last-of-type'); if (h3) h3.innerHTML = '🎁 Spécialités locales <small>à rapporter pour le carnet</small>'; }
    return T.innerHTML;
  }, h);
})(moRegHTML);
// le titre : un simple titre avec une ligne de progression
gvHTML = (orig => function () {
  const h = orig.apply(this, arguments);
  return mo$(() => {
    const T = document.createElement('div'); T.innerHTML = h; const g = T.querySelector('.mo-goal');
    if (g) { const I = gvInfo(), n = moRegs().length; g.outerHTML = `<div class="mo-title"><h2>🌍 Explorer le monde</h2><span>${I.open.filter(id => RG[id]).length}/${n} régions · ${obBadgeN()}/${n} badges 🏅</span></div>`; }
    return T.innerHTML;
  }, h);
})(gvHTML);
// changer le familier comparé : on met à jour la carte du gardien sur place (sans remonter en haut)
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-mocmp]'); if (!t) return; ev.stopImmediatePropagation(); ev.preventDefault();
  moCmpK = t.dataset.mocmp;
  mo$(() => {
    const I = gvInfo(), old = document.querySelector('.mo-gd2'); if (!old) return;
    const T = document.createElement('div'); T.innerHTML = gvHTML(); const nw = T.querySelector('.mo-gd2'); if (nw) old.replaceWith(nw);
  });
}, true);
(() => { const st = document.createElement('style'); st.textContent = `
.qm-t.qm-voyage{--c:#5a4fc4}.qm-pitch.qm-voyage{--c:#5a4fc4;--cb:#efedfc}
.qm-tabs{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.mo-title{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:2px 2px 4px;border-bottom:2px dashed #d8c9ab}
.mo-title h2{margin:0;font:800 19px var(--display)}.mo-title span{font:800 12px var(--display);color:var(--ink2)}
.gv-in.mo .mo-title h2{color:#fff}.gv-in.mo .mo-title span{color:#ffe08a}.mo-in .gv-in.mo .mo-title h2{color:var(--ink)}.mo-in .gv-in.mo .mo-title span{color:var(--ink2)}
.mo-why{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;text-align:left}.mo-why li{background:#fff6dc;border-radius:12px;padding:6px 10px;display:flex;flex-direction:column}
.mo-why b{font:800 13.5px var(--display)}.mo-why small{font-size:12px;color:var(--ink2)}
.mo-reg .mo-ri>div{justify-content:center;flex-wrap:wrap}
`; document.head.appendChild(st); })();
