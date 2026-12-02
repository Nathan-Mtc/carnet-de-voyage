// ================= v227 · LE GRAND VOYAGE : LE BUT DU JEU EN UNE IMAGE =================
// Le joueur (02/12) : « visuellement on ne comprend pas l'objectif global du jeu : on voit une carte, mais on fait quoi, pourquoi ? »
// « Comme Pokémon : on s'améliore parce que les ennemis sont plus forts. Ici, c'est quoi notre truc ? »
// Réponse : le monde lui-même. Explorer → devenir plus fort → battre le gardien de la région → région suivante → Augustine.
// 1. Le bandeau de la carte montre le grand but (région · gardien · niveau conseillé) au-dessus de l'étape du chapitre.
// 2. Le toucher ouvre « Le grand voyage » : la boucle en 3 étapes (celle où l'on est brille), la route des régions
//    (faites, actuelle avec le gardien et son niveau conseillé, suivantes cadenassées, Augustine au bout) et l'action du moment.
// 3. Niveau et portée (km) partout où l'on choisit un compagnon : Familidex et fiche.
const gv$ = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
const gvNm = id => (RG[id] ? RG[id].short || RG[id].name : '');
const gvKm = k => gv$(() => dfRange(k).km, 0);
const gvLv = k => gv$(() => S.prog[k].lvl || 1, 1);
function gvInfo() {
  const cur = gv$(() => (rcFront() || rgHome()).id, null) || gv$(() => rgHome().id, null);
  const home = gv$(() => rgHome().id, null), s = gv$(() => rcSt(), { open: {} });
  const open = [home, ...Object.entries(s.open || {}).sort((a, b) => ((a[1] || {}).at || 0) - ((b[1] || {}).at || 0)).map(x => x[0])].filter((v, i, a) => v && RG[v] && a.indexOf(v) === i && v !== 'grand_large');
  const gates = gv$(() => PS_EDGES.filter(E => E[2] !== 'libre' && (rcIsOpen(E[0]) !== rcIsOpen(E[1])) && !psSt().done[psKey(E)] && psFrom(E) === cur).sort((a, b) => psLv(a) - psLv(b)), []);
  const known = E => gv$(() => (typeof tvKnown === 'function' ? tvKnown(E) : true), true);
  const gate = gates[0] || null, lvRec = gate ? gv$(() => psLv(gate), 3) + 2 : 0;
  const team = gv$(() => teamIds(), []), best = team.reduce((m, k) => Math.max(m, gvLv(k)), 1), bestK = team.find(k => gvLv(k) === best);
  const n = gv$(() => zrCount(cur), 0), need = gate ? ZR_NEED : ZR_OPEN;
  const nexts = [...new Set([...gates.map(E => psTo(E)), ...gv$(() => rcNearest(RG[cur]).map(R => R.id), [])])].filter(id => RG[id] && !rcIsOpen(id)).slice(0, 3);
  const total = gv$(() => REGIONS.filter(R => rcOk(R)).length, 30), left = Math.max(0, total - open.length);
  const step = !gate ? 1 : n < need ? 1 : best < lvRec ? 2 : 3;
  return { cur, open, gate, gates, lvRec, best, bestK, n, need, nexts, left, step, known: gate ? known(gate) : false };
}
// ---------- 1. le bandeau ----------
if (typeof cmGoal === 'function') cmGoal = (orig => function () {
  const r = orig.apply(this, arguments);
  gv$(() => {
    const b = document.querySelector('#cmGoal .cn-ln'); if (!b || b.querySelector('.gv-top')) return;
    const I = gvInfo(); if (!I.cur) return;
    const right = I.gate ? `<em class="${I.best >= I.lvRec ? 'ok' : ''}">👑 niv. ${I.lvRec}</em>` : `<em>📒 ${Math.min(I.n, I.need)}/${I.need}</em>`;
    b.insertAdjacentHTML('afterbegin', `<span class="gv-top">🌍 <b>Grand voyage</b> · ${esc(gvNm(I.cur))} ${right}</span>`);
    b.classList.add('gv-ban');
  });
  return r;
})(cmGoal);
window.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-cnln]'); if (!b) return;
  if (gv$(() => akSt().newPage, 0)) return; // une nouvelle page du carnet à lire : on la montre d'abord
  ev.stopPropagation(); ev.preventDefault(); gvOpen();
}, true);

