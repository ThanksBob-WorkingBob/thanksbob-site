// Le site dans un vrai navigateur : npm run essai. Rien ne sort de la machine : toute adresse extérieure est coupée.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = new URL('../site/', import.meta.url).pathname, PORT = 8772, ICI = `http://127.0.0.1:${PORT}/`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.webm': 'video/webm' };
// Sert le dossier site/ comme GitHub Pages : /a-propos sert a-propos.html.
const serveur = http.createServer(async (q, r) => {
  let c = normalize(decodeURIComponent(new URL(q.url, ICI).pathname)); if (c.endsWith('/')) c += 'index.html'; else if (!extname(c)) c += '.html';
  try { const o = await readFile(join(SITE, c)); r.writeHead(200, { 'Content-Type': TYPES[extname(c)] || 'application/octet-stream' }); r.end(o); } catch { r.writeHead(404); r.end('Introuvable'); }
});
await new Promise(ok => serveur.listen(PORT, '127.0.0.1', ok));
const nav = await chromium.launch(), pause = ms => new Promise(r => setTimeout(r, ms)), LANGUES = ['', 'en/', 'es/', 'de/', 'ja/', 'ko/'], PAGES = ['', 'abonnements', 'workingbob', 'a-propos'];
let rates = 0;

async function ouvrir({ tel, page = '', routes } = {}) {
  const ctx = await nav.newContext({ viewport: tel ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: !!tel, hasTouch: !!tel, serviceWorkers: 'block', locale: 'fr-FR' }), soucis = [];
  await ctx.route(u => new URL(u).hostname !== '127.0.0.1', r => r.abort()); if (routes) await routes(ctx);
  const p = await ctx.newPage(); p.on('pageerror', e => soucis.push('erreur : ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|GL Driver/.test(m.text())) soucis.push('console : ' + m.text().slice(0, 300)); });
  p.on('response', r => { if (r.status() >= 400) soucis.push(r.status() + ' ' + r.url()); });
  await p.goto(ICI + page); await p.waitForSelector('main h1');
  return { ctx, p, soucis };
}
async function etape(nom, f) {
  const t = Date.now(); try { await f(); console.log(`ok   ${nom} (${((Date.now() - t) / 1000).toFixed(0)} s)`); }
  catch (e) { rates++; console.log('RATÉ ' + nom + '\n     ' + String(e.message).split('\n').slice(0, 6).join('\n     ')); }
}

await etape('rien ne passe devant le menu ouvert, sur téléphone et sur ordinateur', async () => {
  await Promise.all([1, 0].map(async tel => { for (const page of PAGES) {
    const { p, ctx, soucis } = await ouvrir({ tel, page });
    await p.locator('.menu summary:visible').click(); await pause(200);
    const caches = await p.evaluate(() => [...document.querySelectorAll('.menu[open] nav a')].filter(a => {
      a.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = a.getBoundingClientRect();
      return [.1, .5, .9].some(x => a !== document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)?.closest('a'));
    }).map(a => a.textContent));
    assert.deepEqual(caches, [], `${page || 'accueil'}, ${tel ? 'téléphone' : 'ordinateur'} : liens recouverts`);
    assert.deepEqual(soucis, []); await ctx.close();
  } }));
});
await etape('sans activité, le guerrier combat le code ; un geste ou un appui le ramène aussitôt', async () => {
  await Promise.all([0, 1].map(async tel => {
    const { p, ctx, soucis } = await ouvrir({ tel, page: 'workingbob' });
    await p.waitForSelector('#arme.joue canvas.bob', { timeout: 60000 }); await p.waitForFunction(() => !document.querySelector('.epique'), null, { timeout: 60000 });
    await p.evaluate(async () => (await import('./js/bob.js')).dormirApres(500));
    await p.waitForFunction(() => document.querySelector('canvas.combat')?.style.opacity === '1', null, { timeout: 30000 }); await pause(2500);
    if (process.env.PHOTOS) await p.screenshot({ path: join(process.env.PHOTOS, `combat-${tel ? 'tel' : 'ordi'}.png`) });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse');
    await p.evaluate(async () => (await import('./js/bob.js')).dormirApres(60000));
    if (tel) await p.touchscreen.tap(20, 500); else { await p.mouse.move(200, 300); await p.mouse.move(240, 330); }
    await p.waitForFunction(() => !document.querySelector('canvas.combat'), null, { timeout: 10000 });
    assert.deepEqual(soucis, []); await ctx.close();
  }));
});
await etape('Bob et le logo passent de Thanks Bob à Working Bob et retour, sans coupure et sans rejouer sur place', async () => {
  await Promise.all([false, true].map(async tel => {
    const { p, ctx, soucis } = await ouvrir({ tel, page: '' });
    const nom = () => p.locator('.marque .enseigne').getAttribute('aria-label'), place = () => p.evaluate(() => { const r = document.querySelector('#arme').getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round); });
    const bouche = () => p.locator('.marque .bouche').getAttribute('d');
    const joue = () => p.waitForSelector('.epique'), fini = () => p.waitForFunction(() => !document.querySelector('.epique'), null, { timeout: 60000 }), opaque = s => p.evaluate(s => getComputedStyle(document.querySelector(s)).opacity, s);
    const accueil = await place();
    const aller = async () => { if (tel) await p.locator('.menu summary').first().click(); await p.locator('header a[href$="workingbob"]:visible').first().click(); await p.waitForURL(/workingbob/); };
    await aller(); await joue(); assert.equal(await nom(), 'Thanks Bob', 'la page s’ouvre sur le logo que l’on quitte'); assert.deepEqual(await place(), accueil, 'Bob ne bouge pas d’une page à l’autre');
    await fini(); assert.equal(await nom(), 'Working Bob'); assert.equal(await bouche(), 'M104 190Q128 190 152 190', 'la bouche du logo devient droite'); assert.equal(await opaque('#arme canvas.bob'), '1', 'le Bob vivant a pris la place');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse');
    // Rechargée, la page ne rejoue rien. Il faut la quitter et y revenir.
    await p.reload(); await p.waitForSelector('#arme.joue canvas.bob'); await pause(300); assert.equal(await p.locator('.epique').count(), 0); assert.equal(await nom(), 'Working Bob');
    await p.locator('header .marque').click(); await joue(); assert.equal(await nom(), 'Working Bob'); await fini(); assert.equal(await nom(), 'Thanks Bob'); assert.equal(await bouche(), 'M94 152Q128 196 162 152', 'et sourit de nouveau'); await p.waitForSelector('#arme.joue');
    await aller(); await joue();
    await p.emulateMedia({ reducedMotion: 'reduce' }); await p.goto(ICI + ''); await p.goto(ICI + 'workingbob'); await p.waitForSelector('.marque .enseigne');
    assert.equal(await nom(), 'Working Bob'); await p.waitForSelector('#arme.joue canvas.guerrier'); assert.equal(await p.locator('.epique').count(), 0);
    assert.deepEqual(soucis, []); await ctx.close();
  }));
});

