// ================= v259 · LE GRAND MÉNAGE DE L'ANCIEN SYSTÈME =================
// Validé par le joueur (06/12) : on retire tout ce qui parle encore de risques, de pourcentages, de portée, de matériel
// d'expédition et de métiers. On garde l'arbre de talents (pour plus tard) mais SANS ses bonus ; le Tournoi ; le Marché
// mondial (adapté) ; les choix en route (sans blessure). La Forge disparaît : son rôle passe à l'atelier de Couture,
// qui devient « l'atelier d'équipement » (fil et enclume réunis).
const mn$ = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { console.error('ménage', e); return d; } };

// 1 · matériel d'expédition (crampons, palmes, lampe, gourde, manteau, jumelles, boussole) : plus fabriqué ni vendu ni « équipé »
mn$(() => { for (let i = RECIPES.length - 1; i >= 0; i--) if (RECIPES[i].kind === 'Équipement') RECIPES.splice(i, 1); });
mn$(() => { for (let i = BQ_CAT.length - 1; i >= 0; i--) if (/^xg_/.test(BQ_CAT[i].key || '')) BQ_CAT.splice(i, 1); });
if (typeof itemUses === 'function') itemUses = (orig => function (it) { const L = orig.apply(this, arguments); return Array.isArray(L) ? L.filter(u => u && u.kind !== 'expedition') : L; })(itemUses);

// 2 · la Forge disparaît ; la Couture devient l'atelier d'équipement (fil + enclume)
mn$(() => {
  const C = HM_ROOMS.find(R => R.id === 'couture'); if (C) { C.nm = 'Atelier d’équipement'; C.v = 'Équipement'; C.e = '🧵'; }
  HM_INFO.couture = 'Fabriquez des habits : chacun donne des stats (⚔️ 🛡️ 💨 ❤️) à celui qui le porte. On habille ses familiers dans Compagnons › Équipement.';
});
// la Forge reste déclarée (ses dessins en dépendent) mais n'est plus proposée : onglet masqué, on la saute
if (typeof hmRoom !== 'undefined' && hmRoom === 'forge') hmRoom = 'couture';
if (typeof hmGo === 'function') hmGo = function (d) { const L = HM_ROOMS.filter(x => x.id !== 'forge'); const i = Math.max(0, L.findIndex(x => x.id === hmRoom)); hmRoom = L[(i + d + L.length) % L.length].id; renderPanel(); };
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-hmroom="forge"]'); if (b) { ev.stopPropagation(); ev.preventDefault(); } }, true);
setInterval(() => { if (typeof hmRoom !== 'undefined' && hmRoom === 'forge') { hmRoom = 'couture'; mn$(() => renderPanel()); } }, 1000);
// les recettes d'habits affichent leurs stats ; plus de « +25 % de vitesse » ni de « chef-d'œuvre +10 % »
if (typeof hmStationHTML !== 'undefined') hmStationHTML = (orig => function (R) {
  let h = orig.apply(this, arguments);
  return mn$(() => {
    h = h.replace(/\+25 % de vitesse(, )?/g, '').replace(/, \+10 % de chefs-d’œuvre/g, '').replace(/<small>Niveau (\d) : <\/small>/g, '');
    if (R && R.id === 'couture') {
      const T = document.createElement('div'); T.innerHTML = h;
      T.querySelectorAll('.atl-r').forEach(row => { const b = row.querySelector('[data-ststart]'), r = b && RECIPES.find(x => x.id === b.dataset.ststart); if (!r) return; const st = clothTxt({ name: r.out[0], cat: 'v', rarity: r.out[3] }); const sm = row.querySelector('small'); if (sm) sm.insertAdjacentHTML('beforebegin', `<em class="mn-st">${st}</em>`); });
      T.querySelectorAll('.hm-tip').forEach(p => { if (/On s’équipe au départ/.test(p.textContent)) p.textContent = 'On habille ses familiers dans Compagnons › Équipement.'; });
      h = T.innerHTML;
    }
    return h;
  }, h);
})(hmStationHTML);
if (typeof hmWorkHTML !== 'undefined') hmWorkHTML = (orig => function () {
  return String(orig.apply(this, arguments)).replace(/Avec lui, l’atelier va 10 % plus vite[^<]*/g, 'Sans artisan, l’atelier ne fabrique rien : choisissez un familier qui restera travailler ici.');
})(hmWorkHTML);

