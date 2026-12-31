// Le site dans un vrai navigateur : npm run essai. Rien ne sort de la machine : toute adresse extérieure est coupée.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = new URL('../site/', import.meta.url).pathname, PORT = 8772, ICI = `http://127.0.0.1:${PORT}/`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
// Sert le dossier site/ comme GitHub Pages : /a-propos sert a-propos.html.
const serveur = http.createServer(async (q, r) => {
  let c = normalize(decodeURIComponent(new URL(q.url, ICI).pathname)); if (c.endsWith('/')) c += 'index.html'; else if (!extname(c)) c += '.html';
  try { const o = await readFile(join(SITE, c)); r.writeHead(200, { 'Content-Type': TYPES[extname(c)] || 'application/octet-stream' }); r.end(o); } catch { r.writeHead(404); r.end('Introuvable'); }
});
await new Promise(ok => serveur.listen(PORT, '127.0.0.1', ok));
const nav = await chromium.launch(), pause = ms => new Promise(r => setTimeout(r, ms)), LANGUES = ['', 'en/', 'es/', 'de/', 'ja/', 'ko/'], PAGES = ['', 'abonnements', 'workingbob', 'workingbob-coder', 'workingbob-ia', 'workingbob-couts', 'workingbob-securite', 'workingbob-questions', 'workingbob-nouveautes', 'workingbob-a-propos', 'workingbob-debit', 'workingbob-test', 'workingbob-lenteur', 'a-propos', 'questions'];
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
await etape('Bob et le logo passent de Thanks Bob à Working Bob et retour, sans coupure et sans rejouer sur place', async () => {
  await Promise.all([false, true].map(async tel => {
    const { p, ctx, soucis } = await ouvrir({ tel, page: '' });
    const nom = () => p.locator('.marque .enseigne').getAttribute('aria-label'), place = () => p.evaluate(() => { const r = document.querySelector('#arme').getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round); });
    const bouche = () => p.locator('.marque .bouche').getAttribute('d');
    const joue = () => p.waitForSelector('.epique'), fini = () => p.waitForFunction(() => !document.querySelector('.epique'), null, { timeout: 60000 }), opaque = s => p.evaluate(s => getComputedStyle(document.querySelector(s)).opacity, s);
    const accueil = await place();
    const aller = async () => { await p.locator('.duo').click(); await p.waitForURL(/workingbob/); };
    // Au clic, les jetons ont fini d'échanger leur place avant que la page change ; la suivante s'ouvre sur le même bouton.
    const jetons = () => { const s = q => getComputedStyle(document.querySelector(q)), x = q => new DOMMatrix(s(q).transform).e; return [x('.jetons i'), x('.jetons i+i'), +(s('.jetons i').zIndex > s('.jetons i+i').zIndex), +s('.vers-qui b').opacity, +s('.vers-qui b+b').opacity].map(Math.round); };
    await p.evaluate(`{ let clic; document.querySelector('.duo').addEventListener('click', () => { clic = performance.now(); }); addEventListener('pagehide', () => sessionStorage.setItem('essai', JSON.stringify([(${jetons})(), performance.now() - clic]))); }`);
    await aller(); await joue(); const [avant, duree] = JSON.parse(await p.evaluate(() => sessionStorage.getItem('essai')));
    assert.deepEqual(avant, [22, 0, 0, 0, 1], 'la page a changé avant la fin de l’échange'); assert.ok(duree >= 340, `échange coupé (${duree} ms)`); assert.deepEqual(await p.evaluate(`(${jetons})()`), avant, 'le bouton ne bouge pas d’une page à l’autre');
    assert.equal(await nom(), 'Thanks Bob', 'la page s’ouvre sur le logo que l’on quitte'); assert.deepEqual(await place(), accueil, 'Bob ne bouge pas d’une page à l’autre');
    await fini(); assert.equal(await nom(), 'Working Bob'); assert.equal(await bouche(), 'M104 190Q128 190 152 190', 'la bouche du logo devient droite');
    assert.equal(await opaque('#arme canvas.bob'), '1', 'le Bob vivant a pris la place');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse');
    // Rechargée, la page ne rejoue rien. Il faut la quitter et y revenir.
    await p.reload(); await p.waitForSelector('#arme.joue canvas.bob'); await pause(300); assert.equal(await p.locator('.epique').count(), 0); assert.equal(await nom(), 'Working Bob');
    await p.locator('.duo').click(); await joue(); assert.equal(await nom(), 'Working Bob'); await fini(); assert.equal(await nom(), 'Thanks Bob'); assert.equal(await bouche(), 'M94 152Q128 196 162 152', 'et sourit de nouveau'); await p.waitForSelector('#arme.joue');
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
      // Sans animations, Bob ne bouge que s'il réagit au toucher.
      await p.emulateMedia({ reducedMotion: 'reduce' }); await pause(4000);   // il finit d'abord de se poser, une seule fois, environ 2,5 s plus tard
      const r = await p.locator(b).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * .6;
      const toucheBob = async () => { const avant = await visage(p, b); if (tel) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); let max = 0; for (let i = 0; i < 6 && max <= .01; i++) { await pause(250); max = Math.max(max, ecart(avant, await visage(p, b))); } return max; };   // une seconde et demie : sans animations, Bob ne se redessine que toutes les 400 ms
      assert.ok((await visage(p, b)).filter((x, i) => i % 4 === 3 && x > 200).length > 100, `${b} n’est pas dessiné`); const calme = await toucheBob(); assert.ok(calme < .005, `${b} réagit au toucher (${calme})`);
      if (process.env.MESURES) console.log(tel ? 'téléphone' : 'ordinateur', b, calme);
      await p.emulateMedia({ reducedMotion: 'no-preference' });
    }
    // Vingt secondes sans geste, sans les attendre vraiment.
    await p.evaluate(() => import('/js/bob.js').then(m => m.dormirApres(300))); await pause(300);
    const eveille = await visage(p, '.mascotte'); await pause(2500); assert.ok(ecart(eveille, await visage(p, '.mascotte')) > .003, 'il ne dort pas');
    assert.deepEqual(soucis, []); await ctx.close();
  }));
});