await etape('les mascottes ne se chatouillent pas, c’est réservé à l’application, et elles s’endorment', async () => {
  // Le nombre de points qui changent dans le visage, d'une prise à l'autre.
  const visage = (p, b) => p.evaluate(b => { const c = document.querySelector(b + ' canvas.bob'), n = c.width; return [...c.getContext('2d').getImageData(n * .3, n * .38, n * .4, n * .3).data]; }, b);
  const ecart = (a, b) => a.reduce((s, x, i) => s + (Math.abs(x - b[i]) > 60 ? 1 : 0), 0) / a.length;
  await Promise.all([false, true].map(async tel => {
    const { p, ctx, soucis } = await ouvrir({ tel, page: '' });
    for (const b of ['#arme', '.mascotte']) {
      await p.locator(b).scrollIntoViewIfNeeded(); await p.waitForSelector(b + '.joue'); await pause(600);
      // Sans animations, Bob ne bouge que s'il rit : l'écart ne mesure que le rire.
      await p.emulateMedia({ reducedMotion: 'reduce' }); await pause(700);
      const r = await p.locator(b).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * .6;
      const toucheBob = async () => { const avant = await visage(p, b); if (tel) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await pause(400); return ecart(avant, await visage(p, b)); };
      const permettre = oui => p.evaluate(oui => import('/js/bob.js').then(m => m.chatouilleSi(() => oui)), oui);
      const calme = await toucheBob(); assert.ok(calme < .005, `${b} réagit au toucher (${calme})`);
      await permettre(true); const rire = await toucheBob(); assert.ok(rire > .01, `l'essai ne sait pas voir un rire (${rire})`); await permettre(false); await pause(1500);
      if (process.env.MESURES) console.log(tel ? 'téléphone' : 'ordinateur', b, calme, rire);
      await p.emulateMedia({ reducedMotion: 'no-preference' });
    }
    // Vingt secondes sans geste, sans les attendre vraiment.
    await p.evaluate(() => import('/js/bob.js').then(m => m.dormirApres(300))); await pause(300);
    const eveille = await visage(p, '.mascotte'); await pause(2500); assert.ok(ecart(eveille, await visage(p, '.mascotte')) > .003, 'il ne dort pas');
    assert.deepEqual(soucis, []); await ctx.close();
  }));
});

