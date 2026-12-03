// ================= v230 · LES FAMILIERS DU QUOTIDIEN (refonte, étape 1 : le premier habitat) =================
// Règle du jeu (03/12) : chaque type de vrai lieu est la maison d'un familier. Ce qu'on trouve là n'existe nulle part ailleurs
// (ni au Portail, ni aux défis). Premier essai voulu par le joueur : UN seul familier, Miette, la souris des fournils (boulangeries).
// Déclaré ici, tôt, pour que les compagnons sauvegardés se redessinent au chargement (la rencontre est dans 99_zzzhabitat.js).
// grandes oreilles rondes de souris (pièce de dessin ajoutée aux oreilles existantes)
EARS.souris = function (ch, c, L) {
  const k = ch.head.rx / 94, y = 150 - ch.head.ry + 8;
  return earPair(ch, 64 * k, y, 22, 'souris', `<ellipse cx="0" cy="0" rx="30" ry="28" fill="${c.fur}" stroke="${L}" stroke-width="2.4"/><ellipse cx="0" cy="3" rx="19" ry="17" fill="${c.inner || '#f2a6b4'}"/>`);
};
const HAB_SP = [
  { id: 'miette', nm: 'Miette', art: 'une souris des fournils', fem: 1, cat: 'boulangerie', lieu: 'les boulangeries', ter: ['ville'], tier: 0,
    bait: /pain|baguette|croissant|brioche|viennois|fougasse|pain au/i, baitNm: 'du pain',
    names: ['Miette', 'Brioche', 'Farine', 'Croûton', 'Mie', 'Levain', 'Chouquette', 'Pistole'],
    perso: 'Gourmande', bio: 'Elle se faufile dans les fournils avant l’aube pour goûter la première fournée. Elle sent le pain chaud.',
    love: 'les croûtes dorées, la chaleur du four', hate: 'les balais, le pain rassis',
    clue: ['Une odeur de pain chaud… et deux petites oreilles derrière les sacs de farine.', 'Elle vit dans les boulangeries, près du four.'],
    lines: { tap: ['Ça sent bon le pain chaud !', 'On passe par la boulangerie ?'], away: ['Je renifle toutes les boulangeries du coin !'] },
    tint: '#f6ead6', col: '#d9b98a', egg: { a: '#f6ead6', b: '#c98a4a', m: 'dots' } },
];
(() => {
  const D = {
    miette: { shape: faMam({ tw: 40, head: { rx: 98, ry: 80 }, eye: { dx: 38, y: 150, rx: 13, ry: 14.5 }, iris: '#3a2620', belly: 'round', torso: 'round' }),
      parts: { ears: 'souris', tail: 'chat', snout: 'chat', mask: null, arms: 'arm', hands: 'paw' }, graft: ['ears', 'tail'], graftNames: { ears: 'Oreilles' },
      pals: [PAL('naturel', 'Farine', 0, '#efe2cc', '#b98a5a', '#fffaf0', { x: { inner: '#f2a6b4', nose: '#e88a9a' } }),
        PAL('croute', 'Croûte dorée', 0, '#e2b77a', '#8a5a30', '#fbefdc', { x: { inner: '#f2a6b4', nose: '#e88a9a' } }),
        PAL('seigle', 'Seigle', 0, '#a8876a', '#5a4030', '#efe2cf', { x: { inner: '#e9a0aa' } }),
        PAL('chocolatine', 'Chocolatine', 1, '#8a5a3a', '#3e2618', '#f2ddc4', { x: { inner: '#e9a0aa' } })], sh: ['nuit', 'sucre'] },
  };
  for (const f of HAB_SP) {
    const d = D[f.id]; if (!d || SPECIES[f.id]) continue;
    const S0 = SPECIES[f.id] = { name: f.nm, habitat: f.clue[1], shape: d.shape, parts: d.parts, graft: d.graft, graftNames: d.graftNames, palettes: [...d.pals, ...sharedPals((d.sh || []).filter(x => typeof SHARED_PAL !== 'undefined' && SHARED_PAL[x]))], patterns: ALL_PATS, egg: f.egg };
    S0.id = f.id; S0.hab = f.cat;
    const p = S0.palettes[0];
    S0.defGenes = { pal: p.id, base: p.base, accent: p.accent, belly: p.belly, pattern: p.pat || 'uni', patCol: p.pc || mixHex(p.base, p.accent, 0.55), eye: 'def', special: 'none' };
    S0.traits = Object.fromEntries(S0.graft.map(t => [t, (S0.graftNames && S0.graftNames[t]) || TRAIT_NAMES[t]]));
  }
})();