await etape('les pages de Working Bob : une arrivée directe depuis Thanks Bob change aussi le logo, sans erreur', async () => {
  const { p, ctx, soucis } = await ouvrir({ page: '' });
  for (const page of ['workingbob-coder', 'workingbob-securite']) { await p.goto(ICI); await p.waitForSelector('#arme.joue'); await p.goto(ICI + page); await p.waitForFunction(() => document.querySelector('.marque .enseigne')?.getAttribute('aria-label') === 'Working Bob' && !document.documentElement.matches('.arrivee,.retour')); }
  await p.locator('.duo').click(); await p.waitForURL(ICI); await p.waitForSelector('#arme.joue'); assert.deepEqual(soucis, []); await ctx.close();
});
await etape('rien ne dépasse, dans chaque langue et sur chaque largeur', async () => {
  const mal = [], file = [360, 390, 768, 1024, 1401, 1440].flatMap(w => LANGUES.flatMap(l => PAGES.map(pg => [w, l + pg]))), n = file.length;
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; x = file.shift();) {
    const [w, page] = x, ctx = await nav.newContext({ viewport: { width: w, height: 844 }, isMobile: w < 400, hasTouch: w < 400, locale: 'fr-FR', reducedMotion: 'reduce' }), p = await ctx.newPage();
    await ctx.route(u => new URL(u).hostname !== '127.0.0.1', r => r.abort()); await p.goto(ICI + page); await pause(150);
    const [l, i] = await p.evaluate(() => { for (const d of document.querySelectorAll('.toutes')) d.open = true; return [document.documentElement.scrollWidth, innerWidth]; });
    if (l > w || i !== w) mal.push(`${page || 'accueil'} en ${w} : ${l}`); await ctx.close();
  } }));
  assert.equal(n, 540); assert.deepEqual(mal, []);
});
await etape('avant la sortie : l’adresse mail part vers la liste d’attente, dans la langue de la page', async () => {
  for (const [page, l, tel] of [['', 'fr', 0], ['en/', 'en', 1]]) {
    let etat = 500; const recus = [];
    const { p, ctx, soucis } = await ouvrir({ page, tel, routes: c => c.route('https://caztpugtctkskksrxgxv.supabase.co/rest/v1/rpc/prevenir', r => { recus.push(r.request().postDataJSON()); return r.fulfill({ status: etat, headers: { 'Access-Control-Allow-Origin': '*' } }); }) });
    const vu = s => p.locator('#prevenir ' + s).isVisible(), envoyer = () => p.locator('#prevenir button').click();
    await p.fill('#mail', 'pas une adresse'); await envoyer(); await pause(200); assert.equal(recus.length, 0, 'une adresse fausse ne part pas');
    await p.fill('#mail', 'zoe@exemple.fr'); await envoyer(); await p.waitForSelector('#prevenir .rate:not([hidden])'); assert.ok(await vu('#mail'), 'après un échec, on peut réessayer'); assert.ok(!await vu('.recu'));
    etat = 204; await envoyer(); await p.waitForSelector('#prevenir .recu:not([hidden])'); assert.ok(!await vu('.rate') && !await vu('#mail'));
    assert.deepEqual(recus, Array(2).fill({ p_mail: 'zoe@exemple.fr', p_langue: l })); assert.deepEqual(soucis.filter(s => !/500/.test(s)), []); await ctx.close();
  }
});
const github = json => c => c.route('https://api.github.com/**', r => r.fulfill({ json, headers: { 'Access-Control-Allow-Origin': '*' } }));
await etape('télécharger Working Bob : le bon numéro, et l’installeur dans la langue de la page', async () => {
  const noms = ['Windows.exe', 'Linux.deb'].flatMap(f => ['', '-fr', '-en', '-ja'].map(l => `WorkingBob-${f.replace('.', l + '.')}`));
  for (const [page, l, tag, wb, neuf, meme] of [['workingbob', 'fr', 'v2.4.0', '2.4.0', 0], ['workingbob', 'fr', 'v2.4.4-wb3.0.0', '3.0.0', 1], ['ja/workingbob', 'ja', 'v2.7.0-wb4.4.0', '4.4.0', 1], ['workingbob', 'fr', 'v3.1.1-wb7.0.0', '7.0.0', 1, 1]]) {
    const { p, ctx, soucis } = await ouvrir({ page, routes: github({ tag_name: tag, body: meme ? '' : 'Fichier Mac : version 2.0.0.', assets: neuf ? noms.map(name => ({ name })) : [] }) });
    await p.waitForSelector('[data-os=win] .ver:not([hidden])'); const s = neuf ? '-' + l : '', lu = os => p.locator(`[data-os=${os}] .ver`).innerText(), va = os => p.locator(`[data-os=${os}] a`).getAttribute('href').then(h => h.split('/').pop());
    assert.match(await lu('win'), new RegExp(wb + '$')); assert.match(await lu('linux'), new RegExp(wb + '$')); assert.match(await lu('mac'), meme ? /7\.0\.0$/ : /2\.0\.0$/, 'sans mention dans la publication, le fichier Mac a le numéro de Working Bob');
    assert.deepEqual([await va('win'), await va('linux'), await va('mac')], [`WorkingBob-Windows${s}.exe`, `WorkingBob-Linux${s}.deb`, 'ThanksBob-Mac.dmg']);
    assert.equal(await p.locator('.tele .btn:not(.trait)').count(), 1, 'un seul bouton plein'); assert.deepEqual(soucis, []); await ctx.close();
  }
  const { p, ctx } = await ouvrir({ page: 'workingbob', tel: 1 }); assert.ok(await p.locator('.surtel').isVisible() && !await p.locator('.tele').isVisible(), 'sur téléphone, on invite à passer sur ordinateur'); await ctx.close();
});
await etape('la démonstration : l’essai échoue, Bob propose, on accepte ou on annule', async () => {
  await Promise.all([0, 1].map(async tel => {
    const { p, ctx, soucis } = await ouvrir({ page: 'workingbob', tel }); const clic = n => p.locator('.gestes button:visible').nth(n).click(), vu = s => p.locator('.demo ' + s).first().isVisible();
    assert.ok(!await vu('.non') && !await vu('ins')); await clic(0); assert.ok(await vu('.non')); await clic(0); await p.waitForSelector('.demo[data-pas="3"]'); assert.ok(await vu('ins') && await vu('del'));
    await clic(1); assert.ok(await vu('.non') && !await vu('ins'), 'annuler laisse le code comme avant'); await clic(0); assert.ok(!await vu('.non')); await clic(0); await clic(0); await p.waitForSelector('.demo[data-pas="3"]');
    await clic(0); assert.ok(await vu('.oui') && !await vu('.non')); assert.ok(await vu('a[href="workingbob-debit"]')); assert.deepEqual(soucis, []); await ctx.close();
  }));
});
await etape('le film : il se joue quand on le voit, se met en pause, et attend si les animations sont refusées', async () => {
  const { p, ctx, soucis } = await ouvrir({ page: 'workingbob' }); const arret = () => p.evaluate(() => document.querySelector('.film video').paused);
  assert.ok(await arret(), 'pas avant d’être à l’écran'); await p.locator('.film').scrollIntoViewIfNeeded(); await p.waitForSelector('.film video.joue'); assert.ok(!await arret());
  await p.locator('.film .pause').click(); assert.ok(await arret()); await p.locator('.film .pause').click(); await p.waitForFunction(() => !document.querySelector('.film video').paused);
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await p.locator('.film').scrollIntoViewIfNeeded(); await pause(600); assert.ok(await arret()); assert.deepEqual(soucis, []); await ctx.close();
});
await etape('Working Bob : la page passe à la nuit même si on descend avant la fin de la transformation', async () => {
  const { p, ctx, soucis } = await ouvrir({ page: 'workingbob' }); await p.evaluate(() => scrollTo({ top: 2600, behavior: 'instant' }));
  await p.waitForFunction(() => !document.documentElement.classList.contains('arrivee'), null, { timeout: 20000 });
  assert.deepEqual(soucis, []); await ctx.close();
});

