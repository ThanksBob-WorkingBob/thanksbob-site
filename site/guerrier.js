// D'une page à l'autre du site, Bob ne quitte pas l'écran. Page Working Bob : le logo passe de Thanks Bob à Working Bob, le pelage noircit, puis l'armure et le sabre arrivent un par un.
// Retour sur Thanks Bob : la même scène à l'envers, plus vite. passage.js dit laquelle jouer ; pour la revoir, il faut quitter la page et y revenir.
// Tout se déduit du temps écoulé (t, en secondes). Le reste du temps, c'est le Bob vivant de l'application, en haut et en bas de chaque page : il respire, cligne des yeux, rit quand on le touche et s'endort quand rien ne bouge.
import { BOUCHE, enseigne } from './js/enseigne.js';

const R = document.documentElement, boite = document.getElementById('arme'), wb = document.body.classList.contains('wb');
const lien = document.querySelector('.haut .logo, .haut .marque');
let marque; // le logo animé, posé seulement quand il doit changer
const nommer = on => {
  if (!marque) { lien.classList.replace('logo', 'marque'); lien.innerHTML = enseigne(on); marque = lien.firstElementChild; marque.getBoundingClientRect(); return; }
  document.querySelector('.duo')?.classList.toggle('tourne', on === wb && +marque.dataset.duo !== +on); // le bouton se retourne avec le logo
  marque.dataset.duo = +on; marque.querySelector('.bouche').setAttribute('d', BOUCHE(on)); marque.setAttribute('aria-label', on ? 'Working Bob' : 'Thanks Bob');
};

// La planche img/guerrier-planche.webp : x, y, largeur, hauteur, puis la place sur Bob (sur 1000). Écrit par bob3d/guerrier_images.py.
const PLACES = {sabre: [0, 0, 734, 799, 139, 87], bras_nus: [0, 801, 704, 323, 157, 437], bandeau: [0, 1126, 481, 147, 203, 319], pans: [483, 1126, 255, 139, 659, 284], etoile: [740, 1126, 124, 138, 478, 560], brassard_d: [0, 1275, 165, 138, 692, 455], rang2: [167, 1275, 682, 119, 128, 666], rang1: [0, 1415, 691, 116, 123, 608], rang0: [0, 1533, 687, 110, 124, 556], brassard_g: [689, 1533, 149, 102, 152, 628]};
const VENTRE = [.538, .630], YEUX = [[.393, .491], [.608, .435]], NOIR = 1.15; // NOIR : quand la vague part de l'étoile
// Chaque pièce : t le choc, d la durée du vol, de : d'où elle vient, r : tours, z : grossissement au départ, f : force du choc.
const VOLS = {
  rang2: { t: 2.10, d: .42, de: [-1.1, .30], r: -.10, f: .7 }, rang1: { t: 2.38, d: .42, de: [1.1, .22], r: .10, f: .7 }, rang0: { t: 2.66, d: .42, de: [-1.1, -.10], r: .08, f: .9 },
  brassard_g: { t: 3.00, d: .40, de: [-.75, .55], r: -1, f: .6 }, brassard_d: { t: 3.18, d: .40, de: [.75, -.55], r: 1, f: .6 },
  etoile: { t: 3.62, d: .55, de: [0, .06], r: .5, z: 5, f: 1.1 }, bandeau: { t: 4.05, d: .40, de: [-.95, -.40], r: -.12, f: .7 }, pans: { t: 4.05, d: .40, de: [-.95, -.40], r: -.12, f: 0 },
  sabre: { t: 4.80, d: .62, de: [-.62, -.98], r: -1.5, f: 2.6 },
};
const DERRIERE = ['sabre', 'pans'], TORSE = ['rang2', 'rang1', 'rang0', 'etoile', 'bandeau'], BRAS = ['brassard_g', 'brassard_d'], FIN = 6.4;
const GAUCHE = 1.2, HAUT = .5, LARGE = 2.8, HAUTEUR = 1.62; // le cadre du dessin autour de Bob, en largeurs de Bob

