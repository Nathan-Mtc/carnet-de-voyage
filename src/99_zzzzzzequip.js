// ================= v252 · LES HABITS = L'ÉQUIPEMENT =================
// Le joueur (06/12) : « Spécialité n'a pas de sens, on supprime ; Nourrir et Matériel dans Habits, renommé Équipement ;
// les habits, ils nous servent à quoi ? » → « n'importe quel habit donne des stats, pas tel emplacement = telle stat » ;
// « Compédium, on supprime ».
// • Chaque vêtement a SES stats (⚔️ 🛡️ 💨 ❤️), fixes, selon son nom et sa rareté (plus rare = plus fort).
//   Elles s'ajoutent aux stats du familier qui le porte. Les anciens bonus en % (risques, butin, ensembles) sont retirés.
// • Onglet Compagnons : « Habits » devient « Équipement » (la penderie + les stats portées + Nourrir) ;
//   Talents, Compédium (et donc Matériel, Spécialité) disparaissent.
// • Le Bandeau / la Carapace… de v250 ne sont plus proposés : ce sont les habits qui font ce travail.
const eqx$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
const eqxHash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// stats d'un habit : 3 points au commun, +3 par rareté ; 1 ou 2 stats ; les PV comptent ×2,5
function clothStats(it) {
  const o = { att: 0, def: 0, vit: 0, pv: 0 }; if (!it || it.cat !== 'v') return o;
  const r = Math.max(0, Math.min(4, it.rarity || 0)), P = 3 + 3 * r, h = eqxHash(String(it.name || '').replace(/ \(.*\)$/, ''));
  const K = ['att', 'def', 'vit', 'pv'], a = K[h % 4], b = K[(h >> 3) % 4];
  const put = (s, n) => { o[s] += s === 'pv' ? Math.round(n * 2.5) : n; };
  if (a === b || (h >> 7) % 3 === 0) put(a, P); else { const p1 = Math.ceil(P * 0.6); put(a, p1); put(b, P - p1); }
  return o;
}
const clothTxt = it => { const o = clothStats(it); return ['att', 'def', 'vit', 'pv'].filter(s => o[s]).map(s => `${CB_IC[s]} +${o[s]}`).join('  ') || '—'; };
// le total porté par k → remplace l'équipement de v250
gqBonus = k => { const b = { pv: 0, att: 0, def: 0, vit: 0 }; eqx$(() => usWornItems(k), []).forEach(it => { const o = clothStats(it); for (const s in b) b[s] += o[s]; }); return b; };
// les anciens bonus en % (risques, butin, ensembles) n'ont plus d'effet
if (typeof usBonusOf === 'function') usBonusOf = () => [];
if (typeof usWearOf === 'function') usWearOf = it => (it && it.cat === 'v') ? { t: null, k: null, v: 0, txt: clothTxt(it) } : null;
// la ligne sous le miroir : les stats portées
if (typeof grBonusLine === 'function') grBonusLine = function (k) {
  const g = gqBonus(k), st = eqx$(() => cbStats(k), null);
  const chips = ['att', 'def', 'vit', 'pv'].map(s => `<span class="eqx-c${g[s] ? ' up' : ''}">${CB_IC[s]} ${CB_NM[s]} <b>${s === 'pv' ? (st ? st.pvMax : '') : (st ? st[s] : '')}</b>${g[s] ? ` <em>+${g[s]}</em>` : ''}</span>`).join('');
  return `<div class="eqx-sum"><p class="eqx-h">Les stats de ${esc(CHARS[k].name)} <small>en vert : grâce aux habits</small></p><div class="eqx-cs">${chips}</div></div>`;
};
// « Équiper » (écran du voyage, fiche) ouvre la penderie du familier
gqOpen = k => { if (!CHARS[k]) return; eqx$(() => { $('modal').hidden = true; }); S.sel = k; compView = 'garde'; openSheet('compagnons', true); renderPanel(); };

// ---------- les onglets : Équipement (+ Tournoi) ----------
function eqxTabs() {
  const A = eqx$(() => SUBTABS.compagnons, null); if (!A) return;
  for (let i = A.length - 1; i >= 0; i--) if (['talents', 'compedium'].includes(A[i][0])) A.splice(i, 1);
  A.forEach(x => { if (x[0] === 'garde') x[1] = 'Équipement'; });
  if (typeof compView !== 'undefined' && ['talents', 'compedium'].includes(compView)) compView = 'garde';
}
eqxTabs();
if (typeof renderPanel === 'function') renderPanel = (orig => function () { eqx$(eqxTabs); return orig.apply(this, arguments); })(renderPanel);
if (typeof TAB_ALIAS !== 'undefined') Object.assign(TAB_ALIAS, { talents: ['compagnons', 'garde'], compedium: ['compagnons', 'garde'], equipement: ['compagnons', 'garde'] });
// sous la penderie : Nourrir
if (typeof renderCompagnons === 'function') renderCompagnons = (orig => function (box) {
  const r = orig.apply(this, arguments);
  eqx$(() => {
    if (compView !== 'garde' || !box || !CHARS[S.sel] || box.querySelector('.pg-feed')) return;
    const h = eqx$(() => pgFeedHTML(S.sel), ''); if (h) box.insertAdjacentHTML('beforeend', `<div class="eqx-feed">${h}</div>`);
    box.querySelectorAll('.pg-pow').forEach(e => e.remove()); // « Au stade suivant : Endurance −10 % » : ancien système
  });
  return r;
})(renderCompagnons);

