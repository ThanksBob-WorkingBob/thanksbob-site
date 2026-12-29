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

// Menus : ils se referment quand on choisit une page, qu'on touche à côté ou avec Échap.
const menus = [...document.querySelectorAll('.menu')];
document.addEventListener('click', e => {
  const l = e.target.closest('.langues a'); if (l) try { localStorage.setItem('thanksbob-langue', l.lang); } catch {} // l'application s'ouvrira dans cette langue
  for (const m of menus) if (m.open && (e.target.closest('.menu a') || !m.contains(e.target))) m.open = false;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') for (const m of menus) if (m.open) { m.open = false; m.firstElementChild.focus(); } });