// ================= v231 · LES 50 FAMILIERS DE RHÔNE-ALPES (dessins) =================
// Liste validée par le joueur (03/12, projet › claude/familiers-rhone-alpes.md). Chaque espèce est assemblée avec les pièces
// de dessin existantes, plus quelques nouvelles (ci-dessous). sec = rubrique du carnet ; cat = type de lieu (ville) ; nat = paysage.
{
  const hY = ch => 150 - ch.head.ry;
  Object.assign(EARS, {
    lapin(ch, c, L) { const k = ch.head.rx / 94; return earPair(ch, 30 * k, hY(ch) + 14, 10, 'lapin', `<ellipse cx="0" cy="-36" rx="15" ry="42" fill="${c.fur}" stroke="${L}" stroke-width="2.4"/><ellipse cx="0" cy="-32" rx="7" ry="30" fill="${c.inner || '#f2b6c0'}"/>`); },
    tombe(ch, c, L) { const k = ch.head.rx / 94; return earPair(ch, 78 * k, hY(ch) + 34, -16, 'tombe', `<ellipse cx="0" cy="34" rx="17" ry="40" fill="${c.dark}" stroke="${L}" stroke-width="2.4"/><ellipse cx="0" cy="30" rx="8" ry="27" fill="${c.inner || '#f2b6c0'}" opacity=".8"/>`); },
    chauve(ch, c, L) { const k = ch.head.rx / 94; return earPair(ch, 56 * k, hY(ch) + 14, 22, 'chauve', `<path d="M-20 8 L-2 -58 L24 6 Z" fill="${c.fur}" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-10 4 L-1 -38 L13 3 Z" fill="${c.inner || '#e9a0aa'}"/>`); },
    antennes(ch, c, L) { const k = ch.head.rx / 94; return earPair(ch, 30 * k, hY(ch) + 10, 14, 'antennes', `<path d="M0 0 Q2 -30 14 -50" stroke="${c.dark}" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="15" cy="-52" r="8" fill="${c.dark}" stroke="${L}" stroke-width="2"/>`); },
    lyre(ch, c, L) { const k = ch.head.rx / 94; return earPair(ch, 52 * k, hY(ch) + 18, 0, 'lyre', `<path d="M0 0 Q-10 -26 14 -46" stroke="${L}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M0 0 Q-10 -26 14 -46" stroke="${c.horn || '#efe2c4'}" stroke-width="9" stroke-linecap="round" fill="none"/>`) + earPair(ch, 74 * k, hY(ch) + 34, 50, 'lyre-o', `<ellipse cx="0" cy="-12" rx="12" ry="18" fill="${c.fur}" stroke="${L}" stroke-width="2.2"/>`); },
    crete(ch, c, L) { const y = hY(ch) + 6; return `<g class="ear e-crete">${[-36, -18, 0, 18, 36].map((x, i) => `<path d="M${160 + x - 11} ${y + 10 + Math.abs(x) * .25} L${160 + x} ${y - 18 + Math.abs(x) * .3} L${160 + x + 11} ${y + 10 + Math.abs(x) * .25}Z" fill="${c.dark}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`).join('')}</g>`; },
    huppe(ch, c, L) { const y = hY(ch) + 8; return `<g class="ear e-huppe">${[-34, -17, 0, 17, 34].map((a, i) => `<ellipse cx="160" cy="${y - 26}" rx="8" ry="30" fill="${i % 2 ? c.dark : c.fur}" stroke="${L}" stroke-width="2" transform="rotate(${a} 160 ${y + 4})"/>`).join('')}</g>`; },
    toque(ch, c, L) { const y = hY(ch) + 4; return `<g class="ear e-toque"><rect x="128" y="${y - 22}" width="64" height="30" rx="6" fill="#fffaf2" stroke="${L}" stroke-width="2.4"/><circle cx="136" cy="${y - 30}" r="16" fill="#fffaf2" stroke="${L}" stroke-width="2.4"/><circle cx="160" cy="${y - 38}" r="19" fill="#fffaf2" stroke="${L}" stroke-width="2.4"/><circle cx="184" cy="${y - 30}" r="16" fill="#fffaf2" stroke="${L}" stroke-width="2.4"/><rect x="130" y="${y - 24}" width="60" height="12" fill="#fffaf2"/></g>` + EARS.rond(ch, c, L); },
  });
  Object.assign(TAILS, {
    ailes(ch, c, L) { return `<g class="swish t-ailes" style="transform-origin:160px 240px">${[-1, 1].map(s => `<ellipse cx="${160 + s * 74}" cy="214" rx="58" ry="66" fill="${c.dark}" stroke="${L}" stroke-width="2.6" transform="rotate(${s * 18} ${160 + s * 74} 214)"/><ellipse cx="${160 + s * 62}" cy="288" rx="34" ry="40" fill="${c.dark}" stroke="${L}" stroke-width="2.6"/><circle cx="${160 + s * 86}" cy="200" r="16" fill="${c.light}" opacity=".85"/>`).join('')}</g>`; },
    chauve(ch, c, L) { return `<g class="swish t-chauve" style="transform-origin:160px 240px">${[-1, 1].map(s => `<path d="M${160 + s * 40} 220 Q${160 + s * 110} 160 ${160 + s * 150} 210 Q${160 + s * 128} 222 ${160 + s * 134} 250 Q${160 + s * 112} 244 ${160 + s * 108} 272 Q${160 + s * 86} 258 ${160 + s * 44} 286 Z" fill="${c.dark}" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}</g>`; },
    coquille(ch, c, L, g) { const x = 160 + g.tw + 6, y = 236; return `<g class="t-coq"><circle cx="${x}" cy="${y}" r="54" fill="${c.dark}" stroke="${L}" stroke-width="2.8"/><path d="M${x} ${y} m-4 0 a8 8 0 1 1 8 4 a18 18 0 1 1 -22 -14 a30 30 0 1 1 40 26" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/></g>`; },
    castor(ch, c, L, g) { const x0 = 160 + g.tw - 6; return `<g class="swish t-castor" style="transform-origin:${x0}px 300px"><ellipse cx="${x0 + 42}" cy="304" rx="44" ry="17" fill="${c.dark}" stroke="${L}" stroke-width="2.4" transform="rotate(-14 ${x0 + 42} 304)"/><path d="M${x0 + 16} 300 l50 -8 M${x0 + 20} 310 l50 -10" stroke="${L}" stroke-width="1.4" opacity=".5"/></g>`; },
    nageoire(ch, c, L, g) { const x0 = 160 + g.tw - 6; return `<g class="swish t-nag" style="transform-origin:${x0}px 290px"><path d="M${x0 - 6} 290 L${x0 + 54} 250 Q${x0 + 40} 292 ${x0 + 56} 330 Z" fill="${c.dark}" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/></g>`; },
    lezard(ch, c, L, g) { const x0 = 160 + g.tw - 8; return `<g class="swish t-lez" style="transform-origin:${x0}px 300px">${faStroke(`M${x0 - 6} 300 C${x0 + 40} 316 ${x0 + 86} 300 ${x0 + 96} 262 C${x0 + 100} 246 ${x0 + 110} 240 ${x0 + 118} 244`, 18, c.fur, L)}</g>`; },
    queuelyre(ch, c, L, g) { const x0 = 160 + g.tw - 14; return `<g class="swish t-lyre" style="transform-origin:${x0}px 300px">${[-1, 1].map(s => faStroke(`M${x0} 302 C${x0 + 30} ${300 - s * 10} ${x0 + 50} ${270 - s * 30} ${x0 + 40 + s * 6} ${250 - s * 18}`, 12, c.dark, L)).join('')}</g>`; },
    cochon(ch, c, L, g) { const x0 = 160 + g.tw - 6; return `<g class="swish t-cochon" style="transform-origin:${x0}px 296px">${faStroke(`M${x0 - 4} 296 C${x0 + 20} 290 ${x0 + 30} 272 ${x0 + 18} 266 C${x0 + 6} 262 ${x0 + 4} 280 ${x0 + 20} 280`, 8, c.fur, L)}</g>`; },
    raton(ch, c, L, g) { const x0 = 160 + g.tw - 10, d = `M${x0 - 4} 304 C${x0 + 50} 316 ${x0 + 84} 280 ${x0 + 80} 226`; return `<g class="swish t-raton" style="transform-origin:${x0}px 304px">${faStroke(d, 26, c.fur, L)}<path d="${d}" stroke="${c.dark}" stroke-width="26" stroke-dasharray="11 13" fill="none"/></g>`; },
    abeille(ch, c, L) { return `<g class="swish t-abeille" style="transform-origin:160px 220px">${[-1, 1].map(s => `<ellipse cx="${160 + s * 58}" cy="196" rx="34" ry="22" fill="#ffffff" fill-opacity=".75" stroke="${L}" stroke-width="2.2" transform="rotate(${s * -30} ${160 + s * 58} 196)"/>`).join('')}</g>`; },
  });
  Object.assign(SNOUTS, {
    cochon(m, c, L) { return `<ellipse cx="160" cy="${m - 10}" rx="22" ry="15" fill="#f6b8c0" stroke="${L}" stroke-width="2"/><ellipse cx="153" cy="${m - 10}" rx="3.6" ry="5" fill="#8a4a52"/><ellipse cx="167" cy="${m - 10}" rx="3.6" ry="5" fill="#8a4a52"/>`; },
    grenouille(m, c, L) { return `<path d="M136 ${m - 4} Q160 ${m + 12} 184 ${m - 4}" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>`; },
    lezard(m, c, L) { return `<circle cx="152" cy="${m - 16}" r="2.4" fill="${L}"/><circle cx="168" cy="${m - 16}" r="2.4" fill="${L}"/><path d="M140 ${m - 2} Q160 ${m + 8} 180 ${m - 2}" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; },
  });
}
// id, nom, article, rubrique, lieu (cat POI) ou paysage, indice, rare, corps ('m' mammifère, 'b' oiseau), oreilles, queue, museau, couleurs [fond, accent, ventre], motif, extras
const HAB_ARA = [
  // ---- ville
  ['moka', 'Moka', 'un loir des cafés', 'ville', 'cafe', 'les cafés', 0, 'm', 'rond', 'ecureuil', 'chat', ['#a8835f', '#5a3a26', '#efe0cc'], 'masque', { tw: 38 }],
  ['pralin', 'Pralin', 'un cochon d’Inde praline', 'ville', 'chocolaterie', 'les chocolateries', 0, 'm', 'rond', null, 'quokka', ['#f2a7bd', '#c4577e', '#fff0f4'], 'taches', { torso: 'round', tw: 50 }],
  ['panier', 'Panier', 'un lapin des marchés', 'ville', 'marche', 'les marchés', 0, 'm', 'tombe', 'court', 'chat', ['#e8d4b4', '#a77a52', '#fffaf0'], 'uni', {}],
  ['tomme', 'Tomme', 'un hamster fromager', 'ville', 'fromagerie', 'les fromageries', 0, 'm', 'rond', null, 'quokka', ['#f2d37a', '#c99a3a', '#fff6d6'], 'taches', { torso: 'round', tw: 54 }],
  ['petale', 'Pétale', 'un papillon des fleurs', 'ville', 'fleuriste', 'chez les fleuristes', 0, 'm', 'antennes', 'ailes', 'chat', ['#fbe6f0', '#e88ab8', '#ffffff'], 'uni', { tw: 34 }],
  ['grimoire', 'Grimoire', 'une petite chouette savante', 'ville', 'bibliotheque', 'les bibliothèques', 0, 'b', null, 'oiseau', 'hibou', ['#b89a74', '#6a4e34', '#f2e4cc'], 'taches', {}, ['librairie']],
  ['ticket', 'Ticket', 'un furet des gares', 'ville', 'gare', 'les gares', 0, 'm', 'rond', 'loutre', 'chat', ['#efe6d6', '#6a5040', '#fffaf2'], 'masque', { tw: 34, head: { rx: 88, ry: 72 } }],
  ['pelouse', 'Pelouse', 'un merle des parcs', 'ville', 'parc', 'les parcs', 0, 'b', null, 'oiseau', 'bec', ['#3a3438', '#1e1a1e', '#4a4448'], 'uni', {}, [], { beak: '#f29a2a' }],
  ['pinceau', 'Pinceau', 'un caméléon artiste', 'ville', 'musee', 'les musées', 0, 'm', 'crete', 'lezard', 'lezard', ['#7fcf8f', '#3a8a5a', '#d8f2c8'], 'degrade', {}],
  ['carillon', 'Carillon', 'une petite chauve-souris des clochers', 'ville', 'patrimoine', 'les églises et chapelles', 0, 'm', 'chauve', 'chauve', 'chat', ['#8a7a90', '#4a3e52', '#d8cce0'], 'uni', { tw: 34 }],
  ['menthe', 'Menthe', 'un lézard vert menthe', 'ville', 'pharmacie', 'les pharmacies', 0, 'm', null, 'lezard', 'lezard', ['#9fe0b4', '#3a9a6a', '#e6fbe8'], 'taches', { tw: 36 }],
  ['quenelle', 'Quenelle', 'un porcelet cuisinier', 'ville', 'restaurant', 'les restaurants', 0, 'm', 'toque', 'cochon', 'cochon', ['#f6c4c8', '#d9848e', '#fff0f0'], 'uni', { torso: 'round', tw: 48 }],
  ['craie', 'Craie', 'une pie bavarde', 'ville', 'ecole', 'les écoles', 0, 'b', null, 'oiseau', 'bec', ['#f4f4f6', '#1e2230', '#ffffff'], 'masque', {}, [], { beak: '#2a2a30' }],
  ['radis', 'Radis', 'une taupe jardinière', 'ville', 'jardin', 'les jardins et potagers', 0, 'm', null, 'court', 'herisson', ['#4a4250', '#2a2430', '#6a6070'], 'uni', { torso: 'round', tw: 50 }, ['ferme']],
  ['brasse', 'Brasse', 'une grenouille nageuse', 'ville', 'piscine', 'les piscines', 0, 'm', null, null, 'grenouille', ['#8ad06a', '#4a9a3a', '#f2f8c8'], 'taches', { torso: 'round', tw: 52, head: { rx: 104, ry: 72 } }, ['sport']],
  ['bobine', 'Bobine', 'un raton laveur cinéphile', 'ville', 'cinema', 'les cinémas', 0, 'm', 'renard', 'raton', 'tanuki', ['#a8a4a8', '#3a3638', '#ece8ec'], 'masque', {}],
  ['timbre', 'Timbre', 'un escargot facteur', 'ville', 'poste', 'les postes et mairies', 0, 'm', 'antennes', 'coquille', 'chat', ['#e6d2b0', '#c9844a', '#f8ecd8'], 'uni', { tw: 36 }, ['mairie']],
  ['biquette', 'Biquette', 'un chevreau', 'ville', 'ferme', 'les fermes', 0, 'm', 'chamois', 'court', 'chevre', ['#fbf8f2', '#b8a890', '#ffffff'], 'uni', {}, [], { horn: '#d8c8a8' }],
  ['bouchon', 'Bouchon', 'un blaireau connaisseur', 'ville', 'caviste', 'chez les cavistes', 0, 'm', 'rond', 'court', 'herisson', ['#bcb8b4', '#2a2628', '#f4f2f0'], 'masque', { tw: 46 }, ['epicerie']],
  // ---- ville, rares
  ['soierie', 'Soierie', 'un papillon de soie', 'ville', null, 'très rare · Lyon, à la Croix-Rousse', 1, 'm', 'antennes', 'ailes', 'chat', ['#fbf8ff', '#d8cfe8', '#ffffff'], 'uni', { tw: 34 }, [], {}, [4.8318, 45.774, 3]],
  ['lumignon', 'Lumignon', 'une luciole des lumières', 'ville', null, 'très rare · Lyon, à Fourvière', 1, 'm', 'antennes', 'abeille', 'chat', ['#ffe58a', '#e0a020', '#fff8d0'], 'degrade', { torso: 'round' }, [], {}, [4.8227, 45.7623, 3]],
  ['nacelle', 'Nacelle', 'un écureuil volant', 'ville', null, 'très rare · Grenoble', 1, 'm', 'rond', 'ecureuil', 'chat', ['#c9b8a0', '#6a5a48', '#fbf4e8'], 'masque', {}, [], {}, [5.7245, 45.1885, 6]],
  ['ombrette', 'Ombrette', 'un petit poisson des canaux', 'ville', null, 'très rare · Annecy, la vieille ville', 1, 'm', null, 'nageoire', 'grenouille', ['#8ac8e8', '#3a7ab0', '#e8f6ff'], 'rayures', { torso: 'round', tw: 50 }, [], {}, [6.1266, 45.8992, 4]],
  ['pastille', 'Pastille', 'une tortue des sources chaudes', 'ville', null, 'très rare · Vichy', 1, 'm', null, 'coquille', 'lezard', ['#a8c88a', '#5a7a3a', '#eef6d8'], 'taches', { torso: 'round', tw: 48 }, [], {}, [3.4265, 46.1278, 6]],
  // ---- forêt
  ['mousseron', 'Mousseron', 'un faon des sous-bois', 'foret', 'foret', 'les forêts', 0, 'm', 'chamois', 'court', 'chevre', ['#c98a52', '#7a4a2a', '#fbe8d0'], 'taches', {}],
  ['ecorce', 'Écorce', 'un pic épeiche', 'foret', 'foret', 'les forêts', 0, 'b', 'huppe', 'oiseau', 'bec', ['#2e2a2e', '#d8343a', '#f4f0ea'], 'taches', {}, [], { beak: '#3a3438' }],
  ['fougere', 'Fougère', 'une salamandre des sous-bois', 'foret', 'foret', 'les forêts humides', 0, 'm', null, 'lezard', 'lezard', ['#2e2a30', '#f2c62a', '#3e3a40'], 'taches', { tw: 36 }],
  ['elixir', 'Élixir', 'un chat-luciole', 'foret', 'foret', 'très rare · massif de la Chartreuse', 1, 'm', 'chat', 'chat', 'chat', ['#9ff0a8', '#3abf6a', '#e8ffe8'], 'etoiles', {}, [], {}, [5.81, 45.36, 18]],
  // ---- prairies et champs
  ['clochette', 'Clochette', 'un bourdon dodu', 'prairie', 'campagne', 'les prairies', 0, 'm', 'antennes', 'abeille', 'chat', ['#f6cf4a', '#2e2a2e', '#fff2b0'], 'rayures', { torso: 'round', tw: 52 }],
  ['trefle', 'Trèfle', 'un lièvre des champs', 'prairie', 'campagne', 'les champs', 0, 'm', 'lapin', 'court', 'chat', ['#c49a6a', '#6a4a30', '#f6e8d4'], 'uni', {}],
  ['salers', 'Salers', 'un veau roux', 'prairie', 'campagne', 'les prairies d’Auvergne', 0, 'm', 'lyre', 'court', 'taureau', ['#b8502a', '#6a2a14', '#f4dccc'], 'uni', {}, [], { horn: '#f2e6c8' }, null, 'auvergne'],
  ['lavandin', 'Lavandin', 'une huppe fasciée', 'prairie', 'campagne', 'les champs de la Drôme', 0, 'b', 'huppe', 'oiseau', 'cigogne', ['#e0a060', '#2a2228', '#f8e6cc'], 'rayures', {}, [], { beak: '#2a2228' }, null, 'drome_ardeche'],
  // ---- lacs et étangs
  ['brume', 'Brume', 'un bébé cygne', 'lac', 'lac', 'les lacs', 0, 'b', null, 'oiseau', 'bec', ['#c8c4cc', '#8a8690', '#f2f0f4'], 'uni', { torso: 'round' }, [], { beak: '#5a5660' }],
  ['ricochet', 'Ricochet', 'un grèbe huppé', 'lac', 'lac', 'les lacs', 0, 'b', 'huppe', 'oiseau', 'bec', ['#8a6a54', '#c9642a', '#fbf4ec'], 'masque', {}, [], { beak: '#d86a6a' }],
  ['echasse', 'Échasse', 'un petit héron', 'lac', 'etang', 'les étangs et marais', 0, 'b', 'huppe', 'oiseau', 'cigogne', ['#b8c0cc', '#4a5260', '#f4f6fa'], 'uni', {}, [], { beak: '#e0b03a' }],
  ['nenuphar', 'Nénuphar', 'un triton alpestre', 'lac', 'etang', 'les étangs et mares', 0, 'm', 'crete', 'lezard', 'lezard', ['#5a6a8a', '#f08a2a', '#ffb05a'], 'taches', { tw: 36 }],
  // ---- rivières
  ['galet', 'Galet', 'un cincle plongeur', 'riviere', 'riviere', 'les rivières', 0, 'b', null, 'oiseau', 'bec', ['#5a3e34', '#2e201c', '#ffffff'], 'uni', { torso: 'round' }, [], { beak: '#2e201c' }],
  ['buchette', 'Bûchette', 'un castor bâtisseur', 'riviere', 'riviere', 'les rivières', 0, 'm', 'rond', 'castor', 'marmotte', ['#9a6a44', '#4a3020', '#e8d0b8'], 'uni', { torso: 'round', tw: 50 }],
  // ---- montagne et neige
  ['gentiane', 'Gentiane', 'un chocard des sommets', 'montagne', 'montagne', 'les montagnes', 0, 'b', null, 'oiseau', 'bec', ['#2a2830', '#14121a', '#3a3840'], 'uni', {}, [], { beak: '#f2d23a', feet: '#e0483a' }],
  ['neve', 'Névé', 'un lièvre variable', 'montagne', 'montagne', 'la haute montagne', 0, 'm', 'lapin', 'court', 'chat', ['#f4f6fa', '#9aa4b4', '#ffffff'], 'uni', {}],
  ['flocon', 'Flocon', 'une hermine des neiges', 'montagne', 'neige', 'la neige et les glaciers', 0, 'm', 'rond', 'loutre', 'chat', ['#fbfcff', '#2a2a30', '#ffffff'], 'uni', { tw: 34, head: { rx: 88, ry: 72 } }],
  ['lyre', 'Lyre', 'un tétras-lyre', 'montagne', 'montagne', 'très rare · massif du Vercors', 1, 'b', null, 'queuelyre', 'bec', ['#2a2c3a', '#141620', '#3a3c4a'], 'uni', {}, [], { beak: '#2a2c3a' }, [5.45, 45.0, 22]],
  ['seracs', 'Séracs', 'un lagopède royal', 'montagne', 'neige', 'très rare · massif du Mont-Blanc (Chamonix)', 1, 'b', 'huppe', 'oiseau', 'bec', ['#ffffff', '#e8c45a', '#ffffff'], 'etoiles', { torso: 'round' }, [], { beak: '#3a3440' }, [6.9, 45.91, 16]],
  // ---- vignes et vergers
  ['muscat', 'Muscat', 'un marcassin des vignes', 'vigne', 'vigne', 'les vignes', 0, 'm', 'rond', 'cochon', 'cochon', ['#a8784e', '#5a3a22', '#e8d2b4'], 'rayures', { torso: 'round', tw: 48 }],
  ['cerneau', 'Cerneau', 'un geai des noyers', 'vigne', 'verger', 'les vergers', 0, 'b', 'huppe', 'oiseau', 'bec', ['#d8b49a', '#3a6ad0', '#f6ecdf'], 'uni', {}, [], { beak: '#3a3034' }],
  // ---- volcans et gorges
  ['basalte', 'Basalte', 'un lézard des pierres volcaniques', 'volcan', 'rocher', 'les volcans d’Auvergne', 0, 'm', 'crete', 'lezard', 'lezard', ['#3e3a3e', '#c9502a', '#5a5458'], 'taches', { tw: 36 }, [], {}, null, 'auvergne'],
  ['corniche', 'Corniche', 'un martinet des falaises', 'volcan', 'rocher', 'les gorges et falaises', 0, 'b', null, 'oiseau', 'bec', ['#6a5a50', '#3a302a', '#fbf4ea'], 'uni', {}, [], { beak: '#2a2420' }],
  ['pouzzolane', 'Pouzzolane', 'un dragonnet de lave', 'volcan', 'rocher', 'très rare · Chaîne des Puys', 1, 'm', 'crete', 'lezard', 'lezard', ['#c84a2a', '#5a1e14', '#f6b06a'], 'degrade', { torso: 'round' }, [], {}, [2.9645, 45.7724, 14]],
  ['protee', 'Protée', 'une salamandre des grottes', 'volcan', 'rocher', 'très rare · gorges de l’Ardèche', 1, 'm', 'crete', 'lezard', 'lezard', ['#f8d4d8', '#e898a4', '#fff2f4'], 'uni', { tw: 34 }, [], {}, [4.4167, 44.3833, 15]],
];
// rubriques du carnet (ordre d'affichage)
const HAB_SEC = [['ville', '🏘️', 'En ville'], ['foret', '🌲', 'Forêts'], ['prairie', '🌼', 'Prairies et champs'], ['lac', '💧', 'Lacs et étangs'], ['riviere', '🏞️', 'Rivières'], ['montagne', '⛰️', 'Montagne et neige'], ['vigne', '🍇', 'Vignes et vergers'], ['volcan', '🌋', 'Volcans et gorges']];
(() => {
  // Miette rejoint la liste de Rhône-Alpes
  const m = HAB_SP.find(h => h.id === 'miette'); if (m) { m.sec = 'ville'; m.reg = 'ara'; }
  for (const [id, nm, art, sec, cat, lieu, rare, body, ears, tail, snout, col, pat, shp, also, x, at, zone] of HAB_ARA) {
    const h = { id, nm, art, sec, cat, cats: [cat, ...(also || [])].filter(Boolean), lieu, rare, reg: 'ara', at: at || null, zone: zone || null, ter: [sec === 'ville' ? 'ville' : sec], tier: rare ? 2 : 0,
      names: [nm], perso: 'Curieux', bio: `${art.charAt(0).toUpperCase() + art.slice(1)} de Rhône-Alpes.`, love: '', hate: '', clue: ['', `Vit dans ${lieu}.`], lines: {}, tint: col[2], col: col[0], egg: { a: col[2], b: col[0], m: 'dots' } };
    HAB_SP.push(h);
    if (SPECIES[id]) continue;
    const shape = (body === 'b' ? faBird : faMam)(Object.assign({ iris: '#2e2420' }, shp || {}));
    const S0 = SPECIES[id] = { name: nm, habitat: h.clue[1], shape, parts: { ears, tail, snout, mask: null, arms: body === 'b' ? 'flipper' : 'arm', hands: body === 'b' ? 'flipper' : 'paw' }, graft: [], graftNames: {}, palettes: [PAL('naturel', 'Naturel', 0, col[0], col[1], col[2], Object.assign({ pat: pat }, x && Object.keys(x).length ? { x } : {}))], patterns: ALL_PATS, egg: h.egg };
    S0.id = id; S0.hab = cat; S0.traits = {};
    const p = S0.palettes[0];
    S0.defGenes = { pal: p.id, base: p.base, accent: p.accent, belly: p.belly, pattern: pat || 'uni', patCol: mixHex(p.base, p.accent, 0.55), eye: 'def', special: 'none' };
  }
})();