(() => { const st = document.createElement('style'); st.textContent = `
.eqx-sum{margin:8px 0;padding:8px 10px;border:2px solid var(--line,#e7dccb);border-radius:14px;background:#fff}
.eqx-h{margin:0 0 6px;font:800 13.5px var(--display,inherit)}.eqx-h small{font:600 11.5px var(--body,inherit);color:#2f7f4c;margin-left:4px}
.eqx-cs{display:grid;grid-template-columns:1fr 1fr;gap:5px}.eqx-c{background:#f6efe2;border-radius:10px;padding:4px 8px;font-size:12.5px;font-weight:700}
.eqx-c b{font:800 13px var(--display)}.eqx-c em{font-style:normal;color:#2b8a4a;font-weight:800}.eqx-c.up{background:#eaf6ea}
.eqx-feed{margin-top:8px}
`; document.head.appendChild(st); })();
window.__eqx = { add: (sub, name, r) => { S.inv.push({ id: "tv" + uidGen(), cat: "v", sub, name, rarity: r || 0, look: "beret" }); return "ok"; }, stats: clothStats, txt: clothTxt, open: () => gqOpen(S.sel), tabs: () => SUBTABS.compagnons.map(x => x[1]).join(","), wear: () => { const it = (S.inv || []).find(x => x.cat === "v"); if (!it) return "pas d habit"; S.outfits[S.sel].worn = S.outfits[S.sel].worn || {}; S.outfits[S.sel].worn[it.sub] = it.id; renderPanel(); return it.name + " " + clothTxt(it); } };

// ================= v255 · NOURRIR = EXPÉRIENCE + ÉNERGIE, ET LE PORTRAIT OUVRE CE MENU =================
// Le joueur : « quand je nourris le familier il gagne quoi ? » → de l'expérience et de l'énergie, rien d'autre
// (les « pouvoirs » de stade et la joie cachée du Foyer, restes de l'ancien système, sont retirés).
// « Quand on clique sur le familier en haut, on tombe sur ce menu » : toucher le portrait d'un familier à la maison
// ouvre Compagnons › Équipement (penderie, stats, Nourrir) ; s'il est en voyage, on suit son voyage comme avant.
if (typeof pgFeed === 'function') pgFeed = function (k, id) {
  const it = (S.inv || []).find(i => i.id === id && i.cat === 'n'); if (!it || !S.prog[k] || !S.comps[k]) return null;
  if (eqx$(() => tasteOf(k, it), 'like') === 'hate') return null;
  const st0 = eqx$(() => pgStage(k), 0), lv0 = S.prog[k].lvl, love = eqx$(() => tasteOf(k, it), 'like') === 'love';
  const g = snackVal(it);
  S.inv.splice(S.inv.indexOf(it), 1);
  const xp = addXP(k, pgFoodXP(k, it)); nrgAdd(k, g);
  S.stats.fed = (S.stats.fed || 0) + 1;
  const st1 = eqx$(() => pgStage(k), st0); eqx$(() => { pgState().pw[k] = st1; });
  save(); eqx$(() => renderComps());
  toast(`${CHARS[k].name} se régale${love ? ' (son plat préféré : XP ×2)' : ''} : +${xp} XP · +${g} ❤️${S.prog[k].lvl > lv0 ? ` · niveau ${S.prog[k].lvl} !` : ''}`);
  eqx$(() => pgCheck());
  return { xp, st0, st1 };
};
// sur chaque plat : l'expérience ET l'énergie qu'il donne ; plus de ligne « pouvoir »
if (typeof pgFeedHTML === 'function') pgFeedHTML = (orig => function (k) {
  const h = orig.apply(this, arguments);
  return eqx$(() => {
    const T = document.createElement('div'); T.innerHTML = h;
    T.querySelectorAll('.pg-pow').forEach(e => e.remove());
    T.querySelectorAll('.pg-fd[data-pgfeed]').forEach(b => {
      const id = b.dataset.pgfeed.split(':').slice(1).join(':'), it = (S.inv || []).find(i => i.id === id), sm = b.querySelector('small');
      if (it && sm) sm.innerHTML = `${sm.textContent} XP<br>+${snackVal(it)} ❤️`;
    });
    return T.innerHTML;
  }, h);
})(pgFeedHTML);
// toucher le portrait (en haut) : le menu du familier
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('#hudComps .hc-btn[data-sel]'); if (!b) return;
  const k = b.dataset.sel; if (!CHARS[k] || (S.trips && S.trips[k]) || eqx$(() => tuOn(), false)) return;
  ev.stopPropagation(); ev.preventDefault();
  eqx$(() => { if (S.sel !== k) selectComp(k); });
  compView = 'garde'; openSheet('compagnons'); renderPanel();
}, true);
(() => { const st = document.createElement('style'); st.textContent = `.pg-fd small{line-height:1.15;text-align:center}`; document.head.appendChild(st); })();
// v256 · « pourquoi quand j'envoie quelqu'un en expédition ça dézoome ? » : au départ, la carte ne bouge plus.
let eqxKeep = 0;
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#goBtn')) eqxKeep = Date.now(); }, true);
if (typeof zoomTo === 'function') zoomTo = (orig => function () { if (Date.now() - eqxKeep < 1500) return; return orig.apply(this, arguments); })(zoomTo);
