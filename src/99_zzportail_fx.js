// v218 : invocation « cinéma » du Portail des étoiles (plein écran, façon Dokkan)
// 1. le portail se charge (étoiles aspirées)  2. rayon de lumière de la couleur annoncée + tremblement
// 3. flash blanc, les étoiles sortent  4. on les touche : elles éclatent et montrent le cadeau
let ptfxBn = 'perm', ptfxN = 1, ptfxT = [];
const ptfxRM = () => { try { return reduceMotion(); } catch (e) { return false; } };
function ptfxClear() { ptfxT.forEach(clearTimeout); ptfxT = []; }
function ptfxClose() { ptfxClear(); const o = document.getElementById('ptFx'); if (o) o.remove(); try { renderTop(); if (tab === 'village') renderPanel(); } catch (e) {} }
function ptfxPhase(ov, p) { ov.classList.add(p); }
// v222 : plusieurs mises en scène, tirées au hasard (l'aurore et la faille dorée annoncent souvent un grand cadeau)
let ptfxLastSc = '';
function ptfxScene(best) {
  const pk = L => { const M = L.filter(x => x !== ptfxLastSc); const A = M.length ? M : L; return ptfxLastSc = A[Math.floor(Math.random() * A.length)]; };
  if (best >= 4) return ptfxLastSc = 'aurore';
  if (best === 3) return pk(['aurore', 'meteore']);
  if (best === 2) return pk(['meteore', 'constellation']);
  return pk(['compagnon', 'constellation']);
}
function ptfxSceneHTML(sc) {
  if (sc === 'meteore') return `<div class="sc-met">${Array.from({ length: 9 }, (_, i) => `<i style="--y:${(Math.random() * 70).toFixed(0)}%;--x:${(30 + Math.random() * 70).toFixed(0)}%;--d:${(i * 0.13 + Math.random() * 0.2).toFixed(2)}s"></i>`).join('')}<b class="sc-big"></b><span class="sc-wave"></span><span class="sc-wave w2"></span></div>`;
  if (sc === 'compagnon') {
    let pet = ''; try { const k = (S.sel && CHARS[S.sel]) ? S.sel : Object.keys(CHARS)[0]; pet = drawChar(k, S.outfits && S.outfits[k], 'rire', 'scp' + uidGen()); } catch (e) {}
    return `<div class="sc-cmp"><div class="sc-walk"><span class="sc-star"></span><div class="sc-pet">${pet}</div></div><span class="sc-dust"></span></div>`;
  }
  if (sc === 'constellation') {
    const P = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [100 + 80 * Math.cos(a), 105 + 80 * Math.sin(a)]; });
    const ord = [0, 2, 4, 1, 3, 0].map(i => P[i].map(v => v.toFixed(1)).join(',')).join(' ');
    return `<div class="sc-con"><svg viewBox="0 0 200 210"><polyline points="${ord}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" pathLength="100"/>${P.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" style="--d:${(i * 0.18).toFixed(2)}s"/>`).join('')}</svg></div>`;
  }
  if (sc === 'aurore') return `<div class="sc-aur"><i></i><i></i><i></i><span class="sc-crack"></span></div>`;
  return '';
}
ecoPullShow = function (res, bn) {
  ecoLast = res; if (!res || !res.length) return;
  ptfxClear(); const old = document.getElementById('ptFx'); if (old) old.remove();
  try { $('modal').hidden = true; } catch (e) {}
  ptfxBn = bn; ptfxN = res.length;
  const ann = x => (x.ann != null ? x.ann : x.r), best = Math.max(...res.map(ann)), multi = res.length > 1;
  const stream = Array.from({ length: 28 }, (_, i) => `<i style="--a:${Math.round(i * 360 / 28 + Math.random() * 8)}deg;--d:${(Math.random() * 1.2).toFixed(2)}s;--l:${110 + Math.round(Math.random() * 90)}px"></i>`).join('');
  const title = bn === 'ev' && ecoActive() ? esc(ecoActive().label) : bn === 'fam' ? 'Portail des familiers' : 'Portail des objets';
  const ov = document.createElement('div');
  const sc = ptfxScene(best); ov.id = 'ptFx'; ov.className = `ptfx sc-${sc}${multi ? ' multi' : ''}`; ov.style.setProperty('--bc', ECO_CAPC[best]);
  ov.innerHTML = `<div class="ptfx-bg"></div><div class="ptfx-stream">${stream}</div><span class="ptfx-kick">${title}</span>