const borne = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), douce = x => (x = borne(x), x * x * (3 - 2 * x));
const hasard = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const image = u => { const x = new Image(); x.src = new URL(u, import.meta.url).href; return x.decode().then(() => x); };
const toile = c => { const x = document.createElement('canvas'); if (c) { x.className = c; x.setAttribute('aria-hidden', 'true'); } return x; };

/** sens 1 : Bob devient guerrier, puis « fin » (le Bob vivant) prend la place. sens -1 : le guerrier (« fin », une image) redevient bleu. */
function jouer([bleu, nu, planche], fin, sens) {
  const c = toile('epique'), g = c.getContext('2d'), tampon = toile(), h = tampon.getContext('2d');
  const cote = boite.clientWidth, n = Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / (LARGE * HAUTEUR)) / cote) * cote; // n : points pour la largeur de Bob
  c.width = n * LARGE; c.height = n * HAUTEUR; tampon.width = tampon.height = Math.round(n);
  const centre = k => { const [, , w, l, x, y] = PLACES[k]; return [(x + w / 2) / 1000, (y + l / 2) / 1000]; };
  const poser = (x, k, a = 1) => { const [sx, sy, w, l, px, py] = PLACES[k]; x.globalAlpha = a; x.drawImage(planche, sx, sy, w, l, px / 1000, py / 1000, w / 1000, l / 1000); x.globalAlpha = 1; };
  const lueur = (x, y, r, couleur, a) => { if (a <= 0 || r <= 0) return; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${couleur},${a})`); d.addColorStop(.4, `rgba(${couleur},${a * .35})`); d.addColorStop(1, `rgba(${couleur},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const trait = (x, y, X, Y, l, couleur, a) => { g.globalAlpha = a; g.strokeStyle = couleur; g.lineWidth = l; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.globalAlpha = 1; };
  const chocs = [{ t: NOIR, f: 1.4, c: VENTRE }, ...Object.entries(VOLS).filter(([, v]) => v.f).map(([k, v]) => ({ t: v.t, f: v.f, c: k === 'sabre' ? [.27, .24] : centre(k) }))];

  /** Une pièce en vol, sa traînée, puis l'éclair du choc. */
  const piece = (k, t) => {
    const v = VOLS[k], p = (t - v.t) / v.d + 1; if (p <= 0) return;
    const [x, y] = centre(k), etat = q => { const e = 1 - borne(q) ** 2.4; g.save(); g.translate(x + v.de[0] * e, y + v.de[1] * e); g.rotate(v.r * e * Math.PI); const z = 1 + ((v.z || 1.25) - 1) * e; g.scale(z, z); g.translate(-x, -y); };
    if (p < 1) for (let i = 4; i; i--) { etat(p - i * .055); poser(g, k, .16 * (5 - i) / 2 * borne(p * 3)); g.restore(); }
    etat(p); poser(g, k, borne(p * 5));
    const e = (t - v.t) / .5; if (e >= 0 && e < 1) { g.globalCompositeOperation = 'lighter'; poser(g, k, (1 - e) ** 2); poser(g, k, (1 - e) ** 3 * .8); g.globalCompositeOperation = 'source-over'; }
    g.restore();
  };

  const dessiner = t => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    let bx = 0, by = 0, tasse = 0; // secousse de l'écran, et corps qui encaisse
    for (const { t: q, f } of chocs) { const e = t - q; if (e > 0 && e < .7) { const a = f * Math.exp(-e * 9); bx += Math.sin(e * 71) * a * .010; by += Math.cos(e * 83) * a * .010; tasse += f * Math.exp(-e * 7) * Math.sin(e * 19) * .022; } }
    g.setTransform(n, 0, 0, n, (GAUCHE + bx) * n, (HAUT + by) * n); g.lineCap = 'round';
    const elan = douce((t - .45) / .55) * (1 - douce((t - NOIR) / .12)); // il se ramasse avant la vague

    // derrière lui : la lumière du sabre, les rayons, les anneaux de choc
    g.globalCompositeOperation = 'lighter';
    const S = t - VOLS.sabre.t, grand = S > 0 ? Math.exp(-S * 1.7) : 0;
    lueur(.5, .5, .95, '60,96,255', .55 * grand); lueur(.5, .55, .75, '52,84,230', .34 * douce((t - NOIR) / .8) * (1 - douce((t - 5.6) / .7))); lueur(...VENTRE, .8, '70,104,255', .8 * elan + (t > NOIR ? .7 * Math.exp(-(t - NOIR) * 3) : 0));
    if (S > 0 && S < 1.5) { const d = g.createRadialGradient(.5, .5, .2, .5, .5, 1.25); d.addColorStop(0, `rgba(110,146,255,${.34 * grand})`); d.addColorStop(1, 'rgba(110,146,255,0)'); g.fillStyle = d; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + S * .18, l = 1.3, w = .012 + .03 * hasard(i); g.beginPath(); g.moveTo(.5, .5); g.lineTo(.5 + Math.cos(a - w) * l, .5 + Math.sin(a - w) * l); g.lineTo(.5 + Math.cos(a + w) * l, .5 + Math.sin(a + w) * l); g.fill(); } }
    for (const { t: q, f, c: [x, y] } of chocs) { const e = (t - q) / (.45 + .12 * f); if (f < 1 || e <= 0 || e >= 1) continue; const r = (1 - (1 - e) ** 3) * (.42 + .24 * f); g.beginPath(); g.ellipse(x, y, r, r * .92, 0, 0, 6.283); for (const [l, a] of [[.10, .08], [.045, .14], [.006, .9]]) { g.strokeStyle = `rgba(150,178,255,${a * (1 - e) ** 1.4})`; g.lineWidth = l * (1 - e * .7); g.stroke(); } }
    if (elan > 0) for (let i = 0; i < 46; i++) { // l'énergie rentre dans l'étoile de son ventre
      const p = (hasard(i) + t * (1.1 + hasard(i + 50))) % 1, a = hasard(i + 99) * 6.283, r = .82 * (1 - p) ** 1.6 + .04, R = r + .05 * (1 - p) + .012; trait(VENTRE[0] + Math.cos(a) * r, VENTRE[1] + Math.sin(a) * r, VENTRE[0] + Math.cos(a) * R, VENTRE[1] + Math.sin(a) * R, .0045, '#9db8ff', elan * p); }
    g.globalCompositeOperation = 'source-over';

    // Bob, les pieds au sol
    const y = 1 + Math.sin(t * 2) * .008 * (1 - douce(t - 4.4)) - elan * .07 - tasse + (t > NOIR && t < NOIR + .5 ? Math.sin((t - NOIR) / .5 * Math.PI) * .05 : 0), x = 1 + (1 - y) * .8, tremble = elan * Math.sin(t * 90) * .004;
    g.save(); g.translate(.5 + tremble, .97); g.scale(x, y); g.translate(-.5, -.97);
    const vague = (t - NOIR) / .75;
    if (vague < 1) { // la vague part de l'étoile et noircit le pelage
      const r = Math.max(vague, 0) ** 1.35 * .95; h.setTransform(tampon.width, 0, 0, tampon.width, 0, 0); h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, 1, 1); h.drawImage(bleu, 0, 0, 1, 1);
      if (r > 0) {
        let d = h.createRadialGradient(...VENTRE, Math.max(r - .10, 0), ...VENTRE, r); d.addColorStop(0, '#000'); d.addColorStop(1, '#0000'); h.globalCompositeOperation = 'destination-out'; h.fillStyle = d; h.fillRect(0, 0, 1, 1);
        h.globalCompositeOperation = 'destination-over'; poser(h, 'bras_nus'); h.drawImage(nu, 0, 0, 1, 1);
        d = h.createRadialGradient(...VENTRE, Math.max(r - .16, 0), ...VENTRE, r + .05); d.addColorStop(0, '#4d68ff00'); d.addColorStop(.7, '#9db8ffee'); d.addColorStop(.85, '#ffffff'); d.addColorStop(1, '#4d68ff00'); h.globalCompositeOperation = 'source-atop'; h.fillStyle = d; h.fillRect(0, 0, 1, 1);
      } else if (elan > 0) { const d = h.createRadialGradient(...VENTRE, 0, ...VENTRE, .34); d.addColorStop(0, `rgba(255,255,255,${elan})`); d.addColorStop(.3, `rgba(157,184,255,${.7 * elan})`); d.addColorStop(1, '#4d68ff00'); h.globalCompositeOperation = 'source-atop'; h.fillStyle = d; h.fillRect(0, 0, 1, 1); }
      g.drawImage(tampon, 0, 0, 1, 1);
    } else {
      // Le guerrier entier vient par-dessus les pièces, dans la même pose : on ne voit pas le passage.
      const la = fin.width > 2 ? borne((S - .03) / .3) : 0;
      if (la < 1) { for (const k of DERRIERE) piece(k, t); g.drawImage(nu, 0, 0, 1, 1); for (const k of TORSE) piece(k, t); poser(g, 'bras_nus'); for (const k of BRAS) piece(k, t); }
      if (la > 0) { g.globalAlpha = la; if (sens > 0) g.drawImage(fin, -.0598, -.1377, 1.1287, 1.1287); else g.drawImage(fin, 0, 0, 1, 1); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'lighter';
      const feu = douce((S - .25) / .15) * Math.exp(-Math.max(S - .4, 0) * 2.2); for (const [a, b] of YEUX) { lueur(a, b, .16, '96,136,255', .9 * feu); lueur(a, b, .05, '220,232,255', feu); trait(a - .17 * feu, b, a + .17 * feu, b, .004, '#cfdcff', .7 * feu); } // les yeux s'allument
      const eclat = S > .35 ? Math.sin(borne((S - .35) / .5) * Math.PI) : 0, [ex, ey] = [.165, .10]; lueur(ex, ey, .12, '190,208,255', eclat); trait(ex - .11 * eclat, ey, ex + .11 * eclat, ey, .004, '#fff', eclat); trait(ex, ey - .13 * eclat, ex, ey + .13 * eclat, .004, '#fff', eclat); // et le sabre brille
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();

    // devant : étincelles de chaque choc, puis des braises bleues qui montent
    g.globalCompositeOperation = 'lighter';
    chocs.forEach(({ t: q, f, c: [x, y] }, k) => {
      const e = t - q; if (e < 0 || e > 1.1) return; lueur(x, y, .20 + .12 * f, '150,178,255', .85 * Math.exp(-e * 11));
      for (let i = 0, m = Math.round(16 + 16 * f); i < m; i++) { const s = k * 100 + i, a = hasard(s) * 6.283, v = (.5 + 1.5 * hasard(s + .3)) * (.6 + .35 * f), vie = .35 + .7 * hasard(s + .6), o = e / vie; if (o >= 1) continue;
        const pos = z => [x + Math.cos(a) * v * (1 - Math.exp(-5 * z)) / 5, y + Math.sin(a) * v * (1 - Math.exp(-5 * z)) / 5 + .35 * z * z]; trait(...pos(Math.max(e - .035, 0)), ...pos(e), .0055 * (1 - o) + .001, i % 3 ? '#8fabff' : '#fff', 1 - o * o); }
    });
    const braises = douce((t - 1.6) / 1) * (1 - douce((t - 5.4) / (FIN - 5.4))); if (braises > 0) for (let i = 0; i < 26; i++) { const p = (hasard(i + 7) + t * (.12 + .16 * hasard(i))) % 1, X = -.25 + 1.5 * hasard(i + 40) + .03 * Math.sin(t * 2 + i); lueur(X, 1.05 - 1.35 * p, .010 + .010 * hasard(i + 2), '120,152,255', braises * Math.sin(p * Math.PI) * .9); }
    g.globalCompositeOperation = 'source-over';
  };

  let t = sens > 0 ? 0 : FIN, avant = 0, vu = true;
  const oeil = new IntersectionObserver(([e]) => { vu = e.isIntersecting; }); oeil.observe(boite); // hors de l'écran, on attend
  const finir = () => { if (sens > 0) { fin.style.opacity = 1; fin.elan = 1; } c.remove(); oeil.disconnect(); if (sens < 0) { boite.classList.remove('joue'); relever(boite, vivant); } }; // dans la même image : jamais un instant sans Bob
  boite.append(c); dessiner(t); boite.classList.add('joue');
  requestAnimationFrame(function tour(ms) {
    if (!c.isConnected) return;
    if (vu && avant) t += sens * Math.min((ms - avant) / 1000, .05) * (sens > 0 ? 1 : t > 5 ? 3.4 : 2.3); // une machine lente ralentit, elle ne saute rien
    avant = ms;
    if (sens > 0 && t > NOIR && R.classList.contains('arrivee')) { R.classList.remove('arrivee'); teindre(); nommer(true); }
    if (sens < 0 && t < 2.6 && R.classList.contains('retour')) { R.classList.remove('retour'); teindre(); nommer(false); }
    if (sens > 0 ? t < FIN || fin.width < 3 : t > 0) { if (vu) dessiner(t); requestAnimationFrame(tour); } else finir();
  });
}

