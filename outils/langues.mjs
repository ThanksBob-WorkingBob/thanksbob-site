// Fabrique le site dans chaque langue à partir des pages françaises site/*.html et de traductions/<langue>.json.
// node outils/langues.mjs            écrit site/en/, es/, de/, ja/, ko/
// node outils/langues.mjs textes     liste les textes à traduire
// À relancer après chaque changement des pages françaises.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const R = new URL('..', import.meta.url).pathname, D = R + 'site/', BASE = 'https://thanksbob.app/';
const PAGES = ['index.html', 'abonnements.html', 'workingbob.html', 'workingbob-coder.html', 'workingbob-ia.html', 'workingbob-couts.html', 'workingbob-securite.html', 'workingbob-questions.html', 'workingbob-nouveautes.html', 'workingbob-a-propos.html', 'workingbob-debit.html', 'workingbob-test.html', 'workingbob-lenteur.html', 'a-propos.html', 'questions.html'], LANGUES = { fr: ['Français', 'fr_FR'], en: ['English', 'en_US'], es: ['Español', 'es_ES'], de: ['Deutsch', 'de_DE'], ja: ['日本語', 'ja_JP'], ko: ['한국어', 'ko_KR'] };

/** Remplace chaque texte visible par f(texte). Les noms propres et les nombres reviennent tels quels s'ils ne sont pas traduits. */
function parcourir(html, f) {
  const [, tete, corps] = /^([\s\S]*?<title>)([\s\S]*)$/.exec(html), g = t => t.trim() ? t.replace(/^(\s*)([\s\S]*?)(\s*)$/, (m, a, b, c) => a + f(b) + c) : t;
  return tete + corps.split(/(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<nav class="langues[\s\S]*?<\/nav>|<[^>]+>)/).map((x, i) => i % 2 ? x.startsWith('<script') || x.startsWith('<nav class="langues') ? x : x.replace(/( alt| aria-label|name="description" content|title" content|:description" content|itemprop="description" content)="([^"]+)"/g, (m, a, t) => `${a}="${f(t)}"`) : g(x)).join('');
}
export const textes = () => { const l = new Set(); for (const p of PAGES) parcourir(readFileSync(D + p, 'utf8'), t => { l.add(t); return t; }); return [...l].filter(t => /[A-Za-zÀ-ÿ]{2}/.test(t)); };

/** Rend les pages de chaque langue ({ chemin: page }) et les textes sans traduction. Un essai vérifie que site/ est à jour. */
export function fabriquer() {
 const pages = {}, oublis = [];
 for (const l of Object.keys(LANGUES)) {
  const d = l === 'fr' ? {} : JSON.parse(readFileSync(`${R}traductions/${l}.json`, 'utf8')), manque = new Set();
  for (const p of PAGES) {
    let h = readFileSync(D + p, 'utf8');
    const fin = p === 'index.html' ? '' : p.replace('.html', ''), adresse = x => BASE + (x === 'fr' ? '' : x + '/') + fin;
    // Liens entre les langues, réécrits à chaque fois.
    h = h.replace(/<link rel="canonical"[^>]*>(\n<link rel="alternate"[^>]*>)*/, `<link rel="canonical" href="${adresse(l)}">\n` + [...Object.keys(LANGUES), 'x-default'].map(x => `<link rel="alternate" hreflang="${x}" href="${adresse(x === 'x-default' ? 'en' : x)}">`).join('\n'))
      .replace(/(property="og:locale" content=")[^"]+/, `$1${LANGUES[l][1]}`).replace(/(property="og:url" content=")[^"]+/, `$1${adresse(l)}`).replace(/(<main[^>]*>\n.*itemprop="url" href=")[^"]+/, `$1${adresse(l)}`)
      .replace(/(<nav class="langues[^>]*>)[\s\S]*?<\/nav>/g, (m, a) => a + Object.entries(LANGUES).map(([k, [n]]) => `<a href="${l === 'fr' ? k === 'fr' ? './' : k + '/' : k === 'fr' ? '../' : `../${k}/`}${fin}" lang="${k}" hreflang="${k}"${k === l ? ' aria-current="true"' : ''}>${n}</a>`).join('') + '</nav>')
      .replace(/(<b class="ici">)[^<]*/g, `$1${LANGUES[l][0]}`);
    if (l !== 'fr') {
      const langues = []; h = h.replace(/<nav class="langues[\s\S]*?<\/nav>/g, m => `<nav class="langues" n="${langues.push(m) - 1}"></nav>`);
      h = parcourir(h, t => d[t] ?? (/^\d+,\d\d\s€$/.test(t) ? ['es', 'de'].includes(l) ? t : '€' + t.slice(0, -2).replace(',', '.') : (/[éèêàçù’]|[a-z]{3} [a-z]|^\d,\d Go/.test(t) && manque.add(t), t)))
        .replace('<html lang="fr">', `<html lang="${l}">`)
        .replace(/(href|src)="(img\/|polices\/|site\.css|site\.js|guerrier\.js|passage\.js|demo\.js|enseigne\.css|outfit\.woff2|favicon\.ico|apple-touch-180\.png)/g, '$1="../$2')
        .replace('\n<script src="langue.js?3"></script>', '')
        .replace(/href="(confidentialite)"/g, 'href="../$1" hreflang="fr"')   // page en français seulement
        .replace(/(["/])((?:iphone|mac|workingbob|partage)-[a-z]+)\.(webp|webm|mp4|jpg)/g, `$1$2-${l}.$3`)
        .replace(/<nav class="langues" n="(\d)"><\/nav>/g, (m, i) => langues[i]);
    }
    pages[(l === 'fr' ? '' : l + '/') + p] = h;
  }
  if (manque.size) oublis.push(l + ' non traduit : ' + [...manque].join(' | '));
 }
 // Le plan du site pour les moteurs de recherche : l'adresse officielle de chaque page, dans chaque langue. Il suit PAGES tout seul.
 const adresses = [...Object.values(pages).map(h => /rel="canonical" href="([^"]+)"/.exec(h)[1]), BASE + 'confidentialite'];
 pages['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresses.map(a => `<url><loc>${a}</loc></url>\n`).join('')}</urlset>\n`;
 return { pages, oublis };
}

if (process.argv[2] === 'textes') console.log(textes().join('\n'));
else if (process.argv[1]?.endsWith('langues.mjs')) {
  const { pages, oublis } = fabriquer();
  for (const [f, h] of Object.entries(pages)) { mkdirSync(D + f.replace(/[^/]*$/, ''), { recursive: true }); writeFileSync(D + f, h); }
  for (const o of oublis) console.log(o);
  process.exit(oublis.length ? 1 : 0);
}