await etape('quelle IA pour mon appareil : une seule réponse, et elle suit le choix', async () => {
  const { p, ctx, soucis } = await ouvrir(); const vues = () => p.$$eval('.conseils>div', l => l.filter(x => getComputedStyle(x).visibility === 'visible').map(x => x.dataset.pour));
  for (const v of ['tel', 'peu', 'moyen', 'fort']) { await p.locator(`[name=appareil][value=${v}]`).check(); assert.deepEqual(await vues(), [v]); }
  assert.deepEqual(soucis, []); await ctx.close();
});
await etape('anciennes adresses : /site/… et les pages inconnues mènent au bon endroit', async () => {
  const f = await readFile(SITE + 'ailleurs.js', 'utf8'), va = (pathname, search = '') => { let u; new Function('location', f)({ pathname, search, hash: '', replace: x => { u = x; } }); return u; };
  assert.equal(va('/site/workingbob.html'), '/workingbob.html'); assert.equal(va('/site/'), '/'); assert.equal(va('/rien'), '/'); assert.equal(va('/admin/x'), 'https://app.thanksbob.app/admin/');
});

await nav.close(); serveur.close();
console.log(rates ? `\n${rates} essai(s) raté(s)` : '\nTous les essais passent.');
process.exit(rates ? 1 : 0);
