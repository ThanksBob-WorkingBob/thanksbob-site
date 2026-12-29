// Reprend de l'application ce que le site lui emprunte : Bob, le logo, les logos et la liste des IA.
//   npm run app             prend la dernière version, puis refait les pages traduites
//   npm run app -- --voir   dit seulement ce qui a changé, sans rien écrire
// L'application vit dans le dépôt ThanksBob-WorkingBob/workingbob-appPC, public. Pour lire une copie déjà là : APP=../thanksbob npm run app
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { aJour } from './ias.mjs';

const R = new URL('..', import.meta.url).pathname, SITE = R + 'site/', voir = process.argv.includes('--voir');
// Les fichiers du site qui viennent de l'application, au même endroit que dans son dossier docs/. Tout le reste est au site.
const COMMUNS = ['enseigne.css', 'favicon.ico', 'apple-touch-180.png', 'js/bob.js', 'js/enseigne.js', 'js/images.js', 'img/combat.webm', 'img/web-192.png', 'img/apps/apple.svg',
  ...['polices', 'img/ia'].flatMap(d => readdirSync(SITE + d).map(f => `${d}/${f}`)),
  ...readdirSync(SITE + 'img').filter(f => /^bob(-|\.)|^guerrier(-(corps|pieces|visages|sabre))?\.webp$|^working-bob-(180|192|onglet)\./.test(f)).map(f => 'img/' + f)];

let app = process.env.APP && resolve(process.env.APP), tmp;
try {
  if (!app) {
    app = tmp = mkdtempSync(join(tmpdir(), 'app-')); const git = (...a) => execFileSync('git', a, { stdio: ['ignore', 'ignore', 'inherit'] });
    git('clone', '-q', '--depth=1', '--filter=blob:none', '--sparse', 'https://github.com/ThanksBob-WorkingBob/workingbob-appPC', app);
    git('-C', app, 'sparse-checkout', 'set', 'docs/js', 'docs/img', 'docs/polices');
  }
  const change = [], ecrire = (f, d) => { change.push(f); if (!voir) writeFileSync(SITE + f, d); };
  const { CATALOGUE, famille } = await import(pathToFileURL(join(app, 'docs/js/modeles.js')));
  for (const m of CATALOGUE) { const f = `img/ia/${famille(m.n)}.svg`; if (!COMMUNS.includes(f)) COMMUNS.push(f); }   // le logo d'une IA nouvelle
  for (const f of COMMUNS) {
    const la = join(app, 'docs', f); if (!existsSync(la)) { console.log(`::warning::${f} n'existe plus dans l'application : le site garde le sien.`); continue; }
    const d = readFileSync(la); if (!existsSync(SITE + f) || !d.equals(readFileSync(SITE + f))) ecrire(f, d);
  }
  const page = readFileSync(SITE + 'index.html', 'utf8'), neuve = aJour(page, CATALOGUE, famille); if (neuve !== page) ecrire('index.html', neuve);
  if (!change.length) console.log('Le site est à jour avec l’application.');
  else if (voir) console.log(`::notice::L'application a changé (${change.join(', ')}). Pour le site : npm run app`);
  else { console.log('Repris de l’application : ' + change.join(', ') + '\nRelisez, montez le numéro du site, puis : npm test'); execFileSync('node', [R + 'outils/langues.mjs'], { stdio: 'inherit' }); }
} finally { if (tmp) rmSync(tmp, { recursive: true, force: true }); }