// ---------- 2. l'écran ----------
function gvHTML() {
  const I = gvInfo(), k = S.sel;
  let pic = ''; gv$(() => { pic = `<img src="${portraitURI(I.bestK || k)}" alt="">`; });
  const LOOP = [['🗺️', 'Explorer', 'tampons du carnet'], ['💪', 'Devenir fort', 'niveau et équipement'], ['👑', 'Le gardien', 'passer la frontière']];
  let h = `<div class="gv-in"><button class="gv-x" data-gvx="1" aria-label="Fermer">✕</button>
  <header class="gv-h"><span class="gv-k">Votre but</span><h2>Le grand voyage</h2><p>Retrouver Augustine, de région en région, avec vos compagnons.</p></header>
  <ol class="gv-loop">${LOOP.map((x, i) => `<li class="${i + 1 === I.step ? 'on' : i + 1 < I.step ? 'ok' : ''}"><span>${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small></li>`).join('<i>›</i>')}</ol>
  <div class="gv-route">`;
  // en haut : Augustine
  h += `<div class="gv-n gv-aug"><span class="gv-dot">?</span><div><b>Augustine</b><small>${I.left ? `encore ${I.left} région${I.left > 1 ? 's' : ''} à traverser` : 'tout près !'}</small></div></div>`;
  // les suivantes
  I.nexts.slice().reverse().forEach(id => {
    const E = I.gates.find(G => psTo(G) === id), ico = E ? gv$(() => PS_T[E[2]].ico, '🔒') : '🔒';
    h += `<div class="gv-n gv-lock"><span class="gv-dot">${ico}</span><div><b>${esc(gvNm(id))}</b><small>${E ? `derrière le gardien` : `s’ouvre avec ${ZR_OPEN} tampons`}</small></div></div>`;
  });
  // le gardien
  if (I.gate) {
    const ok = I.best >= I.lvRec, nN = Math.min(I.n, I.need);
    h += `<div class="gv-gd"><span class="gv-crown">👑</span><div><small>Le gardien de la frontière</small><b>${I.known ? esc(gv$(() => zrGdNm(I.gate), I.gate[3] || 'Le gardien')) : '???'}</b>${I.known ? '' : '<small style="text-transform:none;letter-spacing:0;color:#fff;opacity:.85">Les habitants vous diront où le trouver.</small>'}
      <div class="gv-req"><span class="${nN >= I.need ? 'ok' : ''}">📒 ${nN}/${I.need} tampons</span><span class="${ok ? 'ok' : ''}">⭐ niveau conseillé <b>${I.lvRec}</b> · le vôtre ${I.best}</span></div></div></div>`;
  }
  // la région actuelle
  const f = Math.min(1, I.n / Math.max(1, I.need));
  h += `<div class="gv-n gv-cur"><span class="gv-dot">${pic}</span><div><small>Vous êtes ici</small><b>${esc(gvNm(I.cur))}</b><span class="gv-bar"><i style="width:${(f * 100).toFixed(0)}%"></i></span><small>📒 ${Math.min(I.n, I.need)}/${I.need} tampons${I.gate ? ' pour le gardien' : ' pour ouvrir les voisines'}</small><button class="btn cream sm" data-zropen="${I.cur}">Voir le carnet</button></div></div>`;
  // les régions déjà ouvertes
  I.open.filter(id => id !== I.cur).reverse().forEach(id => { h += `<div class="gv-n gv-done"><span class="gv-dot">✓</span><div><b>${esc(gvNm(id))}</b><small>${gv$(() => zrCount(id), 0)}/20 tampons</small></div></div>`; });
  h += `</div>`;
  // l'action du moment (l'étape du chapitre)
  const card = gv$(() => rtCardHTML(), '');
  if (card) h += `<div class="gv-act"><span class="gv-k">Maintenant</span>${card}</div>`;
  return h + `</div>`;
}
function gvOpen() {
  gvClose();
  const ov = document.createElement('div'); ov.id = 'gvX'; ov.innerHTML = gvHTML();
  document.body.appendChild(ov);
  requestAnimationFrame(() => { ov.classList.add('on'); const c = ov.querySelector('.gv-cur'); if (c) c.scrollIntoView({ block: 'center' }); });
}
function gvClose() { const o = document.getElementById('gvX'); if (o) o.remove(); }
window.addEventListener('click', ev => {
  const o = document.getElementById('gvX'); if (!o || !o.contains(ev.target)) return;
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.gvx) { ev.stopPropagation(); gvClose(); return; }
  if (b.dataset.cngo || b.dataset.rtgo || b.dataset.cnpage || b.dataset.zropen || b.dataset.cngoPage) setTimeout(gvClose, 0); // l'action part, l'écran se ferme
}, true);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') gvClose(); });