await etape('rien ne dépasse, dans chaque langue et sur chaque largeur', async () => {
  const mal = [], file = [360, 390, 768, 1024, 1401, 1440].flatMap(w => LANGUES.flatMap(l => PAGES.map(pg => [w, l + pg]))), n = file.length;
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; x = file.shift();) {
    const [w, page] = x, ctx = await nav.newContext({ viewport: { width: w, height: 844 }, isMobile: w < 400, hasTouch: w < 400, locale: 'fr-FR', reducedMotion: 'reduce' }), p = await ctx.newPage();
    await ctx.route(u => new URL(u).hostname !== '127.0.0.1', r => r.abort()); await p.goto(ICI + page); await pause(150);
    const [l, i] = await p.evaluate(() => { for (const d of document.querySelectorAll('.toutes')) d.open = true; return [document.documentElement.scrollWidth, innerWidth]; });
    if (l > w || i !== w) mal.push(`${page || 'accueil'} en ${w} : ${l}`); await ctx.close();
  } }));
  assert.equal(n, 144); assert.deepEqual(mal, []);
});
await etape('le numéro à télécharger : une seule version, ou une par application', async () => {
  for (const [tag, tb, wb] of [['v2.4.0', '2.4.0', '2.4.0'], ['v2.4.4-wb3.0.0', '2.4.4', '3.0.0']]) for (const [page, v] of [['', tb], ['workingbob', wb]]) {
    const { p, ctx, soucis } = await ouvrir({ page, routes: c => c.route('https://api.github.com/**', r => r.fulfill({ json: { tag_name: tag, body: 'Fichier Mac : version 2.0.0.' }, headers: { 'Access-Control-Allow-Origin': '*' } })) });
    const lu = os => p.locator(`[data-os=${os}] .ver`).first().innerText();
    await p.waitForSelector('[data-os=win] .ver:not([hidden])'); assert.match(await lu('win'), new RegExp(v + '$'), page); assert.match(await lu('mac'), /2\.0\.0$/); assert.deepEqual(soucis, []); await ctx.close();
  }
});
await etape('télécharger : l’installeur et l’application web dans la langue de la page', async () => {
  const noms = ['ThanksBob', 'WorkingBob'].flatMap(a => ['Windows.exe', 'Linux.deb'].flatMap(f => ['', '-fr', '-en', '-ja'].map(l => `${a}-${f.replace('.', l + '.')}`)));
  for (const [page, l, app, neuf] of [['', 'fr', 'ThanksBob', 1], ['en/', 'en', 'ThanksBob', 1], ['ja/workingbob', 'ja', 'WorkingBob', 1], ['en/', 'en', 'ThanksBob', 0]]) {
    const { p, ctx, soucis } = await ouvrir({ page, routes: c => c.route('https://api.github.com/**', r => r.fulfill({ json: { tag_name: 'v2.7.0-wb4.4.0', body: '', assets: neuf ? noms.map(name => ({ name })) : [] }, headers: { 'Access-Control-Allow-Origin': '*' } })) });
    await p.waitForSelector('[data-os=win] .ver:not([hidden])'); const vers = os => p.locator(`[data-os=${os}] a`).first().getAttribute('href').then(h => h.split('/').pop()), s = neuf ? '-' + l : '';
    assert.deepEqual([await vers('win'), await vers('linux'), await vers('mac')], [`${app}-Windows${s}.exe`, `${app}-Linux${s}.deb`, 'ThanksBob-Mac.dmg']);
    assert.deepEqual(await p.$$eval('a[href^="https://app.thanksbob.app/"]', a => [...new Set(a.map(x => x.search))]), page.includes('workingbob') && !await p.$('a[href^="https://app.thanksbob.app/"]') ? [] : ['?langue=' + l]); assert.deepEqual(soucis, []); await ctx.close();
  }
});
await etape('anciennes adresses : /site/… et les pages inconnues mènent au bon endroit', async () => {
  const f = await readFile(SITE + 'ailleurs.js', 'utf8'), va = (pathname, search = '') => { let u; new Function('location', f)({ pathname, search, hash: '', replace: x => { u = x; } }); return u; };
  assert.equal(va('/site/workingbob.html'), '/workingbob.html'); assert.equal(va('/site/'), '/'); assert.equal(va('/rien'), '/'); assert.equal(va('/admin/x'), 'https://app.thanksbob.app/admin/');
});

await nav.close(); serveur.close();
console.log(rates ? `\n${rates} essai(s) raté(s)` : '\nTous les essais passent.');
process.exit(rates ? 1 : 0);
