// La liste des IA du site suit le catalogue de l'application. C'est outils/app.mjs qui va le chercher.
// Le nom, l'éditeur, le logo, la taille et l'ordre viennent du catalogue. La phrase de chaque IA est écrite à la main
// dans la page : elle est gardée. Une IA nouvelle reçoit la phrase du catalogue, à relire et à traduire.
const NOMBRES = ['Zéro', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze', 'Treize', 'Quatorze', 'Quinze', 'Seize', 'Dix-sept', 'Dix-huit', 'Dix-neuf', 'Vingt'];
const go = mo => (mo / 1000).toFixed(1).replace('.', ',') + '\u00a0Go';

/** Rend la page avec la liste, le nombre d'IA et les tailles tirés du catalogue. */
export function aJour(html, CATALOGUE, famille) {
  const l = [...CATALOGUE].sort((a, b) => a.mo - b.mo), max = l.at(-1).mo, nombre = String(NOMBRES[l.length] || l.length);
  const phrases = Object.fromEntries([...html.matchAll(/<b>([^<]+)<small>[^<]*<\/small><\/b><span>([\s\S]*?)<\/span><i /g)].map(m => [m[1], m[2]]));
  const liste = l.map(m => `      <li><img src="img/ia/${famille(m.n)}.svg" alt=""><b>${m.n}<small>${m.e}</small></b><span>${phrases[m.n] ?? `<strong>${m.t}</strong> ${m.p || ''}`.trim()}</span><i style="--t:${(m.mo / max * 100).toFixed(1)}%"></i><em>${go(m.mo)}</em></li>`).join('\n');
  return html
    .replace(/(<ul class="ia">\n)[\s\S]*?(\n    <\/ul>)/, (_, a, b) => a + liste + b)
    .replace(/<h2>[^<]* IA open source\. Laquelle pour vous\s\?<\/h2>/, `<h2>${nombre} IA open source. Laquelle pour vous\u00a0?</h2>`)
    .replace(/<summary>Voir les [^<]* IA<\/summary>/, `<summary>Voir les ${nombre.toLowerCase()} IA</summary>`)
    // L'IA conseillée pour chaque appareil : leur choix est écrit dans la page, leur taille vient du catalogue.
    .replace(/(<p class="nom">.*?<b>)([^<]+)(<\/b><em>)[^<]*/g, (_, a, n, b) => { const m = l.find(m => m.n === n); if (!m) throw new Error(n + ' n’est plus dans le catalogue : choisissez une autre IA dans site/index.html'); return a + n + b + go(m.mo); });
}