// ---------- 3. niveau et portée là où l'on choisit ----------
if (typeof fdxCard === 'function') fdxCard = (orig => function (k) {
  const h = orig.apply(this, arguments);
  return gv$(() => h.replace(/<small>niv\. (\d+) · [^<]*<\/small>/, `<small class="gv-st"><b>Niv. $1</b> · 🧭 ${gvKm(k)} km</small>`), h);
})(fdxCard);
if (typeof fdxInfoHTML === 'function') fdxInfoHTML = (orig => function (k) {
  const h = orig.apply(this, arguments);
  return gv$(() => h.replace('<div class="fdi-rows">', `<div class="fdi-km">🧭 Va jusqu’à <b>${gvKm(k)} km</b><small>chaque niveau : environ +8 km</small></div><div class="fdi-rows">`), h);
})(fdxInfoHTML);

(() => {
  const st = document.createElement('style');
  st.textContent = `
#cmGoal button.gv-ban{flex-wrap:wrap;border-radius:16px;row-gap:1px;padding-top:4px}
.gv-top{flex:0 0 100%;display:flex;align-items:center;gap:5px;padding-bottom:3px;margin-bottom:1px;border-bottom:1.5px dashed rgba(91,70,54,.25);font-size:11.5px;font-weight:700;color:#6f5fc9;text-transform:none}
.gv-top b{font:800 11.5px var(--display);text-transform:uppercase;letter-spacing:.05em}
.gv-top em{margin-left:auto;font-style:normal;font:800 11px var(--display);background:#fde3ea;color:#a33a52;border-radius:99px;padding:1px 7px}
.gv-top em.ok{background:#dff3e4;color:#2f7a45}
#gvX{position:fixed;inset:0;z-index:11000;background:linear-gradient(180deg,#2c2766 0,#5a4fb5 45%,#f6e7c8 100%);overflow:auto;opacity:0;transition:opacity .25s;-webkit-overflow-scrolling:touch}
#gvX.on{opacity:1}
.gv-in{max-width:520px;margin:0 auto;padding:max(14px,env(safe-area-inset-top)) 14px 24px;display:flex;flex-direction:column;gap:12px;position:relative}
.gv-x{position:sticky;top:6px;align-self:flex-end;z-index:2;width:38px;height:38px;border-radius:50%;border:2px solid rgba(255,255,255,.6);background:rgba(0,0,0,.3);color:#fff;font:800 16px var(--display);cursor:pointer;margin-bottom:-44px}
.gv-h{text-align:center;color:#fff}
.gv-k{display:block;font:800 11px var(--display);letter-spacing:.14em;text-transform:uppercase;color:#ffe08a}
.gv-h h2{margin:2px 0;font:800 30px var(--display);text-shadow:0 3px 0 rgba(0,0,0,.25)}
.gv-h p{margin:0;font-size:14px;opacity:.9}
.gv-loop{list-style:none;margin:0;padding:8px;display:flex;align-items:center;gap:2px;background:rgba(255,255,255,.12);border-radius:18px}
.gv-loop li{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;color:#fff;opacity:.6;padding:6px 2px;border-radius:14px}
.gv-loop li span{font-size:26px;line-height:1}.gv-loop li b{font:800 13px var(--display);margin-top:3px}.gv-loop li small{font-size:10px;opacity:.85}
.gv-loop li.ok{opacity:.85}.gv-loop li.ok span::after{content:" ✓";font-size:14px;color:#8be09d}
.gv-loop li.on{opacity:1;background:#fff;color:var(--ink);box-shadow:0 0 0 3px #ffe08a,0 4px 14px rgba(0,0,0,.3);animation:cmPulse 1.6s ease-in-out infinite}
.gv-loop>i{color:#ffe08a;font-style:normal;font-weight:800}
.gv-route{position:relative;display:flex;flex-direction:column;gap:14px;padding:6px 0 6px}
.gv-route::before{content:"";position:absolute;left:50%;top:20px;bottom:20px;border-left:4px dashed rgba(255,255,255,.55);transform:translateX(-50%)}
.gv-n{position:relative;z-index:1;display:flex;align-items:center;gap:10px;width:78%;padding:8px 12px;border-radius:18px;background:#fffaf0;border:3px solid var(--ink);box-shadow:0 4px 0 rgba(0,0,0,.25)}
.gv-n:nth-child(odd){align-self:flex-start}.gv-n:nth-child(even){align-self:flex-end}
.gv-n>div{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0}
.gv-n b{font:800 17px var(--display)}.gv-n small{font-size:12px;color:var(--ink2)}
.gv-dot{flex:0 0 46px;height:46px;border-radius:50%;display:grid;place-items:center;font:800 20px var(--display);background:#efe6d3;border:2.5px solid var(--ink);overflow:hidden}
.gv-dot img{width:44px;height:48px;object-fit:contain}
.gv-aug{background:linear-gradient(135deg,#fff4cf,#f1e9ff);border-color:#b98328}.gv-aug .gv-dot{background:#3a2f86;color:#ffe08a}
.gv-lock{background:#e9e4f5;opacity:.85}.gv-lock .gv-dot{background:#d8d0ec}
.gv-done .gv-dot{background:#8be09d;color:#1d4a2a}
.gv-cur{width:92%!important;align-self:center!important;border-color:#e9c46a;box-shadow:0 0 0 4px #ffe08a,0 6px 18px rgba(0,0,0,.3)}
.gv-cur .gv-dot{flex-basis:64px;height:64px;background:#fff1c2;animation:ptFloat 2s ease-in-out infinite}.gv-cur .gv-dot img{width:58px;height:62px}
.gv-cur b{font-size:22px}.gv-cur .btn{margin-top:4px}
.gv-bar{display:block;width:100%;min-width:150px;height:10px;border-radius:99px;background:#efe6d3;overflow:hidden}.gv-bar i{display:block;height:100%;background:linear-gradient(90deg,#8be09d,#45a85c)}
.gv-gd{position:relative;z-index:1;align-self:center;width:88%;display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:18px;background:linear-gradient(135deg,#5b2a86,#a33a52);color:#fff;border:3px solid #ffe08a;box-shadow:0 0 22px rgba(255,224,138,.6)}
.gv-crown{font-size:38px;animation:ptFloat 2.2s ease-in-out infinite}
.gv-gd small{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ffe08a;font-weight:800}
.gv-gd b{display:block;font:800 18px var(--display)}
.gv-req{display:flex;flex-direction:column;gap:3px;margin-top:5px}
.gv-req span{font-size:12.5px;background:rgba(0,0,0,.25);border-radius:10px;padding:3px 8px}
.gv-req span::before{content:"✗ ";color:#ff9a9a;font-weight:800}.gv-req span.ok::before{content:"✓ ";color:#8be09d}
.gv-req b{display:inline!important;font-size:14px}
.gv-act{background:#fffaf0;border:3px solid var(--ink);border-radius:20px;padding:10px 12px;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.gv-act .gv-k{color:#b98328;margin-bottom:2px}
.gv-st b{color:var(--ink)}
.fdi-km{width:100%;display:flex;flex-direction:column;align-items:center;background:#e8f1ff;border-radius:12px;padding:6px;font-size:14px}.fdi-km b{font:800 18px var(--display)}.fdi-km small{font-size:11px;color:var(--ink2)}
`;
  document.head.appendChild(st);
})();
window.__gv = { open: gvOpen, info: gvInfo };

