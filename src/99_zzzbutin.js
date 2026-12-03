// ================= v229 · MOINS DE BUTIN, MAIS QUI COMPTE =================
// Le joueur (02/12) : « on a trop de loot » ; un voyage rapportait 10 à 15 objets (beaucoup de bonus s'empilent), « ça perd sa valeur ».
// Décidé : 3 à 5 SORTES d'objets par voyage (3 ; 4 au-delà de 80 km ; 5 au-delà de 300 km). Les objets identiques se regroupent
// (« Galet ×3 » à l'écran de retour). On garde d'abord les objets importants (trésors, récompenses, objets uniques,
// bonus annoncés, objets demandés par un rêve ou une commande), puis les sortes les plus rares. Les autres restent sur place.
function lootTrim(t, k) {
  const bag = (t && t.bag) || []; if (bag.length <= 3) return;
  const keep = it => !!(it.special || it.tresor || it.mys || it.xpr || it.usb || it.f3 || it.map || it.cap || it.trophy || it.quest || it.qid || /carte|plan/i.test(it.sub || ''));
  let want = new Set(); try { want = btWanted(); } catch (e) {} // ce que demandent les rêves et les commandes
  const dist = +t.dist || 0, K = dist >= 300 ? 5 : dist >= 80 ? 4 : 3;
  const kinds = new Map();
  for (const it of bag) { const key = it.name; if (!kinds.has(key)) kinds.set(key, { r: 0, n: 0, imp: false, L: [] }); const g = kinds.get(key); g.L.push(it); g.n++; g.r = Math.max(g.r, it.rarity || 0); if (keep(it) || want.has(it.name)) g.imp = true; }
  const all = [...kinds.values()];
  const imp = all.filter(g => g.imp), rest = all.filter(g => !g.imp).sort((a, b) => (b.r - a.r) || (b.n - a.n) || (Math.random() - 0.5));
  const room = Math.max(1, K - imp.length), chosen = [...imp, ...rest.slice(0, room)];
  const before = bag.length;
  t.bag = chosen.flatMap(g => g.imp ? g.L : g.L.slice(0, 3)); // au plus 3 exemplaires d'une même sorte
  t.trimmed = before - t.bag.length;
}
(() => { const st = document.createElement('style'); st.textContent = `.hcard{position:relative}.hcard .hx{position:absolute;top:-7px;right:-6px;font-style:normal;font:800 13px var(--display);background:var(--ink,#4a3528);color:#fff;border-radius:99px;padding:1px 7px;box-shadow:0 2px 0 rgba(0,0,0,.2)}`; document.head.appendChild(st); })();
window.__loot = { trim: lootTrim };
window.__loot.collectTest = (dd = 40, cat) => { const k = S.sel, P = (typeof PLACES !== 'undefined' && PLACES[0]) || { name: 'Test', lon: 4.85, lat: 45.75, tags: ['ville'] }; const mk = (n, r) => makeItem([n, 'm', 'pierre', r, null, '#aaa'], 0, 'Test', ['ville'], { fixed: r }); S.trips[k] = { dest: { name: P.name, lon: P.lon, lat: P.lat, tags: P.tags || ['ville'], cat: cat || P.cat }, bag: [mk('Galet', 0), mk('Galet', 0), mk('Galet', 0), mk('Plume', 1), mk('Gland', 0), mk('Pomme', 0), mk('Cristal', 2), mk('Feuille', 0), mk('Mousse', 0)], photos: [], coins: 10, xp: 10, dist: dd, luck: 0, total: 1, elapsed: 1, done: true, events: [], journal: [], startedAt: Date.now() - 1000 }; const n0 = S.inv.length; try { collect(); } catch (e) { return 'ERR ' + e.message; } return S.inv.length - n0; };
