// Le téléchargement qui correspond à cet ordinateur passe en premier, en plein.
const nav = navigator.userAgent, os = /Android|iPhone|iPad/.test(nav) ? '' : /Windows/.test(nav) ? 'win' : /Mac/.test(nav) ? 'mac' : /Linux/.test(nav) ? 'linux' : '';
const li = os && document.querySelector(`[data-os=${os}]`);
if (li) { li.parentNode.prepend(li); li.firstElementChild.className = 'btn'; }

// Les applications s'ouvrent dans la langue de la page : par l'adresse pour le web, par l'installeur de cette langue sur ordinateur (il la télécharge à l'ouverture).
const langue = document.documentElement.lang;
for (const a of document.querySelectorAll('a[href="https://app.thanksbob.app/"]')) a.href += '?langue=' + langue;
const installeurs = noms => { for (const a of document.querySelectorAll('a[href*="/releases/latest/download/"]')) { const f = a.href.split('/').pop(), l = f.replace(/\.\w+$/, x => `-${langue}${x}`); if (noms.includes(l)) a.href = a.href.replace(f, l); } };

// Le numéro de la version que les boutons téléchargent vraiment. Sans réponse, rien ne s'affiche.
const vers = document.querySelectorAll('.ver');
if (vers.length) fetch('https://api.github.com/repos/ThanksBob-WorkingBob/workingbob-appPC/releases/latest').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(r => {
  const [, v, wb = v] = /^v([\d.]+)(?:-wb([\d.]+))?$/.exec(r.tag_name), mac = /Fichier Mac : version ([\d.]+\d)/.exec(r.body)?.[1] || v; // le Mac sort parfois après les autres
  installeurs((r.assets || []).map(x => x.name)); // une version d'avant n'en a pas : l'installeur commun reste
  for (const x of vers) { x.lastElementChild.textContent = x.parentNode.dataset.os === 'mac' ? mac : x.parentNode.querySelector('[href*="/WorkingBob-"]') ? wb : v; x.hidden = false; }
}).catch(() => {});

// Menus : ils se referment quand on choisit une page, qu'on touche à côté ou avec Échap.
const menus = [...document.querySelectorAll('.menu')];
document.addEventListener('click', e => {
  const l = e.target.closest('.langues a'); if (l) try { localStorage.setItem('thanksbob-langue', l.lang); } catch {} // l'application s'ouvrira dans cette langue
  for (const m of menus) if (m.open && (e.target.closest('.menu a') || !m.contains(e.target))) m.open = false;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') for (const m of menus) if (m.open) { m.open = false; m.firstElementChild.focus(); } });
