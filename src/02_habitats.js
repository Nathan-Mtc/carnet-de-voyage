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