// 3 · plus de blessures (repos forcé) après un voyage difficile
mn$(() => { xpState().hurt = {}; });
GAME.on('trip:return', () => setTimeout(() => mn$(() => { xpState().hurt = {}; }), 50));
setInterval(() => mn$(() => { const h = xpState().hurt; if (h && Object.keys(h).length) xpState().hurt = {}; }), 5000);

// 4 · le confort du Foyer ne donne plus de « +% de butin / −% de risques »
if (typeof f3Eff === 'function') f3Eff = (orig => function () { const E = orig.apply(this, arguments) || {}; return Object.assign({}, E, { p: 0 }); })(f3Eff);
if (typeof f3EffTxt === 'function') f3EffTxt = function (E) { E = E || f3Eff(); return `${E.nm || 'Foyer'} : décorez-le à votre goût`; };
if (typeof f3EffShort === 'function') f3EffShort = () => 'Décorez-le à votre goût';

// 5 · métiers (alpiniste, plongeur…) : plus de lieux « réservés »
startTrip = (orig => function () { mn$(() => { if (plan.dest && plan.dest.eqsp) delete plan.dest.eqsp; }); return orig.apply(this, arguments); })(startTrip);

// 6 · l'arbre de talents est gardé pour plus tard, mais ses bonus et ceux des vêtements en voyage n'agissent plus
talentsOf = () => [];
if (typeof cpApplyTrip === 'function') cpApplyTrip = function (k, t) { if (t) t.cpDone = 1; };

// 7 · « lieu épuisé » retiré (en doublon avec l'expérience qui baisse quand on revient au même endroit)
if (typeof dfExInfo === 'function') dfExInfo = () => ({ n: 0, f: 1, back: 0 });

// 8 · comptoir : les plats ne sont plus « d'endurance / de chaleur / de fraîcheur / de moral », ce sont de bons plats
mn$(() => Object.keys(EQ_K).forEach(id => { EQ_K[id][0] = 'Bon plat'; EQ_K[id][2] = 'rend de l’énergie ❤️ et de l’expérience'; EQ_K[id][3] = 'pour la route'; }));
if (typeof renderVoyage === 'function') renderVoyage = (orig => function (box) {
  const r = orig.apply(this, arguments);
  mn$(() => { if (!box) return; box.querySelectorAll('.eqp-none').forEach(p => { p.textContent = 'Aucun plat prêt : préparez-en au comptoir, ils rendent de l’énergie.'; }); });
  return r;
})(renderVoyage);

// 9 · Portail : l'éveil (étoiles) donne +3 à chaque stat par étoile, au lieu de « +5 % de portée »
if (typeof cbStats === 'function') cbStats = (orig => function (k) {
  const st = orig.apply(this, arguments), a = mn$(() => pzAwk(k), 0); if (!a) return st;
  const g = Object.assign({}, st.g); ['att', 'def', 'vit'].forEach(s => { g[s] += 3 * a; });
  return Object.assign({}, st, { att: st.att + 3 * a, def: st.def + 3 * a, vit: st.vit + 3 * a, g });
})(cbStats);

// 10 · le tutoriel n'apprend plus la portée ni la boussole (étapes retirées : portée, boussole, équiper, désormais accessible)
mn$(() => {
  for (let i = TU_STEPS.length - 1; i >= 0; i--) if (['portee', 'boussole', 'equiper', 'accessible'].includes(TU_STEPS[i].id)) TU_STEPS.splice(i, 1);
  TU_STEPS.forEach(st => { if (st.id === 'carnet') st.num = 6; if (st.id === 'fin') st.num = 7; });
});

(() => { const st = document.createElement('style'); st.textContent = `[data-hmroom="forge"]{display:none!important}.mn-st{display:block;font-style:normal;font:800 11.5px var(--display);color:#2b8a4a}`; document.head.appendChild(st); })();