// ================= v232 · PLUS DE DÉTAILS : accessoires et signes distinctifs =================
// Le joueur : « améliore-les : de base on avait des familiers plus détaillés, là certains sont trop similaires ».
// Chaque familier reçoit un signe à lui (sur la tête « h », ou devant lui « f », ou derrière « b »). Ils suivent la tête (balancement).
{
  const st = (d, w, col, L) => `<path d="${d}" stroke="${L}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const leaf = (x, y, r, col, L, rot = 0) => `<path d="M${x} ${y} q${r * .6} ${-r} 0 ${-r * 1.9} q${-r * .6} ${r * .9} 0 ${r * 1.9}Z" fill="${col}" stroke="${L}" stroke-width="2" transform="rotate(${rot} ${x} ${y})"/>`;
  const flower = (x, y, r, col, mid, L) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .55}" ry="${r * .8}" fill="${col}" stroke="${L}" stroke-width="1.6" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .45}" fill="${mid}" stroke="${L}" stroke-width="1.6"/>`;
  const T = 76; // haut de la tête (environ)
  const ACC = {
    miette: { f: L => `<g transform="rotate(-28 196 262)"><rect x="150" y="252" width="92" height="20" rx="10" fill="#e0a45a" stroke="${L}" stroke-width="2.4"/><path d="M168 256 l8 12 M188 256 l8 12 M208 256 l8 12" stroke="#b9783a" stroke-width="3" stroke-linecap="round"/></g>` },
    moka: { f: L => `<path d="M136 236 h48 l-6 40 h-36z" fill="#fffaf2" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M184 246 q16 0 12 14 q-4 8 -14 6" fill="none" stroke="${L}" stroke-width="2.4"/><ellipse cx="160" cy="238" rx="22" ry="5" fill="#6a3e24"/><path d="M150 226 q-6 -10 2 -18 M166 226 q-6 -10 2 -18" stroke="#c9b8a8" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    pralin: { h: L => `<path d="M160 ${T + 6} l-30 -14 v26z M160 ${T + 6} l30 -14 v26z" fill="#e05a8a" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="160" cy="${T + 6}" r="7" fill="#c43a6e" stroke="${L}" stroke-width="2"/>` },
    panier: { f: L => `<path d="M124 246 h72 l-8 34 h-56z" fill="#c98a4a" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M130 246 q30 -40 60 0" fill="none" stroke="${L}" stroke-width="3"/><path d="M126 258 h68 M128 268 h64" stroke="#8a5a2a" stroke-width="2"/><circle cx="142" cy="242" r="9" fill="#e5483a" stroke="${L}" stroke-width="2"/><path d="M162 244 l10 -20 l8 22z" fill="#f29a2a" stroke="${L}" stroke-width="2"/>${leaf(172, 226, 10, '#6ab04a', L, 20)}` },
    tomme: { h: L => `<path d="M128 ${T + 8} L192 ${T + 8} L180 ${T - 18} Z" fill="#f6d36a" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="160" cy="${T}" r="4" fill="#d9a83a"/><circle cx="174" cy="${T - 4}" r="3" fill="#d9a83a"/>` },
    petale: { h: L => flower(132, T + 4, 12, '#f6a6c8', '#ffe07a', L) + flower(160, T - 6, 13, '#ffffff', '#ffe07a', L) + flower(188, T + 4, 12, '#c9a6f6', '#ffe07a', L) },
    grimoire: { h: L => `<circle cx="122" cy="150" r="19" fill="#ffffff" fill-opacity=".25" stroke="${L}" stroke-width="3.2"/><circle cx="198" cy="150" r="19" fill="#ffffff" fill-opacity=".25" stroke="${L}" stroke-width="3.2"/><path d="M141 148 q19 -8 38 0" stroke="${L}" stroke-width="3" fill="none"/>`, f: L => `<rect x="132" y="244" width="56" height="40" rx="4" fill="#5a7ab8" stroke="${L}" stroke-width="2.4"/><path d="M160 244 v40" stroke="${L}" stroke-width="2"/><path d="M140 254 h14 M166 254 h14 M140 262 h14 M166 262 h14" stroke="#f6eedc" stroke-width="2"/>` },
    ticket: { h: L => `<path d="M112 ${T + 18} q48 -40 96 0 z" fill="#2e4a7a" stroke="${L}" stroke-width="2.4"/><path d="M104 ${T + 18} h112 q-8 10 -56 10 q-48 0 -56 -10z" fill="#24385e" stroke="${L}" stroke-width="2.2"/><rect x="150" y="${T - 2}" width="20" height="10" rx="2" fill="#f2c23a" stroke="${L}" stroke-width="1.6"/>` },
    pelouse: { h: L => `<path d="M206 ${T + 4} v-24 l14 -4 v22" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><circle cx="202" cy="${T + 6}" r="6" fill="${L}"/><circle cx="216" cy="${T + 2}" r="6" fill="${L}"/>` },
    pinceau: { h: L => `<ellipse cx="160" cy="${T + 2}" rx="54" ry="16" fill="#c9343a" stroke="${L}" stroke-width="2.4"/><path d="M160 ${T - 14} v-10" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`, f: L => `<g transform="rotate(-35 200 262)"><rect x="196" y="214" width="8" height="64" rx="4" fill="#c98a4a" stroke="${L}" stroke-width="2"/><path d="M194 214 q6 -26 12 0z" fill="#3a8ad0" stroke="${L}" stroke-width="2"/></g><circle cx="130" cy="262" r="16" fill="#f6e8c8" stroke="${L}" stroke-width="2"/><circle cx="124" cy="256" r="4" fill="#e5483a"/><circle cx="136" cy="258" r="4" fill="#3a8ad0"/><circle cx="130" cy="268" r="4" fill="#f2c23a"/>` },
    carillon: { h: L => `<path d="M146 ${T + 4} q14 -36 28 0 z" fill="#f2c23a" stroke="${L}" stroke-width="2.4"/><circle cx="160" cy="${T + 8}" r="5" fill="#c99a2a" stroke="${L}" stroke-width="1.6"/>` },
    menthe: { h: L => leaf(148, T + 8, 16, '#5ac87a', L, -20) + leaf(172, T + 8, 16, '#7ad89a', L, 22) + `<rect x="196" y="${T - 14}" width="22" height="8" rx="2" fill="#3ab06a"/><rect x="203" y="${T - 21}" width="8" height="22" rx="2" fill="#3ab06a"/>` },
    craie: { h: L => `<path d="M118 ${T + 4} l42 -18 l42 18 l-42 14z" fill="#2a2a34" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><path d="M202 ${T + 4} v20" stroke="#f2c23a" stroke-width="3"/><circle cx="202" cy="${T + 26}" r="4" fill="#f2c23a"/>`, f: L => `<rect x="128" y="246" width="64" height="40" rx="8" fill="#e5583a" stroke="${L}" stroke-width="2.4"/><rect x="150" y="256" width="20" height="10" rx="3" fill="#f2c23a" stroke="${L}" stroke-width="1.6"/>` },
    radis: { h: L => `<ellipse cx="160" cy="${T - 2}" rx="18" ry="16" fill="#e5486a" stroke="${L}" stroke-width="2.4"/>` + leaf(152, T - 16, 14, '#5ab04a', L, -25) + leaf(168, T - 16, 14, '#6ac05a', L, 25) },
    brasse: { h: L => `<path d="M100 ${T + 34} q60 -76 120 0 z" fill="#f05a7a" stroke="${L}" stroke-width="2.4"/><circle cx="130" cy="${T + 10}" r="6" fill="#fff" opacity=".7"/><circle cx="150" cy="${T - 4}" r="5" fill="#fff" opacity=".7"/><circle cx="178" cy="${T}" r="6" fill="#fff" opacity=".7"/>` },
    bobine: { f: L => `<path d="M132 238 h56 l-8 50 h-40z" fill="#fffaf0" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M140 238 l4 50 M160 238 v50 M180 238 l-4 50" stroke="#e5483a" stroke-width="6"/>${[136, 150, 164, 178, 144, 170].map((x, i) => `<circle cx="${x}" cy="${232 - (i > 3 ? 10 : 0)}" r="9" fill="#fff6d0" stroke="${L}" stroke-width="1.8"/>`).join('')}` },
    timbre: { h: L => `<path d="M118 ${T + 14} q42 -34 84 0 z" fill="#2e5aa8" stroke="${L}" stroke-width="2.4"/><rect x="108" y="${T + 12}" width="104" height="9" rx="4" fill="#24467e" stroke="${L}" stroke-width="2"/><circle cx="160" cy="${T}" r="5" fill="#f2c23a"/>`, f: L => `<rect x="124" y="246" width="54" height="36" rx="6" fill="#f2c23a" stroke="${L}" stroke-width="2.4"/><path d="M124 252 l27 16 l27 -16" fill="none" stroke="${L}" stroke-width="2"/>` },
    biquette: { f: L => `<path d="M138 232 q22 14 44 0" fill="none" stroke="#e5483a" stroke-width="6" stroke-linecap="round"/><path d="M152 238 h16 l4 16 h-24z" fill="#f2c23a" stroke="${L}" stroke-width="2"/>` },
    bouchon: { h: L => `<ellipse cx="160" cy="${T + 4}" rx="50" ry="13" fill="#6a2a3a" stroke="${L}" stroke-width="2.4"/><circle cx="160" cy="${T - 10}" r="5" fill="#6a2a3a" stroke="${L}" stroke-width="2"/>`, f: L => [[150, 246], [166, 246], [158, 258], [142, 258], [174, 258], [150, 270], [166, 270], [158, 282]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#8a3a8a" stroke="${L}" stroke-width="1.8"/>`).join('') + leaf(160, 240, 12, '#6ab04a', L, 0) },
    soierie: { b: L => `<path d="M60 180 q100 -60 200 0" stroke="#e8d8f8" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`, h: L => `<path d="M160 ${T + 4} q-34 -22 -46 2 q24 10 46 -2 q34 -22 46 2 q-24 10 -46 -2z" fill="#f6eaff" stroke="${L}" stroke-width="2"/>` },
    lumignon: { b: () => `<circle cx="160" cy="250" r="96" fill="#ffe58a" opacity=".35"/><circle cx="160" cy="250" r="64" fill="#fff3b0" opacity=".45"/>`, h: L => `<rect x="146" y="${T - 22}" width="28" height="30" rx="6" fill="#fff6d8" stroke="${L}" stroke-width="2.2"/><path d="M160 ${T - 2} q-6 -10 0 -16 q6 6 0 16z" fill="#f29a2a"/>` },
    nacelle: { h: L => `<rect x="116" y="${T + 14}" width="88" height="14" rx="7" fill="#6a4a30" stroke="${L}" stroke-width="2.2"/><circle cx="138" cy="${T + 20}" r="12" fill="#9ad8f8" stroke="${L}" stroke-width="2.6"/><circle cx="182" cy="${T + 20}" r="12" fill="#9ad8f8" stroke="${L}" stroke-width="2.6"/>` },
    ombrette: { b: L => [[78, 140, 10], [250, 120, 13], [262, 200, 8], [64, 220, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff4ff" stroke="#7ab8d8" stroke-width="2"/>`).join(''), h: L => `<path d="M160 ${T + 6} l-14 -24 l14 8 l14 -8z" fill="#3a7ab0" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/>` },
    pastille: { h: L => `<path d="M118 ${T + 14} q42 -30 84 0 q-42 14 -84 0z" fill="#fbf4ec" stroke="${L}" stroke-width="2.2"/><path d="M146 ${T - 6} q-6 -12 2 -20 M166 ${T - 8} q-6 -12 2 -20 M186 ${T - 4} q-6 -12 2 -20" stroke="#d8e8f0" stroke-width="3.4" fill="none" stroke-linecap="round"/>` },
    mousseron: { h: L => `<rect x="152" y="${T - 14}" width="16" height="20" rx="5" fill="#fbf4e4" stroke="${L}" stroke-width="2.2"/><path d="M128 ${T - 12} q32 -40 64 0 z" fill="#d8443a" stroke="${L}" stroke-width="2.4"/><circle cx="148" cy="${T - 22}" r="5" fill="#fff"/><circle cx="170" cy="${T - 26}" r="4" fill="#fff"/><circle cx="182" cy="${T - 16}" r="3" fill="#fff"/>` },
    ecorce: { h: L => `<path d="M118 ${T + 22} q42 -40 84 0 q-42 -16 -84 0z" fill="#d8343a" stroke="${L}" stroke-width="2"/><ellipse cx="118" cy="168" rx="16" ry="10" fill="#ffffff" opacity=".9"/><ellipse cx="202" cy="168" rx="16" ry="10" fill="#ffffff" opacity=".9"/>` },
    fougere: { h: L => `<path d="M160 ${T + 6} q-4 -34 26 -52" stroke="#3a8a4a" stroke-width="4" fill="none" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map(i => leaf(158 + i * 6, T - 2 - i * 10, 8, '#5ab05a', L, -70) + leaf(162 + i * 6, T - 2 - i * 10, 8, '#6ac06a', L, 50)).join('')}` },
    elixir: { b: () => `<circle cx="160" cy="220" r="104" fill="#9ff0a8" opacity=".25"/>` + [[70, 130], [250, 150], [92, 290], [240, 280], [160, 70]].map(([x, y]) => `<path d="M${x} ${y - 9} l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#d8ffb0"/>`).join('') },
    clochette: { h: L => flower(160, T - 4, 12, '#ffffff', '#f6c23a', L) },
    trefle: { h: L => `<path d="M160 ${T + 4} v-16" stroke="#3a8a3a" stroke-width="3"/>` + [[-9, -22], [9, -22], [0, -36]].map(([dx, dy]) => `<circle cx="${160 + dx}" cy="${T + dy}" r="10" fill="#5ab05a" stroke="${L}" stroke-width="2"/>`).join('') },
    salers: { f: L => `<path d="M134 230 q26 14 52 0" fill="none" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/><path d="M150 238 q10 -6 20 0 l4 22 h-28z" fill="#d8a83a" stroke="${L}" stroke-width="2.2"/><circle cx="160" cy="262" r="4" fill="${L}"/>` },
    lavandin: { h: L => [-14, 0, 14].map((dx, i) => `<path d="M${160 + dx} ${T + 6} q${dx * .3} -24 ${dx * .6} -40" stroke="#5a8a4a" stroke-width="3" fill="none"/>` + [0, 1, 2, 3].map(j => `<ellipse cx="${160 + dx * (1 + j * .12)}" cy="${T - 10 - j * 8}" rx="5" ry="4" fill="#9a7ae0" stroke="${L}" stroke-width="1.2"/>`).join('')).join('') },
    brume: { h: L => `<path d="M154 ${T + 6} q-6 -20 6 -24 q12 4 6 24" fill="#e8e6ec" stroke="${L}" stroke-width="2"/>`, b: L => `<ellipse cx="160" cy="318" rx="110" ry="10" fill="#9ad8f0" opacity=".5"/>` },
    nenuphar: { h: L => `<path d="M112 ${T + 14} a50 18 0 1 1 96 0 l-42 -6z" fill="#5ab05a" stroke="${L}" stroke-width="2.4"/>` + flower(168, T - 4, 9, '#fbe0ea', '#f6c23a', L) },
    galet: { f: L => `<ellipse cx="160" cy="238" rx="34" ry="26" fill="#ffffff" stroke="${L}" stroke-width="2"/>` },
    buchette: { f: L => `<rect x="112" y="262" width="96" height="24" rx="12" fill="#a86a3a" stroke="${L}" stroke-width="2.4"/><ellipse cx="206" cy="274" rx="8" ry="12" fill="#e8c08a" stroke="${L}" stroke-width="2"/><path d="M206 268 a4 6 0 1 0 0.1 0" stroke="#a86a3a" stroke-width="1.6" fill="none"/>${leaf(130, 262, 10, '#6ab04a', L, -30)}` },
    gentiane: { h: L => [[-14, 0], [14, 0], [0, -10]].map(([dx, dy]) => `<path d="M${160 + dx - 9} ${T + dy} q9 -26 18 0 l-4 6 h-10z" fill="#3a5ad8" stroke="${L}" stroke-width="2"/>`).join('') },
    neve: { h: L => `<g stroke="#9ad8f8" stroke-width="3.4" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M160 ${T - 30} m0 -14 v28" transform="rotate(${a} 160 ${T - 30})"/>`).join('')}</g>` },
    flocon: { f: L => `<path d="M124 228 q36 22 72 0 v12 q-36 22 -72 0z" fill="#e5483a" stroke="${L}" stroke-width="2.2"/><path d="M178 238 l8 40 h14 l-8 -40z" fill="#e5483a" stroke="${L}" stroke-width="2.2"/>` },
    lyre: { h: L => `<path d="M104 136 q16 -16 32 0" stroke="#e5383a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M184 136 q16 -16 32 0" stroke="#e5383a" stroke-width="7" fill="none" stroke-linecap="round"/>`, f: L => `<path d="M128 250 q32 30 64 0" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round"/>` },
    seracs: { h: L => `<path d="M124 ${T + 10} l8 -30 l12 18 l16 -28 l16 28 l12 -18 l8 30z" fill="#dff4ff" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="160" cy="${T - 4}" r="5" fill="#f2c23a"/>`, b: () => `<circle cx="160" cy="220" r="104" fill="#fff3c4" opacity=".35"/>` },
    muscat: { h: L => leaf(146, T + 6, 18, '#6ab04a', L, -30) + leaf(174, T + 6, 18, '#5aa03a', L, 30) + `<path d="M160 ${T + 2} q10 -10 4 -20" stroke="#5a8a3a" stroke-width="2.4" fill="none"/>` },
    cerneau: { f: L => `<ellipse cx="160" cy="258" rx="22" ry="18" fill="#b98a5a" stroke="${L}" stroke-width="2.4"/><path d="M160 242 v32 M146 250 q14 6 28 0 M146 266 q14 -6 28 0" stroke="#7a5030" stroke-width="2" fill="none"/>` },
    basalte: { h: L => `<path d="M206 ${T + 4} q-8 -16 4 -26 q-2 12 10 10 q6 10 -2 18" fill="#9a9098" opacity=".8"/>`, b: () => [[86, 300], [236, 300], [210, 312]].map(([x, y]) => `<path d="M${x - 14} ${y} l6 -16 h16 l6 16z" fill="#4a4448"/>`).join('') },
    corniche: { b: L => `<path d="M30 190 q60 -40 110 0 M180 190 q60 -40 110 0" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>` },
    pouzzolane: { b: () => `<circle cx="160" cy="230" r="104" fill="#ff8a4a" opacity=".22"/>` + [[78, 160], [244, 140], [96, 270], [232, 272]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffb04a"/>`).join(''), h: L => `<path d="M134 ${T + 8} l10 -22 l10 16 l6 -24 l8 24 l10 -16 l8 22z" fill="#f2c23a" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>` },
    protee: { h: L => [-1, 1].map(s => [0, 1, 2].map(i => `<path d="M${160 + s * 70} ${140 + i * 14} q${s * 26} -8 ${s * 34} ${-6 + i * 6}" stroke="#f08aa0" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')).join('') },
    quenelle: { f: L => `<ellipse cx="160" cy="262" rx="34" ry="10" fill="#fffaf2" stroke="${L}" stroke-width="2.2"/><ellipse cx="160" cy="254" rx="18" ry="10" fill="#f2d8a8" stroke="${L}" stroke-width="2"/>` },
    echasse: { h: L => `<path d="M186 ${T + 18} q30 -10 46 6" stroke="#2a2e3a" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    ricochet: { b: L => `<ellipse cx="160" cy="318" rx="110" ry="10" fill="#9ad8f0" opacity=".5"/>` },
    cerise: null,
  };
  const spOfKey = key => { try { if (key && typeof key === 'object') return key.sp; if (typeof S !== 'undefined' && S.comps && S.comps[key]) return S.comps[key].sp; if (typeof CHARS !== 'undefined' && CHARS[key]) return CHARS[key].sp; } catch (e) {} return null; };
  drawChar = (orig => function (key) {
    let s = orig.apply(this, arguments);
    try {
      const A = ACC[spOfKey(key)]; if (!A) return s;
      const L = '#5a4636';
      if (A.h) s = s.replace('<g class="perch"></g>', `<g class="perch"></g>${A.h(L)}`);
      if (A.f) s = s.replace('<g class="bob">', `${A.f(L)}<g class="bob">`);
      if (A.b) { const i = s.indexOf('>', s.indexOf('<svg')) + 1; const j = s.indexOf('<g', i); s = s.slice(0, j) + A.b(L) + s.slice(j); }
    } catch (e) {}
    return s;
  })(drawChar);
  // des becs bien visibles pour les oiseaux
  SNOUTS.gbec = (m, c, L) => { const B = c.beak || '#f2a43a'; return `<path d="M140 ${m - 26} Q160 ${m - 36} 180 ${m - 26} Q172 ${m - 8} 160 ${m + 4} Q148 ${m - 8} 140 ${m - 26}Z" fill="${B}" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M147 ${m - 24} Q160 ${m - 31} 173 ${m - 24}" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>`; };
  for (const id of ['pelouse', 'craie', 'ecorce', 'brume', 'ricochet', 'galet', 'gentiane', 'lyre', 'seracs', 'cerneau', 'corniche']) if (SPECIES[id]) SPECIES[id].parts.snout = 'gbec';
  if (SPECIES.echasse) SPECIES.echasse.parts.snout = 'cigogne';
}

// ================= v233 · DES SILHOUETTES DIFFÉRENTES (pas que des têtes rondes) =================
// Le joueur : « ils ont tous la tête hyper ronde ; ils peuvent avoir des physiques différents, je parle de la forme ».
// Formes de tête (superellipse : n > 2 = plus carrée ; haut/bas = plus étroit ou plus large ; poils = contour ébouriffé),
// taille de tête et forme du corps propres à chaque espèce.
{
  const HF = {
    poire: { n: 2.2, top: -0.2, bot: 0.14 },            // joues rebondies (hamster, cochon d'Inde, cochon…)
    ovale: { n: 2.1, top: -0.04, bot: -0.12 },          // haute et fine (lièvre, hermine, furet…)
    large: { n: 2.7, top: 0.06, bot: -0.06 },           // large et plate (grenouille, tortue, poisson…)
    museau: { n: 2.15, top: 0.04, bot: -0.3 },          // menton pointu (faon, chevreau, chauve-souris…)
    lezard: { n: 2.5, top: 0.1, bot: -0.24 },           // tête plate en triangle doux (lézards, salamandres)
    oeuf: { n: 2.05, top: -0.16, bot: 0.04 },           // en œuf (oiseaux)
    carre: { n: 3.4, top: 0, bot: 0.04 },               // carrée aux coins doux (castor, veau, blaireau)
    poils: { n: 2, top: 0, bot: 0, fluff: 0.07 },       // contour tout ébouriffé (bourdon, papillons, luciole)
  };
  // [forme, rx, ry, corps, largeur du corps]
  const SH = {
    miette: ['poire', 92, 76], moka: ['poire', 90, 74, 'std', 38], pralin: ['poire', 96, 72, 'pear', 46], panier: ['ovale', 82, 80], tomme: ['poire', 102, 74, 'pear', 50],
    petale: ['poils', 84, 74, 'std', 30], grimoire: ['oeuf', 96, 84, 'round', 46], ticket: ['ovale', 76, 74, 'std', 30], pelouse: ['oeuf', 82, 80, 'round', 42],
    pinceau: ['lezard', 100, 70, 'std', 34], carillon: ['museau', 84, 74, 'std', 32], menthe: ['lezard', 92, 64, 'std', 32], quenelle: ['poire', 98, 74, 'pear', 48],
    craie: ['oeuf', 78, 78, 'std', 36], radis: ['museau', 98, 70, 'round', 50], brasse: ['large', 112, 66, 'round', 54], bobine: ['museau', 94, 74, 'round', 46],
    timbre: ['ovale', 80, 76, 'std', 34], biquette: ['museau', 80, 80, 'std', 36], bouchon: ['carre', 98, 72, 'pear', 46],
    soierie: ['poils', 82, 72, 'std', 30], lumignon: ['poils', 86, 80, 'round', 44], nacelle: ['poire', 86, 74, 'std', 36], ombrette: ['large', 104, 74, 'round', 50], pastille: ['large', 96, 66, 'round', 50],
    mousseron: ['museau', 80, 80, 'std', 34], ecorce: ['oeuf', 84, 82, 'std', 38], fougere: ['lezard', 92, 62, 'std', 30], elixir: ['museau', 92, 76],
    clochette: ['poils', 98, 82, 'round', 54], trefle: ['ovale', 80, 82, 'std', 36], salers: ['carre', 96, 76, 'pear', 48], lavandin: ['oeuf', 80, 80, 'std', 36],
    brume: ['oeuf', 84, 82, 'round', 46], ricochet: ['oeuf', 80, 82, 'std', 36], echasse: ['oeuf', 76, 80, 'std', 30], nenuphar: ['lezard', 96, 64, 'std', 32],
    galet: ['oeuf', 86, 80, 'round', 48], buchette: ['carre', 100, 74, 'pear', 50], gentiane: ['oeuf', 80, 80, 'std', 36], neve: ['ovale', 82, 84, 'std', 36],
    flocon: ['ovale', 74, 74, 'std', 30], lyre: ['oeuf', 86, 82, 'round', 46], seracs: ['oeuf', 90, 84, 'round', 50], muscat: ['poire', 96, 72, 'pear', 48],
    cerneau: ['oeuf', 82, 82, 'std', 38], basalte: ['lezard', 94, 62, 'std', 30], corniche: ['oeuf', 78, 76, 'std', 32], pouzzolane: ['lezard', 104, 74, 'round', 46], protee: ['large', 96, 64, 'std', 30],
  };
  for (const id in SH) {
    const Sx = SPECIES[id]; if (!Sx) continue; const [f, rx, ry, torso, tw] = SH[id];
    Sx.hform = HF[f]; Sx.shape = Object.assign({}, Sx.shape, { head: { rx, ry } }, torso ? { torso } : {}, tw ? { tw } : {});
  }
  headPath = (orig => function (ch) {
    const F = ch && SPECIES[ch.sp] && SPECIES[ch.sp].hform; if (!F) return orig.apply(this, arguments);
    const { rx, ry } = ch.head, N = 56, e = 2 / F.n, pts = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a);
      const px = Math.sign(ca) * Math.pow(Math.abs(ca), e), py = Math.sign(sa) * Math.pow(Math.abs(sa), e);
      const wk = 1 + (py > 0 ? F.bot * py : F.top * -py), r = F.fluff ? (i % 2 ? 1 + F.fluff : 1) : 1;
      pts.push([160 + px * rx * wk * r, 150 + py * ry * r]);
    }
    return smooth(pts);
  })(headPath);
}