<div class="ptfx-beam"></div>${ptfxSceneHTML(sc)}<div class="ptfx-gate">${ecoMachineSVG(true)}</div><div class="ptfx-flash"></div>
<div class="ptfx-orbs">${res.map((x, i) => `<div class="ptfx-slot" style="--i:${i}"><button class="cp-cap ptfx-orb r${ann(x)}" data-eco-open="${i}" style="--rc:${RARC[ann(x)]}" aria-label="Ouvrir l’étoile">${ecoCapsuleSVG(ECO_CAPC[ann(x)])}</button></div>`).join('')}</div>
<p class="ptfx-hint">${multi ? 'Touchez les étoiles !' : 'Touchez l’étoile !'}</p>
<div class="ptfx-acts">${multi ? '<button class="btn gold" data-ptfx-all="1">Tout ouvrir</button>' : ''}</div>
<div class="ptfx-end" hidden><button class="btn cream" data-ptfx-close="1">Fermer</button><button class="btn green" data-ptfx-again="1">Encore ! <small>${ECO_TICKET}${ecoPullCost(ptfxN)}</small></button></div>
<button class="ptfx-skip" data-ptfx-skip="1">Passer ›</button>`;
  document.body.appendChild(ov);
  const rm = ptfxRM();
  // v223 : toujours le même début (le portail se charge), puis la scène change selon ce qui arrive
  ptfxT.push(setTimeout(() => ptfxPhase(ov, 'p0'), 30));
  ptfxT.push(setTimeout(() => ptfxPhase(ov, 'p1'), rm ? 40 : 1500));
  ptfxT.push(setTimeout(() => ptfxPhase(ov, 'p2'), rm ? 60 : 2800));
  ptfxT.push(setTimeout(() => ptfxPhase(ov, 'p3'), rm ? 90 : 3800));
};
function ptfxSkip() { const ov = document.getElementById('ptFx'); if (!ov) return; ptfxClear(); ['p0', 'p1', 'p2', 'p3'].forEach(p => ov.classList.add(p)); ov.classList.add('fast'); }
function ptfxDoneCheck(ov) {
  if (ov.classList.contains('done') || ov.querySelectorAll('.ptfx-orb:not(.open)').length) return;
  ov.classList.add('done'); ov.querySelector('.ptfx-end').hidden = false;
  if (ov.classList.contains('multi') && ecoLast.some(y => y.dup && y.dup.mode === 'awk')) ov.querySelector('.ptfx-end').insertAdjacentHTML('beforebegin', '<p class="ptfx-tip">⬆ = éveil de l’espèce · touchez-le pour prendre des 🏅 à la place</p>');
  const ag = ov.querySelector('[data-ptfx-again]'); if (ag && stonesN() < ecoPullCost(ptfxN)) ag.hidden = true;
  // objets en trop ? on propose de les recycler en pierres, sans quitter l'écran
  const rn = ecoRecycleN(); if (rn) ov.querySelector('.ptfx-end').insertAdjacentHTML('beforebegin', `<button class="ptfx-rec" data-ptfx-rec="1">♻️ Recycler vos objets en trop <b>+${rn * ECO_STAR1}</b> ${ECO_TICKET}</button>`);
  if (ecoLast.some(y => y.r >= 3) && typeof confetti === 'function') confetti(ecoLast.some(y => y.r >= 4));
}
// carte compacte du ×10 : un dessin, un nom court, la couleur de rareté. Doublon : on touche la pastille pour changer.
function ptfxMini(x, i) {
  const it = x.it || { name: '?' };
  let ic = '', nm = it.name, chip = '';
  if (x.dup) { try { ic = drawChar({ sp: x.dup.sp }, null, 'rire', 'pfm' + uidGen()); } catch (e) {} nm = spName(x.dup.sp); chip = x.dup.mode === 'awk' ? `<button class="pfm-chip" data-eco-dup="${i}">⬆ ★${x.dup.lv}</button>` : `<span class="pfm-chip med">🏅+${x.dup.med}</span>`; }
  else if (x.egg) { try { ic = drawEgg(x.egg.sp, x.egg.genes, 0, 'pfe' + uidGen()); } catch (e) {} nm = spName(x.egg.sp); chip = `<span class="pfm-chip egg">🥚</span>`; }
  else { try { ic = itemIcon(it); } catch (e) {} }
  return `<div class="pfm r${x.r}" style="--rc:${RARC[x.r]}"><span class="pfm-i">${ic}</span><b>${esc(nm)}</b>${chip}</div>`;
}
// v221 : éclosion en direct (œuf Épique / Légendaire) et pluie d'étoiles dorées (Légendaire)
function ptfxGold(ov, title) {
  if (ov.classList.contains('gold')) return;
  ov.classList.add('gold');
  const rain = document.createElement('div'); rain.className = 'ptfx-rain';
  rain.innerHTML = Array.from({ length: 36 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--d:${(Math.random() * 2.4).toFixed(2)}s;--t:${(2 + Math.random() * 1.6).toFixed(2)}s;--s:${(0.6 + Math.random() * 0.9).toFixed(2)}"></i>`).join('');
  ov.insertBefore(rain, ov.querySelector('.ptfx-orbs'));
  if (title) ov.insertAdjacentHTML('beforeend', `<div class="ptfx-gtitle"><small>Légendaire</small><b>${esc(title)}</b></div>`);
}
function ptfxHatch(ov, x, done) {
  const rm = ptfxRM(), L = document.createElement('div'), uid = 'pfh' + uidGen(), egg = c => { try { return drawEgg(x.egg.sp, x.egg.genes, c, uid + c); } catch (e) { return ''; } };
  L.className = `ptfx-hatch r${x.r}`; L._done = done;
  L.innerHTML = `<span class="ptfx-hrays"></span><div class="ptfx-egg shk">${egg(0)}</div><p class="ptfx-htx">Il bouge…</p>`;
  ov.appendChild(L);
  const eg = L.querySelector('.ptfx-egg'), tx = L.querySelector('.ptfx-htx');
  ['Il bouge…', 'Ça craque !', 'Le voilà !'].forEach((t, j) => ptfxT.push(setTimeout(() => { eg.innerHTML = egg(j + 1); eg.classList.remove('shk'); void eg.offsetWidth; eg.classList.add('shk'); tx.textContent = t; }, rm ? 0 : 700 + j * 700)));
  ptfxT.push(setTimeout(() => {
    let pet = ''; try { pet = drawChar({ sp: x.egg.sp, genes: x.egg.genes }, null, 'rire', 'pfp' + uidGen()); } catch (e) {}
    L.classList.add('out');
    L.innerHTML = `<span class="ptfx-hrays"></span><div class="ptfx-pet">${pet}<span class="ptfx-bub">Coucou !</span></div><b class="ptfx-hname">${esc(spName(x.egg.sp))}</b><span class="hbig r${x.r}">${x.r >= 4 ? 'Brillant !' : 'Étoilé !'}</span><p class="ptfx-htx sm">Il vous attend au refuge, prêt à éclore.</p><button class="btn gold" data-ptfx-hok="1">Super !</button>`;
    if (x.r >= 4) ptfxGold(ov); if (typeof confetti === 'function') confetti(x.r >= 4);
  }, rm ? 60 : 2900));
}
ecoOpenCap = function (btn, i) {
  const x = ecoLast && ecoLast[i], ov = document.getElementById('ptFx');
  if (!x || !ov || btn.classList.contains('open') || btn.dataset.up === '1') return;
  if (ov.querySelector('.ptfx-hatch')) { ptfxT.push(setTimeout(() => ecoOpenCap(btn, i), 500)); return; }
  if (!ov.classList.contains('p3')) ptfxSkip();
  const rm = ptfxRM();
  if (x.ann != null && x.ann < x.r && !btn.dataset.up) {
    btn.dataset.up = '1'; btn.classList.add('rise');
    ptfxT.push(setTimeout(() => { btn.classList.remove('r' + x.ann); btn.classList.add('r' + x.r); btn.style.setProperty('--rc', RARC[x.r]); btn.innerHTML = ecoCapsuleSVG(ECO_CAPC[x.r]) + '<span class="cp-up">Ça monte !</span>'; ov.style.setProperty('--bc', ECO_CAPC[x.r]); ov.classList.add('upflash'); }, rm ? 0 : 450));
    ptfxT.push(setTimeout(() => { btn.dataset.up = '2'; btn.classList.remove('rise'); ov.classList.remove('upflash'); ecoOpenCap(btn, i); }, rm ? 200 : 1500));
    return;
  }
  btn.classList.add('open'); btn.disabled = true;
  const slot = btn.parentElement;
  slot.insertAdjacentHTML('beforeend', `<span class="ptfx-burst" style="--rc:${RARC[x.r]}">${Array.from({ length: 10 }, (_, k) => `<i style="--a:${k * 36}deg"></i>`).join('')}</span>`);
  const show = () => {
    slot.innerHTML = `${x.r >= 3 ? `<span class="ptfx-rays r${x.r}"></span>` : ''}${ov.classList.contains('multi') ? ptfxMini(x, i) : ecoPrizeCard(x, 0)}${!ov.classList.contains('multi') && x.r === 3 ? `<span class="hbig r3">Épique !</span>` : ''}`;
    slot.classList.add('shown', 'r' + x.r);
    ptfxDoneCheck(ov);
  };
  ptfxT.push(setTimeout(() => {
    if (x.egg && x.r >= 3) return ptfxHatch(ov, x, show);
    if (x.r >= 4) ptfxGold(ov, x.it && x.it.name);
    show();
  }, rm ? 20 : 380));
};
document.addEventListener('click', ev => {
  const el = ev.target.closest && ev.target.closest('button'); if (!el || !el.closest('#ptFx')) return;
  const d = el.dataset;
  if (d.ecoDup !== undefined && el.classList.contains('pfm-chip')) { ev.stopPropagation(); const k = +d.ecoDup, x = ecoLast && ecoLast[k], E = ecoState(); if (x && x.dup && x.dup.mode === 'awk') { E.awk[x.dup.sp] = Math.max(0, (E.awk[x.dup.sp] || 1) - 1); E.med += x.dup.med; x.dup.mode = 'med'; save(); el.closest('.pfm').outerHTML = ptfxMini(x, k); } return; }
  if (d.ptfxSkip) { ev.stopPropagation(); const ov = document.getElementById('ptFx'); if (ov && ov.classList.contains('p3')) { ov.querySelectorAll('.ptfx-orb:not(.open)').forEach((b, k) => setTimeout(() => ecoOpenCap(b, +b.dataset.ecoOpen), k * 90)); } else ptfxSkip(); return; }
  if (d.ptfxAll) { ev.stopPropagation(); const ov = document.getElementById('ptFx'); ov.querySelectorAll('.ptfx-orb:not(.open)').forEach((b, k) => setTimeout(() => ecoOpenCap(b, +b.dataset.ecoOpen), (ptfxRM() ? 0 : 160) * k)); return; }
  if (d.ptfxHok) { ev.stopPropagation(); const L = el.closest('.ptfx-hatch'); if (L) { const f = L._done; L.remove(); if (f) f(); } return; }
  if (d.ptfxRec) { ev.stopPropagation(); const n = ecoRecycleAll(); el.outerHTML = `<p class="ptfx-tip">${n ? `✓ +${n * ECO_STAR1} pierres d’étoile` : 'Rien à recycler'}</p>`; const ov = document.getElementById('ptFx'), ag = ov && ov.querySelector('[data-ptfx-again]'); if (ag) { ag.hidden = stonesN() < ecoPullCost(ptfxN); } return; }
  if (d.ptfxClose) { ev.stopPropagation(); ptfxClose(); return; }
  if (d.ptfxAgain) { ev.stopPropagation(); ptfxClose(); ecoBanner = ptfxBn; ecoDoPull(String(ptfxN)); return; }
}, true);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.getElementById('ptFx')) ptfxClose(); });
(() => {
  const st = document.createElement('style');
  st.textContent = `
#ptFx{position:fixed;inset:0;z-index:12000;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;color:#fff;font-family:var(--display)}
.ptfx-bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,#4a3f9e 0,#231a5c 38%,#0b0820 80%);opacity:0;transition:opacity .35s}
.ptfx.p0 .ptfx-bg{opacity:1}
.ptfx-kick{position:absolute;top:max(18px,env(safe-area-inset-top));left:0;right:0;text-align:center;font:800 13px var(--display);letter-spacing:.14em;text-transform:uppercase;color:#d9d2ff;opacity:0;transition:opacity .4s .2s}
.ptfx.p0 .ptfx-kick{opacity:1}
.ptfx-stream{position:absolute;left:50%;top:42%;width:0;height:0}
.ptfx-stream i{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 8px #fff,0 0 14px var(--bc);opacity:0}
.ptfx.p0:not(.p1) .ptfx-stream i{animation:ptfxIn 1s ease-in var(--d) infinite}
@keyframes ptfxIn{0%{opacity:0;transform:rotate(var(--a)) translateX(calc(var(--l) * 1.6)) scale(1.4)}20%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(0) scale(.3)}}
.ptfx-gate{position:absolute;left:50%;top:42%;width:210px;transform:translate(-50%,-50%) scale(.4);opacity:0;transition:transform .7s cubic-bezier(.3,1.5,.5,1),opacity .4s;filter:drop-shadow(0 0 30px var(--bc))}
.ptfx-gate svg{width:100%;height:auto;display:block}
.ptfx.p0 .ptfx-gate{transform:translate(-50%,-50%) scale(1);opacity:1}
.ptfx.p1 .ptfx-gate{transform:translate(-50%,-50%) scale(2.2);opacity:0;transition:transform .6s ease-in,opacity .5s}
.ptfx.p0:not(.p1) .ptfx-gate{animation:ptfxShake .12s linear infinite;filter:drop-shadow(0 0 50px var(--bc)) brightness(1.3)}
.ptfx.p3 .ptfx-gate{transform:translate(-50%,-50%) scale(.75);opacity:.25;transition:all .6s}
.ptfx.multi.p3 .ptfx-gate{opacity:0}
@keyframes ptfxShake{0%{margin-left:-3px}25%{margin-top:2px}50%{margin-left:3px}75%{margin-top:-2px}100%{margin-left:0}}
.ptfx-beam{position:absolute;left:50%;top:-10%;bottom:-10%;width:40px;transform:translateX(-50%) scaleX(0);background:linear-gradient(90deg,transparent,var(--bc) 30%,#fff 50%,var(--bc) 70%,transparent);opacity:0;filter:blur(2px)}
.ptfx.p2 .ptfx-beam{animation:ptfxBeam 1.1s ease-out forwards}
@keyframes ptfxBeam{0%{opacity:0;transform:translateX(-50%) scaleX(0)}30%{opacity:1;transform:translateX(-50%) scaleX(1.6)}100%{opacity:0;transform:translateX(-50%) scaleX(5)}}
.ptfx-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.ptfx.p3:not(.fast) .ptfx-flash{animation:ptfxFlash .7s ease-out}
.ptfx.upflash .ptfx-flash{animation:ptfxFlash .5s ease-out}
@keyframes ptfxFlash{0%{opacity:0}15%{opacity:.95}100%{opacity:0}}
.ptfx-orbs{position:relative;z-index:2;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px 8px;width:min(360px,94vw);min-height:220px;margin-top:40px;visibility:hidden}
.ptfx.p3 .ptfx-orbs{visibility:visible}
.ptfx-slot{position:relative;display:grid;place-items:center;width:150px;min-height:150px}
.ptfx.multi .ptfx-slot{width:62px;min-height:84px}
.ptfx .ptfx-orb{opacity:0;animation:none;width:130px;height:130px}
.ptfx.multi .ptfx-orb{width:58px;height:58px}
.ptfx.p3 .ptfx-orb{animation:ptfxOut .6s cubic-bezier(.3,1.6,.5,1) calc(var(--i) * .08s) forwards}
.ptfx.p3.fast .ptfx-orb{animation-duration:.25s;animation-delay:0s}
.ptfx .ptfx-orb:not(.open):not(.rise) .cp-svg{animation:cpWob 1.4s ease-in-out .8s infinite}
@keyframes ptfxOut{0%{opacity:0;transform:translateY(-90px) scale(.1)}100%{opacity:1;transform:none}}
.ptfx .ptfx-orb.rise{opacity:1;animation:cpRise 1s ease-in-out!important}
.ptfx-burst{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}
.ptfx-burst i{position:absolute;width:9px;height:9px;margin:-4px;border-radius:50%;background:var(--rc);box-shadow:0 0 10px var(--rc),0 0 4px #fff;animation:ptfxBurst .55s ease-out forwards}
.ptfx-burst i:nth-child(odd){background:#fff}
@keyframes ptfxBurst{from{transform:rotate(var(--a)) translateX(0) scale(1.2);opacity:1}to{transform:rotate(var(--a)) translateX(80px) scale(.2);opacity:0}}
.ptfx-slot.shown{flex-direction:column}
.ptfx-slot .hcard{z-index:1;color:var(--ink);animation:ptfxCard .45s cubic-bezier(.3,1.6,.5,1) both}
.ptfx:not(.multi) .ptfx-slot .hcard{width:170px;padding:14px 8px 10px}
.ptfx:not(.multi) .ptfx-slot .hcard .hico{width:92px;height:92px}
.ptfx:not(.multi) .ptfx-slot{width:200px}
.pfm{position:relative;z-index:1;width:62px;display:flex;flex-direction:column;align-items:center;gap:2px;animation:ptfxCard .45s cubic-bezier(.3,1.6,.5,1) both}
.pfm-i{width:54px;height:54px;border-radius:16px;background:#fff;border:3px solid var(--rc);box-shadow:0 0 12px var(--rc);display:grid;place-items:center;padding:4px;box-sizing:border-box}
.pfm-i svg{width:100%;height:100%}
.pfm b{font:700 10px/1.1 var(--display);color:#fff;text-align:center;max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pfm-chip{position:absolute;top:-6px;right:-4px;font:800 10px var(--display);background:#ffe08a;color:#5b3d00;border:1.5px solid #5b3d00;border-radius:99px;padding:1px 5px;cursor:pointer}
.pfm-chip.med{background:#fff6dc}.pfm-chip.egg{background:#fff;border-color:var(--rc);padding:0 3px}
.ptfx-rec{position:relative;z-index:2;margin-top:12px;display:inline-flex;align-items:center;gap:5px;background:linear-gradient(180deg,#bff0c8,#7fcf9f);color:#1d4a2a;border:2.5px solid #1d4a2a;border-radius:99px;padding:8px 16px;font:800 14px var(--display);cursor:pointer;box-shadow:0 4px 0 #1d4a2a;animation:pulse .9s ease-in-out infinite alternate}
.ptfx-rec .stone{width:18px;height:18px}
.ptfx.gold .ptfx-bg{background:radial-gradient(circle at 50% 42%,#fff3c4 0,#f2c14e 30%,#b8761c 65%,#4a2a08 100%);transition:background .6s}
.ptfx-rain{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}
.ptfx-rain i{position:absolute;top:-30px;width:calc(18px * var(--s));height:calc(18px * var(--s));background:#fff6c8;clip-path:polygon(50% 0,61% 38%,100% 50%,61% 62%,50% 100%,39% 62%,0 50%,39% 38%);filter:drop-shadow(0 0 6px #fff);animation:ptfxFall var(--t) linear var(--d) infinite}
@keyframes ptfxFall{to{transform:translateY(110vh) rotate(360deg)}}
.ptfx-gtitle{position:absolute;top:64px;left:0;right:0;z-index:3;text-align:center;pointer-events:none;animation:ptfxCard .6s cubic-bezier(.3,1.6,.5,1) both}
.ptfx-gtitle small{display:block;font:800 14px var(--display);letter-spacing:.3em;text-transform:uppercase;color:#fff;text-shadow:0 2px 0 #8a5a10}
.ptfx-gtitle b{display:block;font:800 30px/1.1 var(--display);padding:0 16px;background:linear-gradient(100deg,#fff6c8 20%,#fff 40%,#f2c14e 55%,#fff6c8 80%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #8a5a10);animation:ptfxShim 1.8s linear infinite}
@keyframes ptfxShim{to{background-position:-200% 0}}
.ptfx-hatch{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:radial-gradient(circle at 50% 45%,rgba(60,40,140,.6),rgba(8,5,30,.92))}
.ptfx:has(.ptfx-hatch) .ptfx-hint,.ptfx:has(.ptfx-hatch) .ptfx-acts,.ptfx:has(.ptfx-hatch) .ptfx-skip,.ptfx:has(.ptfx-hatch) .ptfx-gtitle{visibility:hidden}
.ptfx.gold .ptfx-hatch{background:radial-gradient(circle at 50% 45%,rgba(255,220,120,.35),rgba(60,30,5,.85))}
.ptfx-hrays{position:absolute;left:50%;top:44%;width:520px;height:520px;margin:-260px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(181,140,232,.45) 0 9deg,transparent 9deg 24deg);animation:rays 7s linear infinite;-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%)}
.ptfx-hatch.r4 .ptfx-hrays{background:repeating-conic-gradient(from 0deg,rgba(242,193,78,.6) 0 9deg,transparent 9deg 24deg)}
.ptfx-egg{position:relative;width:150px;height:170px;filter:drop-shadow(0 0 24px #fff)}
.ptfx-egg svg{width:100%;height:100%}
.ptfx-egg.shk{animation:ptfxEgg .5s ease-in-out}
@keyframes ptfxEgg{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg) scale(1.05)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg) scale(1.08)}80%{transform:rotate(5deg)}}
.ptfx-htx{position:relative;margin:0;font:800 22px var(--display);color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4)}
.ptfx-htx.sm{font-size:14px;font-weight:700;opacity:.9}
.ptfx-pet{position:relative;width:200px;height:200px;animation:ptfxPop .7s cubic-bezier(.3,1.7,.5,1) both,ptBob2 2s ease-in-out .7s infinite;filter:drop-shadow(0 0 20px rgba(255,255,255,.8))}
.ptfx-pet svg{width:100%;height:100%}
@keyframes ptfxPop{from{transform:scale(0) translateY(60px)}to{transform:none}}
@keyframes ptBob2{50%{transform:translateY(-8px)}}
.ptfx-bub{position:absolute;top:2px;right:-14px;background:#fff;color:var(--ink);font:800 14px var(--display);border:2.5px solid var(--ink);border-radius:14px;padding:3px 9px;animation:ptfxPop .5s cubic-bezier(.3,1.7,.5,1) .5s both}
.ptfx-hname{position:relative;font:800 30px var(--display);color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35)}
.ptfx-hatch .hbig,.ptfx-hatch .btn{position:relative}
.ptfx-beam{display:none}
/* météores */
.sc-met{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sc-met i{position:absolute;left:var(--x);top:var(--y);width:130px;height:3px;border-radius:3px;background:linear-gradient(90deg,#fff,rgba(255,255,255,.5) 30%,transparent);box-shadow:0 0 8px #fff;opacity:0;transform:rotate(-32deg)}
.ptfx.p1:not(.p3) .sc-met i{animation:scMet .8s linear var(--d) infinite}
@keyframes scMet{0%{opacity:0;transform:translate(40vw,-26vw) rotate(-32deg)}15%{opacity:1}100%{opacity:0;transform:translate(-60vw,38vw) rotate(-32deg)}}
.sc-big{position:absolute;left:50%;top:42%;width:46px;height:46px;margin:-23px;border-radius:50%;background:radial-gradient(circle,#fff 0,var(--bc) 55%,transparent 72%);box-shadow:0 0 40px 10px var(--bc);opacity:0}
.sc-big::after{content:"";position:absolute;left:30px;top:6px;width:220px;height:30px;border-radius:30px;background:linear-gradient(90deg,var(--bc),transparent);transform-origin:0 50%;transform:rotate(-32deg);filter:blur(3px);opacity:.85}
.ptfx.p2 .sc-big{animation:scBig .75s cubic-bezier(.6,0,1,1) forwards}
@keyframes scBig{0%{opacity:1;transform:translate(70vw,-50vw) scale(.6)}100%{opacity:1;transform:none scale(1.4)}}
.sc-wave{position:absolute;left:50%;top:42%;width:60px;height:60px;margin:-30px;border-radius:50%;border:5px solid var(--bc);box-shadow:0 0 20px var(--bc);opacity:0}
.ptfx.p2 .sc-wave{animation:scWave .9s ease-out .7s forwards}.ptfx.p2 .sc-wave.w2{animation-delay:.85s}
@keyframes scWave{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(9)}}
.ptfx.sc-meteore.p2:not(.p3){animation:ptfxShake .1s linear .72s 6}
/* le compagnon messager */
.sc-cmp{position:absolute;inset:0;pointer-events:none}
.sc-walk{position:absolute;left:50%;top:46%;width:130px;height:180px;margin:-90px -65px;transform:translateX(-80vw)}
.ptfx.p1 .sc-walk{animation:scWalk 1.3s ease-out forwards}
@keyframes scWalk{0%{transform:translateX(-80vw)}20%{transform:translateX(-60vw) translateY(-14px)}35%{transform:translateX(-44vw)}50%{transform:translateX(-30vw) translateY(-14px)}65%{transform:translateX(-16vw)}80%{transform:translateX(-5vw) translateY(-10px)}100%{transform:none}}
.sc-pet{position:absolute;bottom:0;left:0;width:130px;height:130px}.sc-pet svg{width:100%;height:100%}
.ptfx.p2 .sc-pet{animation:scJump .5s ease-out 2}
@keyframes scJump{50%{transform:translateY(-30px)}}
.sc-star{position:absolute;left:50%;top:0;width:40px;height:40px;margin-left:-20px;background:#fff6c8;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);filter:drop-shadow(0 0 10px var(--bc));animation:ptFloat 1s ease-in-out infinite}
.ptfx.p2 .sc-star{animation:scStar 1s ease-in forwards;background:var(--bc)}
@keyframes scStar{0%{transform:none}40%{transform:translateY(-40px) scale(1.4) rotate(40deg)}100%{transform:translateY(-60px) scale(5) rotate(200deg);opacity:.9}}
.ptfx.p3 .sc-cmp{opacity:0;transition:opacity .3s}
/* constellation */
.sc-con{position:absolute;left:50%;top:42%;width:250px;height:262px;margin:-131px -125px;pointer-events:none}
.sc-con svg{width:100%;height:100%;overflow:visible}
.sc-con circle{fill:#fff;opacity:0;filter:drop-shadow(0 0 6px #fff)}
.ptfx.p1 .sc-con circle{animation:scDot .4s ease-out var(--d) forwards}
@keyframes scDot{0%{opacity:0;transform-box:fill-box;transform:scale(0)}60%{opacity:1;transform:scale(1.8)}100%{opacity:1;transform:scale(1)}}
.sc-con polyline{stroke-dasharray:100;stroke-dashoffset:100;filter:drop-shadow(0 0 4px #fff)}
.ptfx.p1 .sc-con polyline{animation:scDraw .8s ease-in-out .9s forwards}
@keyframes scDraw{to{stroke-dashoffset:0}}
.ptfx.p2 .sc-con{animation:scConGo 1.1s ease-in forwards}
.ptfx.p2 .sc-con polyline,.ptfx.p2 .sc-con circle{stroke:var(--bc);fill:var(--bc);filter:drop-shadow(0 0 10px var(--bc))}
.ptfx.p2 .sc-con polyline{fill:none}
@keyframes scConGo{0%{transform:none}100%{transform:rotate(216deg) scale(1.6);opacity:.2}}
/* aurore + faille */
.sc-aur{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sc-aur i{position:absolute;left:-30%;right:-30%;height:46%;top:10%;border-radius:50%;filter:blur(26px);opacity:0;background:linear-gradient(180deg,transparent,#5fe0b0 40%,#9a7fff 70%,transparent);animation:scAur 3.2s ease-in-out infinite alternate}
.sc-aur i:nth-child(2){top:24%;animation-delay:-1s;background:linear-gradient(180deg,transparent,#7fd0ff 40%,#e58cff 70%,transparent)}
.sc-aur i:nth-child(3){top:2%;animation-delay:-2s;height:30%}
.ptfx.p1 .sc-aur i{opacity:.75}
.ptfx.p2 .sc-aur i{background:linear-gradient(180deg,transparent,var(--bc) 50%,transparent);transition:background .5s}
@keyframes scAur{0%{transform:translateX(-12%) skewY(-6deg) scaleY(.8)}100%{transform:translateX(12%) skewY(6deg) scaleY(1.15)}}
.sc-crack{position:absolute;left:50%;top:8%;bottom:30%;width:8px;margin-left:-4px;background:linear-gradient(180deg,transparent,#fff 15%,var(--bc) 50%,#fff 85%,transparent);box-shadow:0 0 30px 8px var(--bc);transform:scaleY(0);clip-path:polygon(50% 0,100% 12%,20% 30%,90% 48%,10% 66%,80% 84%,50% 100%,0 84%,70% 66%,0 48%,60% 30%,0 12%)}
.ptfx.p2 .sc-crack{animation:scCrack 1s cubic-bezier(.5,0,.3,1) forwards}
@keyframes scCrack{0%{transform:scaleY(0)}50%{transform:scaleY(1);width:8px}100%{transform:scaleY(1);width:90px;margin-left:-45px;opacity:1}}
.ptfx.sc-aurore.p2:not(.p3){animation:ptfxShake .1s linear .5s 5}
.ptfx-tip{position:relative;z-index:2;margin:10px 0 0;font:700 12px var(--display);color:#d9d2ff;text-align:center}
.ptfx.multi .ptfx-slot .hcard{width:62px;padding:5px 3px;gap:1px}
.ptfx.multi .ptfx-slot .hcard .hico{width:36px;height:36px}
.ptfx.multi .ptfx-slot .hcard b{font-size:9.5px;min-height:0}
.ptfx.multi .ptfx-slot .hcard .hr,.ptfx.multi .ptfx-slot .hcard .hed{font-size:8.5px}
.ptfx.multi .ptfx-slot .hcard .btn{font-size:9px;padding:2px 4px}
.ptfx.multi .ptfx-slot .hcard .hdup{font-size:9px}
.ptfx-slot .hbig{margin-top:8px;z-index:1}
@keyframes ptfxCard{from{opacity:0;transform:scale(.3) rotate(-8deg)}to{opacity:1;transform:none}}
.ptfx-rays{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px;border-radius:50%;z-index:0;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--rc,#b58ce8) 70%,transparent) 0 9deg,transparent 9deg 24deg);animation:rays 6s linear infinite;-webkit-mask:radial-gradient(circle,#000 25%,transparent 70%);mask:radial-gradient(circle,#000 25%,transparent 70%)}
.ptfx-rays.r3{--rc:#b58ce8}.ptfx-rays.r4{--rc:#f2c14e}
.ptfx.multi .ptfx-rays{width:110px;height:110px;margin:-55px}
.ptfx-hint{position:relative;z-index:2;margin:18px 0 0;font:800 18px var(--display);color:#fff;text-shadow:0 0 12px var(--bc);opacity:0}
.ptfx.p3:not(.done) .ptfx-hint{opacity:1;animation:pulse .8s ease-in-out infinite alternate}
.ptfx-acts,.ptfx-end{position:relative;z-index:2;display:flex;gap:10px;margin-top:14px;min-height:46px}
.ptfx-acts{opacity:0}.ptfx.p3:not(.done) .ptfx-acts{opacity:1}.ptfx.done .ptfx-acts{display:none}
.ptfx-end .btn{min-width:120px}
.ptfx-skip{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;z-index:3;background:rgba(255,255,255,.14);color:#fff;border:1.5px solid rgba(255,255,255,.35);border-radius:99px;padding:6px 14px;font:700 13px var(--display);cursor:pointer}
.ptfx.done .ptfx-skip{display:none}
@media (prefers-reduced-motion:reduce){#ptFx *{animation-duration:.01s!important;animation-iteration-count:1!important}}
`;
  document.head.appendChild(st);
})();

