// ================= v225 · LE FAMILIDEX : 4 COMPAGNONS ACTIFS, LES AUTRES RANGÉS =================
// Le joueur (02/12) : « j'ai trop de familiers [la barre du haut déborde], il faudrait les envoyer dans un genre de
// pokédex, puis les choisir ». Décisions : 4 compagnons actifs (barre du haut + « Qui part ? »), les autres sont rangés
// dans le Familidex. On y touche un compagnon rangé, puis celui qu'il remplace. Les métiers du Foyer ne changent pas.
// Un compagnon encore en voyage reste visible dans la barre jusqu'à son retour (pour récupérer son butin).
const FDX_MAX = 4;
let fdxPick = null;
const fdxOk = k => !!(S.comps && S.comps[k] && (typeof CHARS === 'undefined' || CHARS[k]));
function fdxAll() { return Object.keys(S.comps || {}).filter(fdxOk); }
function fdxInit() {
  if (S.fdx) return;
  const all = fdxAll(), lv = k => (S.prog && S.prog[k] ? S.prog[k].lvl || 1 : 1);
  const away = all.filter(k => S.trips && S.trips[k]);
  const rest = all.filter(k => !away.includes(k)).sort((a, b) => lv(b) - lv(a));
  S.fdxT = [...away, ...rest].slice(0, FDX_MAX); S.fdx = 1;
}
// liste à part (S.fdxT) : 78_ateliers réécrit S.team au chargement
function fdxTeam() { fdxInit(); const t = (S.fdxT || []).filter(fdxOk).slice(0, FDX_MAX); S.team = t.slice(); return t; }
teamIds = function () {
  const t = fdxTeam(); if (!t.length) { const a = fdxAll(); return a.slice(0, 1); }
  const away = fdxAll().filter(k => !t.includes(k) && S.trips && S.trips[k]);
  return [...t, ...away];
};
teamAdd = function (k) {
  if (!fdxOk(k)) return false; const t = fdxTeam(); if (t.includes(k)) return false;
  if (t.length >= FDX_MAX) { toast(`L’équipe est complète (${FDX_MAX}) : choisissez qui laisser au Familidex.`); return false; }
  S.fdxT = [...t, k]; save(); renderAll(); return true;
};
teamRemove = function (k) {
  const t = fdxTeam(); if (!t.includes(k)) return false;
  if (t.length <= 1) { toast('Il faut garder au moins un compagnon actif.'); return false; }
  S.fdxT = t.filter(x => x !== k); if (S.sel === k) { S.sel = S.fdxT[0]; try { plan.dest = null; } catch (e) {} }
  save(); renderAll(); return true;
};
setTeam = function (ids) {
  const t = [...new Set((ids || []).filter(fdxOk))].slice(0, FDX_MAX); if (!t.length) return false;
  S.fdxT = t; if (!teamIds().includes(S.sel)) S.sel = t[0]; save(); renderAll(); return true;
};
function fdxSwap(inK, outK) {
  const t = fdxTeam();
  if (outK) { const i = t.indexOf(outK); if (i < 0) return; t[i] = inK; }
  else if (t.length < FDX_MAX) t.push(inK); else return;
  S.fdxT = t; if (S.sel === outK) S.sel = inK; fdxPick = null;
  save(); renderAll(); toast(`${CHARS[inK] ? CHARS[inK].name : 'Votre compagnon'} rejoint l’équipe !`);
}

// ---------- la fenêtre ----------
function fdxCard(k, act) {
  const ch = CHARS[k], c = S.comps[k] || {}, p = (S.prog && S.prog[k]) || { lvl: 1 }, t = S.trips && S.trips[k], r = c.rarity || 0;
  let img = ''; try { img = `<img src="${portraitURI(k)}" alt="">`; } catch (e) {}
  const st = t ? `<em class="fdx-st">${t.done ? 'Rentré !' : '⏳ en voyage'}</em>` : '';
  return `<button class="fdx-c r${r}${fdxPick === k ? ' pick' : ''}" data-fdx="${act}:${k}" style="--rc:${RARC[r]};--tint:${eqCall(() => spTint(k), '#fff3dc')}"><span class="fdx-p">${img}</span><b>${esc(ch ? ch.name : '?')}</b><small>niv. ${p.lvl || 1} · ${esc(eqCall(() => spName(spOf(k)), ''))}</small>${st}</button>`;
}
function fdxHTML() {
  const t = fdxTeam(), rest = fdxAll().filter(k => !t.includes(k));
  const lv = k => (S.prog && S.prog[k] ? S.prog[k].lvl || 1 : 1);
  rest.sort((a, b) => lv(b) - lv(a));
  const hint = fdxPick ? `Qui laisse sa place à <b>${esc(CHARS[fdxPick].name)}</b> ? Touchez-le.` : 'Touchez un compagnon rangé pour le prendre dans l’équipe.';
  let h = `<div class="fdx"><span class="eco-kick">Vos compagnons</span><h2>Familidex</h2><p class="fdx-hint${fdxPick ? ' on' : ''}">${hint}</p>`;
  h += `<h3 class="fdx-h">Équipe <small>${t.length}/${FDX_MAX} · ils voyagent</small></h3><div class="fdx-team${fdxPick ? ' choose' : ''}">${t.map(k => fdxCard(k, 'out')).join('')}${t.length < FDX_MAX ? Array.from({ length: FDX_MAX - t.length }, () => `<button class="fdx-c empty" data-fdx="free:"><span>Place libre</span></button>`).join('') : ''}</div>`;
  h += `<h3 class="fdx-h">Rangés <small>${rest.length}</small></h3>`;
  h += rest.length ? `<div class="fdx-grid">${rest.map(k => fdxCard(k, 'in')).join('')}</div>` : `<p class="small">Personne n’est rangé pour l’instant.</p>`;
  return h + `<div class="cp-acts">${fdxPick ? '<button class="btn cream" data-fdx="cancel:">Annuler</button>' : ''}<button class="btn cream" data-closemodal="1">Fermer</button></div></div>`;
}
function fdxOpen() { showModal(fdxHTML()); }
document.addEventListener('click', ev => {
  const el = ev.target.closest && ev.target.closest('[data-fdx],[data-fdx-open]'); if (!el) return;
  ev.stopPropagation();
  if (el.dataset.fdxOpen) { fdxPick = null; fdxOpen(); return; }
  const [a, k] = el.dataset.fdx.split(':');
  if (a === 'cancel') { fdxPick = null; fdxOpen(); return; }
  if (a === 'in') { if (fdxTeam().length < FDX_MAX) { fdxSwap(k, null); fdxOpen(); return; } fdxPick = fdxPick === k ? null : k; fdxOpen(); return; }
  if (a === 'free') { if (fdxPick) { fdxSwap(fdxPick, null); fdxOpen(); } return; }
  if (a === 'out') {
    if (fdxPick) {
      if (S.trips && S.trips[k]) { toast(`${CHARS[k].name} est en voyage : choisissez quelqu’un d’autre.`); return; }
      fdxSwap(fdxPick, k); fdxOpen(); return;
    }
    toast('Touchez d’abord un compagnon rangé, en dessous.'); return;
  }
}, true);

