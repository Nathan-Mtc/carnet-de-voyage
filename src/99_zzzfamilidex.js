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
  const hint = fdxPick ? `Qui laisse sa place à <b>${esc(CHARS[fdxPick].name)}</b> ? Touchez-le.` : 'Touchez un compagnon pour voir sa fiche.';
  let h = `<div class="fdx"><span class="eco-kick">Vos compagnons</span><h2>Familidex</h2><p class="fdx-hint${fdxPick ? ' on' : ''}">${hint}</p>`;
  h += `<h3 class="fdx-h">Équipe <small>${t.length}/${FDX_MAX} · ils voyagent</small></h3><div class="fdx-team${fdxPick ? ' choose' : ''}">${t.map(k => fdxCard(k, 'out')).join('')}${t.length < FDX_MAX ? Array.from({ length: FDX_MAX - t.length }, () => `<button class="fdx-c empty" data-fdx="free:"><span>Place libre</span></button>`).join('') : ''}</div>`;
  h += `<h3 class="fdx-h">Rangés <small>${rest.length}</small></h3>`;
  h += rest.length ? `<div class="fdx-grid">${rest.map(k => fdxCard(k, 'in')).join('')}</div>` : `<p class="small">Personne n’est rangé pour l’instant.</p>`;
  return h + `<div class="cp-acts">${fdxPick ? '<button class="btn cream" data-fdx="cancel:">Annuler</button>' : ''}<button class="btn cream" data-closemodal="1">Fermer</button></div></div>`;
}
function fdxOpen() { showModal(fdxHTML()); }
// v226 : toucher un compagnon montre sa fiche (niveau, espèce, couleurs, métier…) ; de là, on le prend dans l'équipe
function fdxInfoHTML(k) {
  const ch = CHARS[k], c = S.comps[k] || {}, p = (S.prog && S.prog[k]) || { lvl: 1, xp: 0 }, r = c.rarity || 0, inT = fdxTeam().includes(k), sp = eqCall(() => spOf(k), '');
  const need = eqCall(() => needXP(p.lvl || 1), 0), f = need ? Math.min(1, (p.xp || 0) / need) : 0;
  const job = eqCall(() => (typeof atJobOf === 'function' ? atJobOf(k) : ''), ''), awk = eqCall(() => ecoAwk(sp), 0);
  const pal = c.genes && c.genes.pal, form = pal === 'capsule_or' ? 'Brillant ✨' : pal === 'capsule' ? 'Étoilé' : '';
  let img = ''; try { img = drawChar(k, S.outfits && S.outfits[k], 'rire', 'fdi' + uidGen()); } catch (e) { try { img = `<img src="${portraitURI(k)}" alt="">`; } catch (er) {} }
  const row = (a, b) => b ? `<div class="fdi-r"><span>${a}</span><b>${b}</b></div>` : '';
  let h = `<div class="fdi" style="--rc:${RARC[r]};--tint:${eqCall(() => spTint(k), '#fff3dc')}"><span class="fdi-art">${img}</span><b class="fdi-nm">${esc(ch ? ch.name : '?')}</b><span class="fdi-rar">${RARITY[r]}${form ? ' · ' + form : ''}</span>`;
  h += `<div class="fdi-lv"><b>Niveau ${p.lvl || 1}</b><span class="fdi-bar"><i style="width:${(f * 100).toFixed(0)}%"></i></span><small>${p.xp || 0} / ${need} XP</small></div>`;
  h += `<div class="fdi-rows">${row('Espèce', esc(eqCall(() => spName(sp), '')))}${row('Couleurs', esc(eqCall(() => genesText(c), '')))}${row('Métier', esc(job))}${awk ? row('Éveil', '★'.repeat(awk) + ` (+${awk * 5} % portée et butin)`) : ''}${row('Statut', inT ? (S.trips && S.trips[k] ? 'En voyage' : 'Dans l’équipe') : 'Rangé au Familidex')}</div>`;
  h += `<div class="cp-acts">${inT ? `<button class="btn gold" data-fdx="fiche:${k}">Fiche complète</button>` : `<button class="btn green" data-fdx="take:${k}">Prendre dans l’équipe</button>`}<button class="btn cream" data-fdx="back:">Retour</button></div></div>`;
  return h;
}
document.addEventListener('click', ev => {
  const el = ev.target.closest && ev.target.closest('[data-fdx],[data-fdx-open]'); if (!el) return;
  ev.stopPropagation();
  if (el.dataset.fdxOpen) { fdxPick = null; fdxOpen(); return; }
  const [a, k] = el.dataset.fdx.split(':');
  if (a === 'cancel') { fdxPick = null; fdxOpen(); return; }
  if (a === 'back') { fdxOpen(); return; }
  if (a === 'fiche') { $('modal').hidden = true; selectComp(k); if (typeof openCompagnons === 'function') openCompagnons('talents'); return; }
  if (a === 'take') { if (fdxTeam().length < FDX_MAX) { fdxSwap(k, null); fdxOpen(); return; } fdxPick = k; fdxOpen(); return; }
  if (a === 'in') { if (fdxPick) { fdxPick = fdxPick === k ? null : k; fdxOpen(); return; } showModal(fdxInfoHTML(k)); return; }
  if (a === 'free') { if (fdxPick) { fdxSwap(fdxPick, null); fdxOpen(); } return; }
  if (a === 'out') {
    if (fdxPick) {
      if (S.trips && S.trips[k]) { toast(`${CHARS[k].name} est en voyage : choisissez quelqu’un d’autre.`); return; }
      fdxSwap(fdxPick, k); fdxOpen(); return;
    }
    showModal(fdxInfoHTML(k)); return;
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
.fdi{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
.fdi-art{width:150px;height:150px;border-radius:50%;background:var(--tint);border:4px solid var(--rc);display:grid;place-items:center;overflow:hidden;box-shadow:0 0 18px color-mix(in srgb,var(--rc) 50%,transparent)}
.fdi-art svg,.fdi-art img{width:92%;height:92%}
.fdi-nm{font:800 24px var(--display);margin-top:4px}
.fdi-rar{font:800 12px var(--display);color:var(--rc);text-transform:uppercase;letter-spacing:.06em}
.fdi-lv{width:100%;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;background:#faf6ee;border-radius:12px;padding:7px 10px;margin-top:4px}
.fdi-lv b{font:800 15px var(--display)}.fdi-lv small{font-size:11px;color:var(--ink2)}
.fdi-bar{height:10px;border-radius:99px;background:#e8dfcc;overflow:hidden}.fdi-bar i{display:block;height:100%;background:linear-gradient(90deg,#8be09d,#45a85c)}
.fdi-rows{width:100%;display:flex;flex-direction:column;gap:3px}
.fdi-r{display:flex;justify-content:space-between;gap:10px;padding:5px 8px;border-bottom:1.5px dashed var(--line);font-size:13px;text-align:right}.fdi-r span{color:var(--ink2);text-align:left}
.fdx-c.empty{border-style:dashed;border-color:var(--line);min-height:96px;justify-content:center;color:var(--ink2);font-size:11px}
`;
  document.head.appendChild(st);
})();
window.__fdx = { team: () => fdxTeam(), all: () => fdxAll(), open: fdxOpen };
try { const t = fdxTeam(); if (t.length && !t.includes(S.sel) && !(S.trips && S.trips[S.sel])) S.sel = t[0]; } catch (e) {}
// un nouveau compagnon prend une place libre ; sinon il est rangé au Familidex
GAME.on('comp:new', e => { try { const t = fdxTeam(); if (e && e.id && fdxOk(e.id) && !t.includes(e.id) && t.length < FDX_MAX) { S.fdxT = [...t, e.id]; save(); } } catch (er) {} });
window.__fdx.add = sp => addComp({ sp });