// le recyclage se fait depuis le Sac
if (typeof renderBag === 'function') renderBag = (orig => function (box) {
  const r = orig.apply(this, arguments);
  try { if (ecoOn()) { const n = ecoRecycleN(); if (n) box.insertAdjacentHTML('afterbegin', `<button class="pt-recbar" data-eco-recy="1"><span>♻️</span><span><b>Recycler les objets en trop</b><small>+${n * ECO_STAR1} pierres d’étoile pour le Portail</small></span><i>›</i></button>`); } } catch (e) {}
  return r;
})(renderBag);
(() => { const st = document.createElement('style'); st.textContent = `.pt-recbar{width:100%;display:flex;align-items:center;gap:10px;margin:0 0 10px;background:linear-gradient(90deg,#e4f7e8,#fff);border:2.5px solid #7fcf9f;border-radius:16px;padding:8px 12px;cursor:pointer;font:inherit;color:var(--ink);text-align:left}.pt-recbar>span:first-child{font-size:26px}.pt-recbar span{display:flex;flex-direction:column;line-height:1.2}.pt-recbar b{font:800 15px var(--display)}.pt-recbar small{font-size:12px;color:var(--ink2)}.pt-recbar i{margin-left:auto;font-style:normal;font-size:22px;color:#4f9f78}`; document.head.appendChild(st); })();

