// Bob, la mascotte : rendu en 3D dans Blender (dossier bob3d), en couches que la carte graphique anime en douceur.
// États : (rien) repos, think réflexion (l'étoile sur son ventre s'allume), listen écoute, salut accueil, invite montre du bras ce qui est en dessous.
// De lui-même : un clin d'œil de temps en temps, il s'endort quand rien ne bouge et sursaute au réveil (Thanks Bob). feter() le fait sauter de joie.
// Working Bob : le même Bob en guerrier (html.terminal, ou la classe « guerrier » sur le site), avec les mêmes mouvements.
// Quand rien ne bouge, le guerrier ne dort pas : il dégaine son katana et tranche le code qui arrive sur lui (bob3d/combat.py). La souris bouge, un clic, une touche : il rengaine aussitôt.
// Quand on le touche, il rit et se tortille, comme sous des chatouilles.
const VS = 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 p;uniform sampler2D s,n,Q,W;uniform float t,e,b,v,m,j,i,K,A;uniform vec2 z;uniform vec4 V;uniform float J,H;
mat2 r(float x){float c=cos(x),d=sin(x);return mat2(c,-d,d,c);}
vec2 plier(vec2 u,vec2 c,float x,float w){return mix(u,c+r(x)*(u-c),w);}
vec2 oeil(vec2 u,vec2 c,float f){vec2 d=(u-c)/vec2(.042,.047);float w=1.-smoothstep(.75,1.35,length(d));u.y=mix(u.y,c.y+(u.y-c.y)/max(f,.09),w);return u;}
// Pièces détachées (img/bob-pieces.webp), deux carrés de 0,32 : 0 le bras droit, 1 le visage qui rit. o : coin du carré. g : marge vide du bras, coupée pour que le visage voisin ne déborde pas.
vec4 piece(vec2 u,vec2 o,float i){vec2 d=(u-o)/.32;float g=mix(.06,.004,i);vec2 b=step(vec2(g),d)*step(d,vec2(1.-g));return texture2D(n,vec2((clamp(d.x,.004,.996)+i)/2.,d.y))*b.x*b.y;}
vec4 bras(vec2 u,float x){vec2 v=vec2(.7318,.5573);return piece(v+r(x)*(u-v)/(1.+.12*i),vec2(.60,.37),0.);}
// Visages (img/bob-visages.webp) : 0 endormi, 1 surpris, 2 clin d'œil, 3 pensif. V dit combien de chacun, J la joie, H la hauteur du saut.
vec4 mine(vec2 u,vec2 q){vec2 d=clamp((u-vec2(.335,.30))/.32,.004,.996);return texture2D(Q,(d+q)/2.);}
vec4 corps(vec2 u){vec2 d=(u-vec2(0.,-.05))/1.05;vec2 k=step(vec2(0.),d)*step(d,vec2(1.));return texture2D(s,d)*k.x*k.y;}
void main(){
 vec2 u=(p-vec2(.5,.965))/.86+vec2(.5,.955);
 u.y+=max(H,0.);                                           // saut de joie : il s'étire en l'air, s'écrase en retombant
 u=vec2(.46+(u.x-.46)*(1.+H*.5),.95+(u.y-.95)*(1.-H*.5));
 float h=clamp(.95-u.y,0.,1.);
 float q=A*(sin(t*1.9)*.012*(1.-V.x)+sin(t*1.1)*.022*V.x);                                 // respiration
 u=vec2(.46+(u.x-.46)*(1.+q),.95+(u.y-.95)*(1.-q));
 // chatouilles : petits sauts de rire, tortillement, et le corps fuit le doigt en se creusant dessous
 float s1=sin(t*27.),s2=sin(t*13.5+.6);
 u=vec2(.46+(u.x-.46)*(1.-j*s1*.018),.95+(u.y-.95)*(1.+j*(.02+s1*.022)));
 u.x-=j*(h*s2*.035+sin(h*9.-t*22.)*.007*h);
 u.x-=j*h*h*z.x*.07;
 vec2 a=u-vec2(z.x*.5+.5,z.y);
 u-=j*a*exp(-dot(a,a)*70.)*(.16+.12*s1);
 u.x-=h*h*((A*sin(t*1.15)*.022+m*sin(t*2.3)*.02)*(1.-V.x)-V.x*.055);             // balancement
 vec2 us=u;                                                // le sabre du guerrier suit le corps, pas la mèche
 float k=smoothstep(.33,.04,u.y+.18*(.62-u.x));            // mèche
 u=plier(u,vec2(.58,.27),(A*sin(t*1.7-h*2.)*.10+m*sin(t*3.1)*.05+j*sin(t*21.-h*4.)*.09)*k,k);
 float o=smoothstep(.115,.03,distance(u,vec2(.262,.31)));  // petite mèche
 u=plier(u,vec2(.255,.40),A*sin(t*2.1+1.)*.12*o,o);
 u=oeil(u,vec2(.385,.481),b);u=oeil(u,vec2(.606,.423),b);
 vec4 c=corps(u);
 if(j>.01){vec2 d=abs(u-vec2(.495,.46))/vec2(.155,.15);c=mix(c,piece(u,vec2(.335,.30),1.),smoothstep(.1,.8,j)*smoothstep(1.,.9,max(d.x,d.y)));} // rire : autre visage
 vec2 ds=abs(u-vec2(.495,.46))/vec2(.155,.15);float vi=smoothstep(1.,.9,max(ds.x,ds.y));
 if(V.x>.01)c=mix(c,mine(u,vec2(0.,0.)),V.x*vi);
 if(V.y>.01)c=mix(c,mine(u,vec2(1.,0.)),V.y*vi);
 if(V.z>.01)c=mix(c,mine(u,vec2(0.,1.)),V.z*vi);
 if(V.w>.01)c=mix(c,mine(u,vec2(1.,1.)),V.w*vi);
 // bras droit : il salue, se secoue de rire, ou se tourne vers le bas en insistant par petits coups
 float tape=max(sin(t*7.),0.)*smoothstep(-.2,.3,sin(t*1.75));
 float x=A*sin(t*1.4)*.05+v*(1.-j)*(1.-i)*sin(t*8.)*.26+j*sin(t*24.)*.20+i*(1.75+.28*tape)+V.x*1.3-V.y*.30+J*(sin(t*13.)*.24-.16);
 vec4 b1=bras(u,x);
 float om=bras(u+vec2(.013,.0),x).a+bras(u-vec2(.005,.013),x).a+bras(u+vec2(.007,-.010),x).a+bras(u+vec2(.006,.010),x).a; // ombre douce sur le corps
 c.rgb*=1.-.075*om;
 float al=b1.a+c.a*(1.-b1.a);c=vec4((b1.rgb*b1.a+c.rgb*c.a*(1.-b1.a))/max(al,.001),al);
 c.rgb*=c.a;
 if(K>.5){vec2 w=(us-vec2(0.,-.05))/1.05;vec4 l=texture2D(W,w);c+=vec4(l.rgb*l.a,l.a)*(1.-c.a);}
 // rire : les joues s'éclairent
 vec2 j1=u-vec2(.355,.529),j2=u-vec2(.652,.457);
 c.rgb=mix(c.rgb,vec3(.72,.82,1.)*c.a,j*.3*(exp(-dot(j1,j1)*700.)+exp(-dot(j2,j2)*700.)));
 vec2 d=u-vec2(.5355,.623);float l=length(d);              // étoile brodée
 float et=mix(smoothstep(.52,.72,c.r),smoothstep(.62,.80,c.b),K)*smoothstep(.085,.070,l);
 float f=e*(.62+.38*sin(t*3.4));
 float ray=exp(-abs(d.x)*120.)*exp(-abs(d.y)*15.)+exp(-abs(d.y)*120.)*exp(-abs(d.x)*15.);
 float halo=clamp(exp(-l*l*170.)*.55+exp(-l*l*32.)*.26+ray*.5,0.,1.);
 c.rgb=mix(c.rgb,mix(vec3(1.,.86,.46),vec3(.36,.52,1.),K)*c.a,halo*f*(1.-et));
 c.rgb=mix(c.rgb,mix(vec3(1.,.985,.86),vec3(.86,.92,1.),K)*c.a*(.9+.1*c.r),et*f*.85);
 c.rgb=min(c.rgb,vec3(c.a));
 gl_FragColor=c;}`;

// Le film du combat : f la scène, r « il rengaine », d le passage de l'une à l'autre. Couleurs déjà multipliées par la transparence.
const FC = `precision highp float;varying vec2 p;uniform sampler2D f,r;uniform float d;
vec4 lire(sampler2D x){vec2 u=vec2(p.x,clamp(p.y,.002,.998)*.5);float a=texture2D(x,u+vec2(0.,.5)).g;a=smoothstep(.008,.03,a)*a;return vec4(min(texture2D(x,u).rgb,vec3(a)),a);}
void main(){gl_FragColor=lire(f)*(1.-d);if(d>0.)gl_FragColor+=lire(r)*d;}`;
const mouvement = matchMedia('(prefers-reduced-motion:reduce)');
const calme = { get matches() { return mouvement.matches || document.documentElement.classList.contains('calme'); } };
const toile = document.createElement('canvas');
let N = toile.width = toile.height = 480, gl, gl2, loc, film;
const etats = new WeakMap();

const lire = f => { const x = new Image(); x.src = new URL(`../img/${f}.webp`, import.meta.url).href; return x.decode().then(() => x); };
// Les deux tenues, chargées la première fois qu'on les voit. Le sabre n'existe que chez le guerrier.
const tenues = { bob: ['corps', 'pieces', 'visages'], guerrier: ['corps', 'pieces', 'visages', 'sabre'] }, pretes = {};
async function charger(k) {
  if (k in pretes) return;
  pretes[k] = null;
  try {
    if (gl) { const l = await Promise.all(tenues[k].map(f => lire(`${k}-${f}`))); if (gl) pretes[k] = { t: l.map(texture) }; }
    if (!gl) pretes[k] = { entier: await lire(k) }; // sans carte graphique : l'image seule
  } catch (e) { console.error(e); }
}
function texture(x) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (gl2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } // net en petit
  return t;
}
{
  const o = { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false };
  gl2 = toile.getContext('webgl2', o); gl = gl2 || toile.getContext('webgl', o);
  if (gl) {
    const faire = f => { const pr = gl.createProgram();
    for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); return pr; };
    const c = faire(FC), pr = faire(FS); film = { pr: c, bob: pr, d: gl.getUniformLocation(c, 'd') };
    gl.useProgram(c); gl.uniform1i(gl.getUniformLocation(c, 'r'), 1); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    [...'snQW'].forEach((k, n) => gl.uniform1i(gl.getUniformLocation(pr, k), n));
    loc = Object.fromEntries([...'tebvmjziVJHKA'].map(k => [k, gl.getUniformLocation(pr, k)]));
    toile.addEventListener('webglcontextlost', () => { gl = null; oublier(); for (const k in pretes) { delete pretes[k]; charger(k); } });
  }
  requestAnimationFrame(image_);
}

const cil = t => { const x = t % 4.3, y = (t + 1.1) % 11.7, f = z => z < .2 ? Math.abs(z - .1) / .1 : 1; return Math.min(f(x), f(y)); };
// Sommeil, ou combat du guerrier : après une minute sans geste ni frappe. Le premier geste, même un mouvement de la souris, réveille Bob en sursaut et ramène le guerrier à sa pose normale.
let SOMMEIL = 60000;
export const dormirApres = ms => { SOMMEIL = ms; };
let geste = performance.now(), reveil = 0, fete = 0, dort = false;
let ou = ''; // le navigateur annonce parfois un mouvement alors que la souris n'a pas bougé : la page a changé dessous
const bouge = ev => {
  if (ev.type === 'pointermove') { const p = `${ev.screenX} ${ev.screenY}`; if (p === ou) return; ou = p; }
  const n = performance.now(); if (dort) { dort = false; reveil = n + 900; } geste = n;
};
for (const n of ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'touchmove']) document.addEventListener(n, bouge, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) geste = performance.now(); });
/** Bob saute de joie : une IA est prête, une réponse est finie. */
export const feter = () => { geste = performance.now(); fete = geste + 1500; dort = false; };
const zzz = (g, n, t, f, miroir) => { // de petits z montent de sa tête
  g.fillStyle = '#9db8ff'; g.textAlign = 'center';
  for (let i = 0; i < 3; i++) { const a = (t * .32 + i / 3) % 1; g.globalAlpha = f * Math.sin(Math.PI * a) * .95; g.font = `800 ${n * (.055 + .06 * a)}px "Atkinson Hyperlegible Next",sans-serif`; g.save(); g.translate(n * (.80 + .10 * a + .015 * Math.sin(a * 9)), n * (.40 - .27 * a)); if (miroir) g.scale(-1, 1); g.fillText('z', 0, 0); g.restore(); }
  g.globalAlpha = 1;
};
// Le combat (img/combat.webm, écrit par bob3d/combat.py) : les couleurs en haut de l'image, la transparence en bas. Mêmes nombres que dans combat.py.
// « debut » images où il dégaine depuis sa pose normale, « boucle » images qui tournent en rond, « suite » images du début de la boucle répétées pour passer le relais sans raccord, puis « fin » images où il rengaine.
const COMBAT = { ips: 24, debut: 22, boucle: 336, suite: 8, fin: 9, l: 640, h: 488, x0: -.42, x1: 1.74, y0: -.50 }, RELAIS = 3;
const instant = i => (i + .5) / COMBAT.ips, RENGAINE = COMBAT.debut + COMBAT.boucle + COMBAT.suite;
// v : trois lecteurs du même film. Deux se relaient pour la boucle, le troisième attend devant « il rengaine ». a : combien la scène se voit. d : combien il a rengainé.
const combat = { etat: '', a: 0, d: 0, n: 0, v: null, rate: -1e9, url: '', image: 0 }, scenes = new Map();
const pret = (v, i) => new Promise((o, n) => { v.onerror = n; v.onseeked = () => { v.onseeked = null; o(); }; v.pause(); v.currentTime = instant(i); });
async function apprendre() {
  if (combat.v) return;
  const l = combat.v = []; l.prets = false;
  try {
    const f = await fetch(new URL('../img/combat.webm', import.meta.url)); if (!f.ok) throw Error('combat.webm ' + f.status);
    combat.url = URL.createObjectURL(await f.blob());
    await Promise.all([0, COMBAT.debut + RELAIS, RENGAINE].map(async (i, k) => { const v = l[k] = document.createElement('video'); v.muted = v.playsInline = true; v.preload = 'auto'; v.src = combat.url; await new Promise((o, n) => { v.onloadeddata = o; v.onerror = n; }); await pret(v, i); }));
    l.prets = true;
  } catch (e) { console.error(e); combat.rate = performance.now(); oublier(); }
}
/** Le film quitte la mémoire. */
function oublier() { for (const v of combat.v || []) if (v) { v.onerror = null; v.removeAttribute('src'); v.load(); } if (combat.url) URL.revokeObjectURL(combat.url); Object.assign(combat, { etat: '', a: 0, d: 0, n: 0, v: null, url: '' }); }
const jouer = v => { if (v.paused) v.play().catch(() => {}); };
/** Fait avancer le combat, le même pour tous les Bob de l'écran. */
function combattre(dt, guerrier) {
  const c = combat, veut = guerrier && dort;
  if (!c.v?.prets) return;
  if (!c.etat) { if (veut) { c.etat = 'lutte'; c.a = 0; c.d = 0; } else { if (!dort && performance.now() - geste < 1000) oublier(); return; } }
  c.image++;
  const v = c.v[c.n], w = c.v[1 - c.n], fin = c.v[2];
  if (calme.matches) { if (!veut) return oublier(); c.a = 1; if (c.n === 0) c.n = 1; return; } // sans mouvement : il reste en garde
  if (c.etat === 'lutte' && !veut) { // on le dérange : il rengaine d'où qu'il soit ; s'il n'a pas encore pris son sabre, il s'efface simplement
    c.etat = 'range'; if (v.currentTime > 10 / COMBAT.ips || c.n) jouer(fin);
  }
  if (c.etat === 'lutte') {
    c.a = Math.min(1, c.a + dt / .25); const bout = (COMBAT.debut + COMBAT.boucle) / COMBAT.ips;
    if (c.a === 1 && v.currentTime < bout) jouer(v);
    if (v.currentTime >= bout + RELAIS / COMBAT.ips) jouer(w); // l'autre lecteur part de la même image, et prend la main dès qu'il avance
    if (w.currentTime > instant(COMBAT.debut + RELAIS) + .004) { c.n = 1 - c.n; pret(v, COMBAT.debut + RELAIS).catch(() => {}); }
    else if (v.currentTime > bout + (COMBAT.suite - 1) / COMBAT.ips) v.pause(); // machine lente : il patiente sur la dernière image du relais
    return;
  }
  if (fin.paused && !fin.ended) { if ((c.a -= dt / .15) <= 0) oublier(); return; }
  c.d = Math.min(1, c.d + dt / .12);
  if (c.d === 1) v.pause();
  if (fin.ended || fin.currentTime >= instant(RENGAINE + COMBAT.fin)) { if ((c.a -= dt / .10) <= 0) oublier(); }
}
/** Une image du film, avec sa transparence, sur la toile commune. */
const texturesFilm = [];
function filmer(n, h) {
  const c = combat; gl.useProgram(film.pr); gl.viewport(0, N - h, n, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  [c.v[c.n], c.d ? c.v[2] : null].forEach((v, k) => {
    gl.activeTexture(gl.TEXTURE0 + k);
    if (!texturesFilm[k]) { texturesFilm[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texturesFilm[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [q, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, w); }
    gl.bindTexture(gl.TEXTURE_2D, texturesFilm[k]);
    if (v && v.readyState > 1 && texturesFilm['vu' + k] !== c.image) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); texturesFilm['vu' + k] = c.image; } // une fois par image, même avec plusieurs Bob
  });
  gl.uniform1f(film.d, c.d); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(film.bob);
}
/** La même image sans carte graphique, calculée point par point, seulement quand elle change. */
let brouillon;
function filmerSansCarte(o, n, h) {
  const l = [combat.v[combat.n], combat.d ? combat.v[2] : null].filter(Boolean), etat = l.map(v => Math.floor(v.currentTime * COMBAT.ips)) + ' ' + combat.d + ' ' + n;
  if (o.etat === etat || l.some(v => v.readyState < 2)) return;
  o.etat = etat; brouillon ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const b = brouillon, [f, g] = l.map(v => { if (b.canvas.width !== n || b.canvas.height !== 2 * h) { b.canvas.width = n; b.canvas.height = 2 * h; } b.drawImage(v, 0, 0, n, 2 * h); return b.getImageData(0, 0, n, 2 * h).data; });
  const x = new ImageData(n, h), t = x.data, bas = t.length, d = combat.d;
  for (let i = 0; i < bas; i += 4) {
    let a = f[bas + i + 1], r = f[i], v = f[i + 1], u = f[i + 2];
    if (g) { a = a * (1 - d) + g[bas + i + 1] * d; r = r * (1 - d) + g[i] * d; v = v * (1 - d) + g[i + 1] * d; u = u * (1 - d) + g[i + 2] * d; }
    if (a < 4) continue;
    const k = 255 / a; t[i] = r * k; t[i + 1] = v * k; t[i + 2] = u * k; t[i + 3] = a;
  }
  o.getContext('2d').putImageData(x, 0, 0);
}
/** La scène déborde de la mascotte : elle a sa propre toile, posée par-dessus, qui ne gêne aucun bouton. */
function montrer(c, r) {
  let o = scenes.get(c);
  if (!o) { o = document.createElement('canvas'); o.className = 'combat'; o.setAttribute('aria-hidden', 'true'); document.body.append(o); scenes.set(c, o); }
  const { l, h, x0, x1, y0 } = COMBAT, L = (x1 - x0) * .86 * r.width, x = (x0 - .5) * .86 + .5, n = Math.min(l, Math.round(L * Math.min(devicePixelRatio, 2))), m = Math.round(n * h / l);
  o.style.cssText = `left:${r.left + (c.miroir ? 1 - x - L / r.width : x) * r.width}px;top:${r.top + ((y0 - .955) * .86 + .965) * r.height}px;width:${L}px;height:${L * h / l}px;opacity:${combat.a};filter:${getComputedStyle(c).filter};${c.miroir ? 'transform:scaleX(-1)' : ''}`;
  if (gl && n > N) N = toile.width = toile.height = n;
  if (o.width !== n || o.height !== m) { o.width = n; o.height = m; o.etat = ''; }
  if (!gl) return filmerSansCarte(o, n, m);
  filmer(n, m);
  const g = o.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(toile, 0, 0, n, m, 0, 0, n, m);
}
let avant = 0, lum = 0;                         // l'éclat passe d'un écran à l'autre sans saut
function image_(ms) {
  requestAnimationFrame(image_);
  const l = document.querySelectorAll('canvas.bob');
  for (const [c, o] of scenes) if (!c.isConnected || !combat.etat) { o.remove(); scenes.delete(c); }
  if (!l.length || document.hidden || ms - avant < (calme.matches ? 400 : 15)) return;
  const dt = Math.min((ms - avant) / 1000, .1), t = calme.matches ? 0 : ms / 1000;
  avant = ms;
  const arme = c => c.classList.contains('guerrier') || document.documentElement.classList.contains('terminal');
  if (ms - geste > SOMMEIL - 5000 && ms - combat.rate > 60000 && [...l].some(arme)) apprendre();
  combattre(dt, [...l].some(arme));
  for (const c of l) {
    const r = c.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) { scenes.get(c)?.remove(); scenes.delete(c); continue; }
    const voulue = arme(c) ? 'guerrier' : 'bob';
    charger(voulue);
    const habit = pretes[voulue] ? voulue : Object.keys(pretes).find(k => pretes[k]), tenue = pretes[habit]; // l'autre tenue le temps du chargement
    if (!tenue) continue;
    const n = Math.min(1200, Math.round(r.width * Math.min(devicePixelRatio, 2)));
    if (n > N) N = toile.width = toile.height = n;
    if (c.width !== n) c.width = c.height = n;
    const pense = c.classList.contains('think'), ecoute = c.classList.contains('listen');
    let e = etats.get(c);
    if (!e) etats.set(c, e = { ne: t, m: 0, l: lum, i: 0, j: 0, fin: 0, x: 0, y: .6, V: [0, 0, 0, 0], J: 0, A: c.elan ?? 1 });
    lum = e.l += ((pense ? 1 : ecoute ? .45 : 0) - e.l) * (1 - Math.exp(-dt * 5));
    e.m += ((pense || ecoute ? 1 : 0) - e.m) * (1 - Math.exp(-dt * 4));
    const fige = c.elan === 0, rit = ms < e.fin && !fige ? 1 : 0; // c.elan = 0 : il se fige dans la pose de l'image, visage compris
    e.j = calme.matches ? rit : e.j + (rit - e.j) * (1 - Math.exp(-dt * (rit ? 16 : 5)));
    const montre = c.classList.contains('invite') ? 1 : 0;
    e.i = calme.matches ? montre : e.i + (montre - e.i) * (1 - Math.exp(-dt * 4));
    const age = t - e.ne, salue = c.classList.contains('salut') ? Math.sin(Math.PI * Math.min(Math.max((age % 9) - .5, 0) / 2.2, 1)) : 0;
    // Un seul visage à la fois : le rire passe devant, puis la surprise, la réflexion, le sommeil et le clin d'œil.
    const libre = !rit && !pense && !ecoute && !montre && !fige, joie = ms < fete && !rit && !fige;
    if (libre && !joie && ms - geste > SOMMEIL) dort = true;
    const lutte = combat.etat && voulue === 'guerrier' && libre && !joie;
    if (lutte) montrer(c, r); else if (scenes.has(c)) { scenes.get(c).remove(); scenes.delete(c); }
    const clin = libre && !joie && !calme.matches && (age % 19) > 14 && (age % 19) < 14.7;
    const but = [libre && dort && !lutte && !(voulue === 'guerrier' && combat.v), libre && ms < reveil && voulue === 'bob', clin, pense && !rit && (calme.matches || age % 7 > 1.2)];
    e.V = e.V.map((v, k) => calme.matches ? +but[k] : v + (but[k] - v) * (1 - Math.exp(-dt * (k || fige ? 18 : 3))));
    e.J += ((joie ? 1 : 0) - e.J) * (1 - Math.exp(-dt * 10));
    const pas = joie ? (1500 - (fete - ms)) / 500 % 1 : 0, saut = joie && !calme.matches ? pas < .7 ? Math.sin(Math.PI * pas / .7) * .085 : -Math.sin(Math.PI * (pas - .7) / .3) * .10 : 0;
    const mine = Math.max(e.V[0], e.V[1], e.V[2]);
    const g = c.getContext('2d');
    g.clearRect(0, 0, n, n);
    if (lutte && combat.a === 1) { e.A = 0; continue; } // la scène du combat le montre déjà
    if (tenue.t && gl) {
      tenue.t.forEach((x, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); });
      gl.uniform1f(loc.A, e.A = calme.matches ? 1 : e.A + ((lutte ? 0 : c.elan ?? 1) - e.A) * (1 - Math.exp(-dt * (fige || lutte ? 14 : 1.5))));
      gl.uniform1f(loc.K, +(habit === 'guerrier'));
      gl.viewport(0, N - n, n, n);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(loc.t, t); gl.uniform1f(loc.e, calme.matches ? +pense : lum); gl.uniform1f(loc.b, 1 - (1 - (calme.matches ? 1 : cil(t))) * (1 - e.j) * (1 - mine)); gl.uniform1f(loc.v, salue * (e.A ?? 1)); gl.uniform1f(loc.m, e.m);
      gl.uniform1f(loc.j, e.j); gl.uniform1f(loc.i, e.i); gl.uniform4f(loc.V, ...e.V.map(v => v * (1 - e.j))); gl.uniform1f(loc.J, calme.matches ? 0 : e.J); gl.uniform1f(loc.H, saut); gl.uniform2f(loc.z, calme.matches ? 0 : e.x, e.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      g.drawImage(toile, 0, 0, n, n, 0, 0, n, n);
      if (e.V[0] > .5 && r.width > 60) zzz(g, n, calme.matches ? 1 : t, e.V[0] * 2 - 1, c.miroir);
    } else if (tenue.entier) g.drawImage(tenue.entier, n * .053, n * .122, n * .886, n * .886);
  }
}

// Le doigt qui touche ou qui frotte relance le rire. Dans un bouton, la mascotte laisse le bouton faire son travail.
// L'application décide quand : seulement une fois la personne connectée.
let permis = () => true;
export const chatouilleSi = f => { permis = f; };
const chatouille = ev => {
  const c = ev.target;
  if (!permis() || !c.matches?.('canvas.bob') || c.closest('button') || ev.type === 'pointermove' && !ev.buttons) return;
  const e = etats.get(c), r = c.getBoundingClientRect();
  if (!e || !r.width) return;
  // Mêmes repères que l'image : x de -1 (gauche) à 1 (droite), y de 0 (haut) à 1 (bas).
  e.x = ((ev.clientX - r.left) / r.width - .5) / .43 * (c.miroir ? -1 : 1); e.y = ((ev.clientY - r.top) / r.height - .965) / .86 + .955;
  e.fin = performance.now() + 1300;
};
for (const n of ['pointerdown', 'pointermove']) document.addEventListener(n, chatouille, { passive: true });
// Sur iPhone, un appui long ouvrirait la loupe et surlignerait la page : le toucher reste à la mascotte (sauf « libre », sur le site, où il fait aussi défiler la page).
document.addEventListener('touchstart', e => { if (e.target.matches?.('canvas.bob:not(.libre)') && !e.target.closest('button') && e.cancelable) e.preventDefault(); }, { passive: false });
export const bob = (c = '') => `<canvas class="bob ${c}" width="2" height="2" aria-hidden="true"></canvas>`;
