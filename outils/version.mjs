// Le numéro du site, A.B.C, est dans site/version.json. Un changement dans site/ ou traductions/ le fait avancer : un seul chiffre augmenté de 1, ceux de droite à 0.
//   git fetch origin main && node outils/version.mjs origin/main
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const F = 'site/version.json';
export const lue = t => { const m = /"version": "(\d+)\.(\d+)\.(\d+)"/.exec(t || ''); return m && m.slice(1).map(Number); };
export const suivantes = ([a, b, c]) => [[a, b, c + 1], [a, b + 1, 0], [a + 1, 0, 0]].map(x => x.join('.'));
/** Les essais, les outils et les notes ne font rien avancer. */
export const touche = l => l.some(f => /^(site|traductions)\//.test(f) && f !== F);
/** Compare le numéro à celui de la branche visée. Rend le problème, ou '' si tout va bien. */
export function juger(change, ici, la) {
  if (!la) return '';   // premier numéro
  const v = ici.join('.'), m = la.join('.'), s = suivantes(la);
  if (v === m) return change ? `Le site change, mais son numéro est encore ${m}. Passez ${F} à ${s[0]} (corrections seulement), ${s[1]} (nouveauté) ou ${s[2]} (site refait).` : '';
  return s.includes(v) ? '' : `Le site est à ${v}, alors que main est à ${m}. Réunissez la branche avec main, puis passez ${F} à ${s[0]}, ${s[1]} ou ${s[2]}.`;
}
if (process.argv[1]?.endsWith('version.mjs')) {
  const visee = process.argv[2] || 'origin/main', R = new URL('../', import.meta.url).pathname, git = (...a) => execFileSync('git', ['-C', R, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  let la = null; try { la = lue(git('show', `${visee}:${F}`)); } catch {}
  const ici = lue(readFileSync(R + F, 'utf8')); if (!ici) { console.error('Numéro du site introuvable.'); process.exit(2); }
  const p = juger(touche(git('diff', '--name-only', '--no-renames', visee).split('\n').filter(Boolean)), ici, la);
  if (p) { console.error(p); process.exit(1); }
  console.log(`Site ${ici.join('.')}${la ? `, main est à ${la.join('.')}` : ', premier numéro'} : bon.`);
}