// la bande « à gagner » défile toute seule, mais on peut aussi la faire glisser du doigt (elle repart 2,5 s après)
(() => {
  let last = 0, holdUntil = 0, acc = 0;
  const hold = () => { holdUntil = performance.now() + 2500; };
  ['pointerdown', 'touchstart', 'wheel', 'touchmove'].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest('.pt-strip')) hold(); }, { passive: true }));
  function step(now) {
    const dt = last ? Math.min(64, now - last) : 16; last = now;
    const el = document.querySelector('.pt-strip');
    if (el && el.offsetParent && now > holdUntil && !ptfxRM()) {
      const tr = el.firstElementChild, half = tr ? tr.scrollWidth / 2 : 0;
      acc += dt * 0.035; const px = Math.floor(acc); acc -= px;
      if (px) el.scrollLeft += px;
      if (half && el.scrollLeft >= half) el.scrollLeft -= half;
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();

// v221 : l'onglet Foyer et l'onglet Portail brillent doucement quand on a de quoi faire un ×10
function ptReadyMark() {
  try {
    const on = ecoOn() && stonesN() >= ECO_STAR10;
    document.querySelectorAll('[data-nav="village"],[data-sub="machine"]').forEach(b => b.classList.toggle('pt-ready', on));
  } catch (e) {}
}
renderNav = (o => function () { const r = o.apply(this, arguments); ptReadyMark(); return r; })(renderNav);
renderPanel = (o => function () { const r = o.apply(this, arguments); ptReadyMark(); return r; })(renderPanel);
renderTop = (o => function () { const r = o.apply(this, arguments); ptReadyMark(); return r; })(renderTop);
(() => { const st = document.createElement('style'); st.textContent = `.pt-ready{position:relative}.pt-ready::after{content:"";position:absolute;inset:2px;border-radius:14px;pointer-events:none;box-shadow:0 0 0 2px #f2c14e,0 0 14px 2px rgba(242,193,78,.8);animation:ptReady 1.8s ease-in-out infinite}@keyframes ptReady{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.pt-ready::after{animation:none}}`; document.head.appendChild(st); })();
setTimeout(ptReadyMark, 1500);
window.__ptfx = { show: (r, b) => ecoPullShow(r, b), mark: ptReadyMark, scene: v => { ptfxLastSc = ''; ptfxScene = () => v; } };

(() => { try {
  const v = +(new URLSearchParams(location.search).get('pierres') || 0); if (!(v > 0 && v <= 5000)) return;
  setTimeout(() => { try { const E = ecoState(); E.gifts = E.gifts || {}; if (E.gifts['p' + v]) return; E.gifts['p' + v] = 1; gainStones(v); save(); renderTop(); toast(`🎁 +${v} pierres d’étoile pour vos essais !`); } catch (e) {} }, 2500);
} catch (e) {} })();
