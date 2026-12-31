// Prévenir de la sortie : l'adresse part vers la liste d'attente (supabase/attente.sql). L'adresse du projet et sa clé « publishable » sont publiques.
const f = document.querySelector('#prevenir');
if (f) f.addEventListener('submit', async e => {
  e.preventDefault(); const b = f.querySelector('button'), rate = f.querySelector('.rate'); if (b.disabled) return;
  b.disabled = true; rate.hidden = true;
  try {
    const r = await fetch('https://caztpugtctkskksrxgxv.supabase.co/rest/v1/rpc/prevenir', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { apikey: 'sb_publishable_gFSPiTSnv_hwTtYf5FD4AA_wAopCFs-', 'Content-Type': 'application/json' }, body: JSON.stringify({ p_mail: f.mail.value, p_langue: document.documentElement.lang }) });
    if (!r.ok) throw r.status;
    f.querySelector('.recu').hidden = false; f.querySelector('.champs').hidden = f.querySelector('.petit').hidden = true;
  } catch { rate.hidden = false; }
  b.disabled = false;
});

// Télécharger Working Bob : le bouton de l'ordinateur de la personne passe devant, l'installeur prend la langue de la page, et GitHub donne le numéro de la dernière version.
const nav = navigator.userAgent, os = /Android|iPhone|iPad/.test(nav) ? '' : /Windows/.test(nav) ? 'win' : /Mac/.test(nav) ? 'mac' : /Linux/.test(nav) ? 'linux' : '';
const li = os && document.querySelector(`[data-os=${os}]`);
if (li) { for (const a of li.parentNode.querySelectorAll('a')) a.classList.add('trait'); li.parentNode.prepend(li); li.firstElementChild.className = 'btn'; }
const vers = document.querySelectorAll('.ver');
if (vers.length) fetch('https://api.github.com/repos/ThanksBob-WorkingBob/workingbob-appPC/releases/latest').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(r => {
  const [, v, wb = v] = /^v([\d.]+)(?:-wb([\d.]+))?$/.exec(r.tag_name), mac = /Fichier Mac : version ([\d.]+\d)/.exec(r.body)?.[1], noms = (r.assets || []).map(x => x.name);
  for (const a of document.querySelectorAll('a[href*="/releases/latest/download/"]')) { const f = a.href.split('/').pop(), l = f.replace(/\.\w+$/, x => `-${document.documentElement.lang}${x}`); if (noms.includes(l)) a.href = a.href.replace(f, l); }
  for (const x of vers) { const n = x.parentNode.dataset.os === 'mac' ? mac || wb : wb; if (n) { x.lastElementChild.textContent = n; x.hidden = false; } }
}).catch(() => {});

// Menus : ils se referment quand on choisit une page, qu'on touche à côté ou avec Échap.
const menus = [...document.querySelectorAll('.menu')];
document.addEventListener('click', e => {
  const l = e.target.closest('.langues a'); if (l) try { localStorage.setItem('thanksbob-langue', l.lang); } catch {} // l'application s'ouvrira dans cette langue
  for (const m of menus) if (m.open && (e.target.closest('.menu a') || !m.contains(e.target))) m.open = false;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') for (const m of menus) if (m.open) { m.open = false; m.firstElementChild.focus(); } });

// Le bouton d'un Bob à l'autre : les deux jetons échangent leur place, vite, puis la page change.
const duo = document.querySelector('.duo');
duo?.addEventListener('click', e => {
  if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion:reduce)').matches) return; // nouvel onglet, animations refusées : le lien ordinaire
  e.preventDefault(); if (duo.classList.contains('tourne')) return;
  const l = document.createElement('link'); l.rel = 'prefetch'; l.href = duo.href; document.head.append(l); // la page se charge pendant ce temps
  duo.classList.add('tourne');
  Promise.allSettled(duo.getAnimations({ subtree: true }).filter(a => ['devant', 'derriere', 'monte'].includes(a.animationName)).map(a => a.finished)).then(() => { location.href = duo.href; });
});
addEventListener('pageshow', e => { if (e.persisted) duo?.classList.remove('tourne'); });