// ---------- le bouton au bout de la barre du haut ----------
if (typeof renderComps === 'function') renderComps = (orig => function () {
  const r = orig.apply(this, arguments);
  try {
    const box = document.getElementById('hudComps'); if (!box || box.querySelector('.fdx-btn')) return r;
    const n = fdxAll().length - fdxTeam().length;
    if (n > 0 || fdxAll().length > 1) box.insertAdjacentHTML('beforeend', `<button class="fdx-btn" data-fdx-open="1" aria-label="Familidex : ${fdxAll().length} compagnons"><span>📖</span><b>${fdxAll().length}</b></button>`);
  } catch (e) {}
  return r;
})(renderComps);
try { fdxInit(); } catch (e) {}

(() => {
  const st = document.createElement('style');
  st.textContent = `
.fdx-btn{flex:none;align-self:flex-start;margin:8px 0 0 2px;width:44px;height:52px;border-radius:14px;background:var(--paper);border:2.5px solid var(--ink);box-shadow:0 3px 0 var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font:inherit;color:var(--ink);line-height:1}
.fdx-btn span{font-size:18px}.fdx-btn b{font:800 13px var(--display);margin-top:2px}
.fdx{display:flex;flex-direction:column;gap:6px;max-height:80vh;overflow:auto}
.fdx h2{margin:0;text-align:center}
.fdx-hint{margin:0;text-align:center;font-size:13px;color:var(--ink2);padding:6px 8px;border-radius:12px}
.fdx-hint.on{background:#fff1c2;color:var(--ink);font-weight:700;animation:pulse .8s ease-in-out infinite alternate}
.fdx-h{margin:6px 0 0;font:800 16px var(--display);display:flex;align-items:baseline;gap:6px}.fdx-h small{font:600 12px var(--body,inherit);color:var(--ink2)}
.fdx-team{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px;border-radius:16px;background:#f3ecdd}
.fdx-team.choose{background:#fff1c2;box-shadow:inset 0 0 0 2.5px #e9c46a}
.fdx-team.choose .fdx-c:not(.empty){animation:fdxWig .6s ease-in-out infinite alternate}
@keyframes fdxWig{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
.fdx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:6px}
.fdx-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px 6px;border-radius:14px;background:#fff;border:2.5px solid var(--rc);cursor:pointer;font:inherit;color:var(--ink);min-width:0}
.fdx-c.pick{background:#fff1c2;box-shadow:0 0 0 3px #e9c46a;transform:translateY(-3px)}
.fdx-p{width:52px;height:52px;border-radius:50%;background:var(--tint);display:grid;place-items:center;overflow:hidden}
.fdx-p img{width:46px;height:50px;object-fit:contain}
.fdx-c b{font:800 12px var(--display);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fdx-c small{font-size:9.5px;color:var(--ink2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fdx-st{position:absolute;top:-6px;right:-4px;font-style:normal;font:800 9px var(--display);background:#7fb0ea;color:#fff;border-radius:99px;padding:1px 5px}
.fdx-c.empty{border-style:dashed;border-color:var(--line);min-height:96px;justify-content:center;color:var(--ink2);font-size:11px}
`;
  document.head.appendChild(st);
})();
window.__fdx = { team: () => fdxTeam(), all: () => fdxAll(), open: fdxOpen };
try { const t = fdxTeam(); if (t.length && !t.includes(S.sel) && !(S.trips && S.trips[S.sel])) S.sel = t[0]; } catch (e) {}
// un nouveau compagnon prend une place libre ; sinon il est rangé au Familidex
GAME.on('comp:new', e => { try { const t = fdxTeam(); if (e && e.id && fdxOk(e.id) && !t.includes(e.id) && t.length < FDX_MAX) { S.fdxT = [...t, e.id]; save(); } } catch (er) {} });
window.__fdx.add = sp => addComp({ sp });
