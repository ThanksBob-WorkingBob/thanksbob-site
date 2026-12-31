// Ce que le site doit toujours respecter : npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fabriquer } from '../outils/langues.mjs';
import { juger, lue, suivantes, touche } from '../outils/version.mjs';

const SITE = new URL('../site/', import.meta.url).pathname, lire = f => readFileSync(SITE + f, 'utf8');
const TOUS = readdirSync(SITE, { recursive: true }).map(String), PAGES = TOUS.filter(f => f.endsWith('.html') && f !== '404.html');

test('chaque lien, image, style et script existe', () => {
  const manque = [], voir = (f, l) => { const u = new URL(l, 'https://thanksbob.app/' + f); if (u.origin !== 'https://thanksbob.app') return; const la = join(SITE, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : ''); if (!existsSync(la) && !existsSync(la + '.html')) manque.push(f + ' : ' + l); };   // /a-propos sert a-propos.html
  for (const f of TOUS.filter(f => /\.(html|css|js)$/.test(f))) {
    const t = lire(f);
    if (f.endsWith('.html')) for (const m of t.matchAll(/(?:href|src|content)="((?:https:\/\/thanksbob\.app\/)?[^"#]+)(?:#[^"]*)?"/g)) { if (m[0].startsWith('content') && !m[1].startsWith('https:')) continue; voir(f, m[1]); }
    if (f.endsWith('.css')) for (const m of t.matchAll(/url\(["']?([^"')]+)["']?\)/g)) if (!/^(data:|#)/.test(m[1])) voir(f, m[1]);
    if (f.endsWith('.js')) for (const m of t.matchAll(/(?:from |import\()'(\.[^']+)'/g)) voir(f, m[1]);
  }
  assert.deepEqual(manque, []);
});
test('les adresses internes sont écrites sans « .html »', () => { for (const f of PAGES) assert.doesNotMatch(lire(f), /href="(?!https?:)[^"]*\.html/, f); });
test('aucun script ni gestionnaire écrit dans les pages', () => {
  assert.ok(PAGES.length >= 26);
  for (const f of PAGES) { assert.match(lire(f), /http-equiv="Content-Security-Policy"/, f + ' n’a pas de politique de sécurité'); assert.doesNotMatch(lire(f), /<script(?![^>]*\bsrc=)[^>]*>|\son[a-z]+="/i, f); }
});
test('les pages des autres langues sont à jour et entièrement traduites', () => {
  const { pages, oublis } = fabriquer();
  assert.deepEqual(oublis, [], 'ajoutez ces textes à traductions/<langue>.json');
  for (const [f, h] of Object.entries(pages)) assert.equal(lire(f), h, f + ' n’est pas à jour : lancez npm run langues');
});
test('moteurs de recherche : le plan du site est annoncé, et chaque adresse existe', () => {
  assert.match(lire('robots.txt'), /^Sitemap: https:\/\/thanksbob\.app\/sitemap\.xml$/m); assert.doesNotMatch(lire('robots.txt'), /Disallow: \S/);
  const l = [...lire('sitemap.xml').matchAll(/<loc>https:\/\/thanksbob\.app\/([^<]*)<\/loc>/g)].map(m => m[1]); assert.ok(l.length >= 49); assert.equal(new Set(l).size, l.length);
  for (const a of l) { const f = !a || a.endsWith('/') ? a + 'index.html' : a + '.html'; assert.ok(existsSync(SITE + f), a); assert.ok(!/noindex/.test(lire(f)), a); }
});
test('mentions légales : pas de lien vers la page tant qu’elle est à compléter', () => {
  if (!lire('mentions-legales.html').includes('À COMPLÉTER')) return;
  for (const f of PAGES) if (f !== 'mentions-legales.html') assert.ok(!lire(f).includes('mentions-legales'), f + ' renvoie vers une page encore à compléter');
});
test('abonnement : tant qu’il est fermé dans l’application, le site l’annonce et ne vend rien', () => {
  const h = lire('abonnements.html'); assert.match(h, /Bientôt disponible/);
  assert.doesNotMatch(h, /href="[^"]*(stripe|checkout)|S’abonner<\/a>|data-a="abo/i, 'la page propose un achat alors que l’abonnement est fermé');
});
test('Working Bob se télécharge ; Thanks Bob n’est pas sorti et propose seulement d’être prévenu', () => {
  for (const f of PAGES) {
    const h = lire(f), wb = /(^|\/)workingbob/.test(f); assert.doesNotMatch(h, /href="[^"]*(app\.thanksbob\.app|thanksbob:)/, f);
    if (!/confidentialite|mentions/.test(f)) { assert.match(h, wb ? /#telecharger"/ : /#prevenir"/, f); assert.doesNotMatch(h, wb ? /#prevenir"/ : /#telecharger"/, f); }
    assert.deepEqual([...h.matchAll(/\/releases\/latest\/download\/([^"]+)/g)].map(m => m[1]), /(^|\/)workingbob\.html$/.test(f) ? ['WorkingBob-Windows.exe', 'ThanksBob-Mac.dmg', 'WorkingBob-Linux.deb'] : [], f);
  }
});
test('nouveautés : la page dit ce que contient chaque version, la plus récente en premier', () => {
  const h = lire('workingbob-nouveautes.html'), l = [...h.matchAll(/class="num">(?:(\d+)\.(\d+)|Version (\d+))</g)].map(m => (m[1] ?? m[3]) * 100 + +(m[2] ?? 0)); assert.ok(l.length >= 5); assert.deepEqual(l, [...new Set(l)].sort((a, b) => b - a));
  for (const x of h.split('class="num">').slice(1)) assert.match(x, /^[^]*?<ul>(<li>(<svg.*?<\/svg>)?[^<]+<\/li>)+<\/ul>/, x.slice(0, 5));
  const v = [...h.matchAll(/name="version" value="([^"]+)"/g)].map(m => m[1]), css = lire('site.css'); assert.ok(v.length);
  for (const n of v) assert.ok(h.includes(`data-v="${n}"`) && css.includes(`[value="${n}"]:checked) [data-v="${n}"]`), `le bouton ${n} n’ouvre rien`);
});
test('image de partage : celle de Working Bob sur ses pages, dans leur langue', () => {
  for (const f of PAGES) { const l = /^(..)\//.exec(f)?.[1], m = /property="og:image" content="[^"]*\/([^"/]+)"/.exec(lire(f)); if (m) assert.equal(m[1], /(^|\/)workingbob/.test(f) ? `partage-workingbob${l ? '-' + l : ''}.jpg` : 'partage.png', f); }
});
test('pas de lien vers les dépôts', () => {
  for (const f of PAGES) assert.doesNotMatch(lire(f).replace(/github\.com\/ThanksBob-WorkingBob\/workingbob-appPC\/(releases\/|blob\/main\/CONNEXIONS\.md)[^"]*/g, ''), /github\.com\/(mcofirty|ThanksBob-WorkingBob)/i, f);   // téléchargements, et l'aide pour relier Google ou Microsoft
});
test('polices : chaque police servie a sa licence à côté', () => { assert.ok(existsSync(SITE + 'polices/OFL-atkinson.txt') && existsSync(SITE + 'OFL-outfit.txt')); });
test('numéro de version A.B.C', () => {
  assert.deepEqual(lue(lire('version.json'))?.length, 3); assert.deepEqual(suivantes([1, 2, 3]), ['1.2.4', '1.3.0', '2.0.0']);
  assert.ok(touche(['site/index.html']) && touche(['traductions/en.json']) && !touche(['site/version.json', 'README.md', 'outils/app.mjs']));
  const j = (...a) => !juger(...a);
  assert.ok(j(false, [1, 0, 0], [1, 0, 0])); assert.ok(!j(true, [1, 0, 0], [1, 0, 0]), 'un changement le fait avancer'); assert.ok(j(true, [1, 1, 0], [1, 0, 4]));
  assert.ok(!j(true, [1, 2, 0], [1, 0, 4]), 'un seul pas'); assert.ok(!j(false, [0, 9, 0], [1, 0, 0]), 'jamais en arrière'); assert.ok(j(true, [1, 0, 0], null), 'premier numéro');
});