/** La barre du navigateur change de couleur au rythme du voile de la page. */
const teindre = () => { const o = +getComputedStyle(document.querySelector('.scene'), '::before').opacity; self.teinter(o); if (o !== +wb && !R.matches('.arrivee,.retour')) requestAnimationFrame(teindre); };
const images = () => Promise.all(['img/bob.webp', 'img/guerrier-nu.webp', 'img/guerrier-planche.webp'].map(image));
let vivant; // le Bob du haut de la page, figé (elan 0) tant qu'il n'a pas la place
/** Pose le Bob de l'application dans une boîte, invisible et figé dans la pose de l'image. */
async function vivre(b, classe) {
  const { bob, chatouilleSi, dormirApres } = await import('./js/bob.js'); chatouilleSi(() => false); // les chatouilles sont réservées à l'application (demande du propriétaire)
  dormirApres(20000); // une visite est courte : il s'endort plus vite que dans l'application
  b.insertAdjacentHTML('beforeend', bob(classe + ' libre')); const v = b.lastElementChild; v.elan = 0; v.style.opacity = 0;
  return v;
}
/** Il prend la place de l'image dès qu'il est dessiné, puis se met à bouger. */
const relever = (b, v) => { if (v.width < 3) return requestAnimationFrame(() => relever(b, v)); requestAnimationFrame(() => { if (b.querySelector('.epique')) return; v.style.opacity = 1; b.classList.add('joue'); v.elan = 1; }); };
async function ouvrir() {
  boite?.querySelector('.epique')?.remove();
  boite?.classList.remove('joue');
  const arrivee = R.classList.contains('arrivee'), retour = R.classList.contains('retour');
  if (wb || retour || marque) nommer(wb ? !arrivee : retour);
  try {
    if (boite) { vivant ??= await vivre(boite, wb ? 'guerrier' : 'salut'); vivant.elan = 0; vivant.style.opacity = 0; }
    if (arrivee && boite) jouer(await images(), vivant, 1);
    else if (retour && boite) { const [l, g] = await Promise.all([images(), image('img/guerrier.webp')]); jouer(l, g, -1); }
    else if (arrivee || retour) requestAnimationFrame(() => { R.classList.remove('arrivee', 'retour'); self.teinter(+wb); nommer(wb); }); // page sans grand Bob : le logo seul change
    else if (boite) relever(boite, vivant);
  } catch (e) { console.error(e); R.classList.remove('arrivee', 'retour'); self.teinter(+wb); nommer(wb); } // les images fixes suffisent
}
ouvrir();
// Le Bob du bas de page, tourné vers la gauche.
const bas = document.querySelector('.pied > img');
if (bas) { const b = document.createElement('div'); b.className = 'mascotte'; bas.replaceWith(b); b.append(bas); vivre(b, wb ? 'guerrier' : '').then(v => { v.miroir = true; relever(b, v); }).catch(e => console.error(e)); }
addEventListener('pageshow', e => { if (e.persisted) { self.passer(true); ouvrir(); } }); // bouton « précédent » : la page revient telle quelle

// Avant de partir : Bob reprend la pose de l'image, et la page suivante a déjà ses dessins.
const vers = e => { const a = e.target.closest?.('a[href]'); if (!a || a.origin !== location.origin) return; if (vivant) vivant.elan = 0; };
document.addEventListener('pointerdown', vers); document.addEventListener('pointerup', () => setTimeout(() => { if (vivant && +vivant.style.opacity) vivant.elan = 1; }, 1500));
if (!wb) document.addEventListener('pointerover', e => { if (e.target.closest?.('a[href*="workingbob"]')) images(); });
