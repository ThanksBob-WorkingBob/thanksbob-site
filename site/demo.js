// Accueil de Working Bob : la démonstration à essayer, et le film de l'application. Sans ce script, la démonstration montre la fin et l'image du MacBook reste fixe.
const boite = document.querySelector('.demo'), calme = matchMedia('(prefers-reduced-motion:reduce)');
if (boite) {
  const parts = [...boite.querySelectorAll('[data-pas]')], gestes = boite.querySelector('.gestes'); gestes.hidden = false;
  const montrer = n => { boite.dataset.pas = n; for (const x of parts) x.hidden = !x.dataset.pas.split(' ').includes(String(n)); };
  montrer(0);
  gestes.addEventListener('click', e => {
    const n = +e.target.closest('button')?.dataset.va; if (Number.isNaN(n)) return;
    const suite = () => gestes.querySelector('button:not([hidden])')?.focus({ preventScroll: true });
    montrer(n); if (n === 2) setTimeout(() => { montrer(3); suite(); }, calme.matches ? 0 : 1300); else suite();
  });
}
// Le film se joue seulement quand on le voit, et jamais tout seul si la personne refuse les animations.
const film = document.querySelector('.film video'), pause = document.querySelector('.film .pause');
if (film) {
  let voulu = !calme.matches, vu = false;
  const regler = () => { if (voulu && vu) film.play().catch(() => {}); else film.pause(); };
  const dire = () => { const [a, b] = pause.children; a.hidden = !voulu; b.hidden = voulu; };
  film.hidden = pause.hidden = false; dire();
  film.addEventListener('playing', () => film.classList.add('joue'), { once: true });
  pause.addEventListener('click', () => { voulu = !voulu; dire(); regler(); });
  new IntersectionObserver(l => { vu = l.at(-1).isIntersecting; regler(); }, { threshold: .35 }).observe(film);
}