// v228 : le joueur ne veut plus d'encadré permanent sur la carte : le bandeau (chapitre + grand voyage) disparaît.
// Le grand voyage s'ouvre depuis Quêtes › Histoire (gros bouton en haut).
if (typeof cmGoal === 'function') cmGoal = (orig => function () { const r = orig.apply(this, arguments); gv$(() => { const g = document.getElementById('cmGoal'); if (g) g.hidden = true; }); return r; })(cmGoal);
if (typeof QM_HTML !== 'undefined' && QM_HTML.hist) QM_HTML.hist = (orig => function () {
  const h = orig.apply(this, arguments), I = gv$(gvInfo, null);
  const sub = I && I.cur ? `${esc(gvNm(I.cur))}${I.gate ? ` · 👑 gardien niv. ${I.lvRec}` : ''}` : 'Le but du jeu';
  return `<button class="gv-qbtn" data-gvopen="1"><span>🌍</span><span><b>Le grand voyage</b><small>${sub}</small></span><i>›</i></button>` + h;
})(QM_HTML.hist);
window.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-gvopen]'); if (!b) return; ev.stopPropagation(); gv$(() => { $('modal').hidden = true; }); gvOpen(); }, true);
(() => { const st = document.createElement('style'); st.textContent = `#cmGoal{display:none!important}.gv-qbtn{width:100%;display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:10px 14px;border-radius:18px;border:3px solid var(--ink);background:linear-gradient(120deg,#3a2f86,#6a5fd0);color:#fff;cursor:pointer;font:inherit;text-align:left;box-shadow:0 4px 0 var(--ink)}.gv-qbtn>span:first-child{font-size:30px}.gv-qbtn span{display:flex;flex-direction:column}.gv-qbtn b{font:800 18px var(--display)}.gv-qbtn small{font-size:12px;color:#ffe08a}.gv-qbtn i{margin-left:auto;font-style:normal;font-size:24px}`; document.head.appendChild(st); })();
