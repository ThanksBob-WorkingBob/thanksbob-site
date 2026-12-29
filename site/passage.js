// D'où vient-on ? Décidé avant le premier affichage, pour que la page s'ouvre sur le Bob et le logo que l'on vient de quitter. La suite est dans guerrier.js.
// arrivee : la page Working Bob s'ouvre sur Bob bleu, qui devient guerrier. retour : une page Thanks Bob s'ouvre sur le guerrier, qui redevient bleu.
// Sans classe : chaque page montre tout de suite son Bob (page rechargée, changement de langue, animations refusées).
const dessin = new URL('img/guerrier.webp', document.currentScript.src).href; // le même fichier pour les pages traduites, rangées plus bas
const racine = new URL('.', document.currentScript.src).href;
// La barre du navigateur, sur téléphone, suit la couleur de la page.
self.teinter = nuit => { document.querySelector('meta[name=theme-color]').content = `rgb(${[[227, 7], [234, 10], [255, 24]].map(([a, b]) => Math.round(a + (b - a) * nuit))})`; }; // 0 : claire, 1 : noire
self.passer = revenu => {
  const R = document.documentElement, wb = /workingbob/.test(location.pathname), ici = wb ? 'working' : 'thanks';
  let avant; try { avant = sessionStorage.getItem('thanksbob-page'); if (!self.ailleurs) sessionStorage.setItem('thanksbob-page', ici); } catch {}
  const immobile = matchMedia('(prefers-reduced-motion:reduce)').matches || !revenu && performance.getEntriesByType('navigation')[0]?.type === 'reload';
  const deja = avant === ici && (revenu || document.referrer.startsWith(racine));
  R.classList.toggle('arrivee', wb && !immobile && !deja); R.classList.toggle('retour', !wb && !immobile && avant === 'working');
  self.teinter(+(wb ? !R.classList.contains('arrivee') : R.classList.contains('retour') && /\/(index(\.html)?)?$/.test(location.pathname)));
  // Le dessin sur lequel la page s'ouvre, demandé avant tout le reste ; et sur Working Bob, celui du retour, pour qu'il soit déjà là.
  if (wb || R.classList.contains('retour')) (self.dessin = new Image()).src = dessin;
};
self.passer();
