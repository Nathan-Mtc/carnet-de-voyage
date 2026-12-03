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
