// Pinta el cuerpo de las animaciones como una sola malla que se dobla por las articulaciones (WebGL). La malla sale de herramientas/cuerpo.mjs.
// Si el móvil no puede con WebGL, figuras.js sigue dibujando con piezas sueltas.
window.CUERPO3D = (() => {
  const X = [1, 0, 0], Y = [0, 1, 0], { V, L } = window.FIGURAS, lados = [['r', 1], ['l', -1]];
  const suave = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // Postura neutra en la que está modelado el cuerpo
  const N = z => { const H = [0, 50, 18 * z], b = [0, -.766, .643 * z], E = V.s(H, b, 30), Xc = [0, 0, 9 * z], m = V.n([0, -1, .1 * z]), K = V.s(Xc, m, 43); return { H, b, E, W: V.s(E, b, 31), Q: V.s(E, b, 25), X: Xc, m, K, A: V.s(K, m, 43) }; }, NE = { r: N(1), l: N(-1) };

  // Giros como cuaterniones, para poder hacer el medio giro de cada articulación
  function giro(a, b, a0, b0) { // lleva los ejes a0,b0 a a,b
    const ej = (p, q) => { const u = V.n(p), v = V.q(q, u); return [u, v, V.c(u, v)]; }, A = ej(a, b), B = ej(a0, b0), m = [0, 1, 2].map(i => [0, 1, 2].map(j => A[0][i] * B[0][j] + A[1][i] * B[1][j] + A[2][i] * B[2][j])), t = m[0][0] + m[1][1] + m[2][2];
    let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4]; }
    else { const i = m[0][0] > m[1][1] && m[0][0] > m[2][2] ? 0 : m[1][1] > m[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = Math.sqrt(1 + m[i][i] - m[j][j] - m[k][k]) * 2; q = [0, 0, 0, (m[k][j] - m[j][k]) / s]; q[i] = s / 4; q[j] = (m[j][i] + m[i][j]) / s; q[k] = (m[k][i] + m[i][k]) / s; }
    return q;
  }
  function medio(p, q, t = .5) { const s = p.reduce((a, v, i) => a + v * q[i], 0) < 0 ? -1 : 1, r = p.map((v, i) => v * (1 - t) + s * q[i] * t), l = Math.hypot(...r) || 1; return r.map(v => v / l); }
  // Tres filas de 4 números: gira alrededor de o0 y lo lleva a o. e: cuánto se estira a lo largo de d
  function hueso(q, o0, o, e = 1, d = X) {
    const [x, y, z, w] = q; let m = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
    if (e !== 1) m = m.map(f => { const k = V.p(f, d) * (e - 1); return f.map((v, i) => v + k * d[i]); });
    return m.flatMap((f, i) => [...f, o[i] - V.p(f, o0)]);
  }
  // 0 cadera · 1 cintura · 2 pecho · 3 cuello · 4 cabeza · por lado: hombro, brazo, codo, antebrazo, ingle, muslo, rodilla, pierna, pie
  function huesos(J, manos) {
    const uc = V.n(V.r(J.C, J.M)), ub = V.n(V.s(V.n(V.r(J.M, J.P)), J.u)), cad = giro(ub, J.f, Y, X), pec = giro(uc, J.fc, Y, X), cab = giro(J.n, J.cara, Y, X), o = [];
    o.push(hueso(cad, [0, 0, 0], J.P), hueso(medio(cad, pec), [0, 26, 0], J.M), hueso(pec, [0, 50, 0], J.C), hueso(medio(pec, cab), [0, 55, 0], V.s(J.C, V.n(V.s(uc, J.n)), 5)), hueso(cab, [0, 70.4, 0], J.G));
    for (const [k] of lados) {
      const n = NE[k], H = J['H' + k], E = J['E' + k], W = J['W' + k], K = J['K' + k], A = J['A' + k], b = V.n(V.r(E, H)), a = V.n(V.r(W, E)), pe = J['pe' + k], s = V.n(V.r(K, J['X' + k])), i = V.n(V.r(A, K));
      const br = giro(b, pe, n.b, [-1, 0, 0]), an = giro(a, V.c(V.c(b, pe), a), n.b, [-1, 0, 0]), mu = giro(s, J['po' + k], n.m, X), pi = giro(i, J['ps' + k], n.m, X), pie = giro(J['T' + k], J['D' + k], X, [0, -1, 0]);
      o.push(hueso(medio(pec, br), n.H, H), hueso(br, n.H, H), hueso(medio(br, an), n.E, E), hueso(an, n.E, E, manos[k].puno ? 1 : 1.2, n.b), hueso(medio(cad, mu), n.X, J['X' + k]), hueso(mu, n.X, J['X' + k]), hueso(medio(mu, pi), n.K, K), hueso(pi, n.K, K), hueso(pie, n.A, A));
    }
    return new Float32Array(o.flat());
  }
  // Cuánto sigue cada punto de la piel a cada hueso
  function pesos(p) {
    const w = new Float32Array(23), z = p[2] < 0 ? -1 : 1, k = z > 0 ? 'r' : 'l', n = NE[k], b = z > 0 ? 5 : 14, bern = (t, a, m, c, q) => { w[a] += (1 - t) * (1 - t) * q; w[m] += 2 * t * (1 - t) * q; w[c] += t * t * q; };
    const h = V.r(p, n.H), s = V.p(h, n.b), rad = V.l(V.s(h, n.b, -s)), torso = Math.abs(p[2]) - (14.2 + Math.max(0, 47 - p[1]) * .03);
    const brazo = suave(s, -7, 8) * (s > 16 ? (rad < 13 ? 1 : 0) : suave(torso - rad * .25, -2.6, 2.6)); let resto = 1;
    if (brazo > 0 && p[1] < 66) { const t = suave(V.p(V.r(p, n.E), n.b), -5.5, 5.5), q = brazo * brazo; w[b] += 2 * brazo * (1 - brazo); bern(t, b + 1, b + 2, b + 3, q); resto = (1 - brazo) ** 2; }
    if (p[1] > 44) { const t = suave(p[1] + p[0] * .3, 51, 66); bern(t, 2, 3, 4, resto); return w; }
    if (p[1] > 4) { bern(suave(p[1], 6, 41), 0, 1, 2, resto); return w; }
    const tras = suave(-p[0], -4, 6), lat = suave(Math.abs(p[2]), 0, 4.5), baja = suave(-p[1], 11, 19), i2 = suave(-p[1], -6 + tras * 2, 9 + tras * 11) * (lat + (1 - lat) * baja); w[0] += (1 - i2) ** 2 * resto; w[b + 4] += 2 * i2 * (1 - i2) * resto;
    const m = i2 * i2 * resto, r = suave(V.p(V.r(p, n.K), n.m), -6.5, 6.5), pie = suave(V.p(V.r(p, n.A), n.m), -4.5, 2.5); if (pie > 0) { w[b + 7] += m * (1 - pie); w[b + 8] += m * pie; } else bern(r, b + 5, b + 6, b + 7, m);
    return w;
  }
  // Dónde está cada músculo en la postura neutra: [desde, hasta, radio…]
  const MUS = (() => {
    const br = (t, dx, o) => V.s(V.s(V.s([0, 50, 18], [0, -.766, .643], t * 30), X, dx), [0, .643, .766], o), an = (t, dx, o) => V.s(V.s(V.s([0, 27, 37.3], [0, -.766, .643], t * 25), X, dx), [0, .643, .766], o), mu = (t, dx, o) => [dx, -t * 42.8, 9 + t * 4.3 + o], pi = (t, dx, o) => [dx, -42.8 - t * 42.8, 13.3 + t * 4.3 + o];
    return { pecho: [[[8, 42, 12.5], [9.5, 38.5, 5], 5.6]], dorsal: [[[-6, 40, 14.5], [-8, 25, 7], 5.6], [[-8, 31, 10], [-9, 20, 4.5], 3.6]], alta: [[[-9, 49, 8], [-10, 34, 3], 4.8], [[-7, 53, 9], [-9, 46, 3], 4]], hombro: [[br(0, 0, 4), br(.34, 0, 4.6), 5.6], [br(.02, 4, 1), br(.3, 3, 2), 3.8], [br(.02, -4, 1), br(.3, -3, 2), 3.8]], biceps: [[br(.4, 4, 0), br(.86, 3.6, 0), 2.9]], triceps: [[br(.3, -4, .6), br(.84, -3.6, .6), 3.2]],
      abd: [[[9, 33, 2.6], [8.6, 8, 2.4], 4]], obli: [[[4, 23, 11.5], [4, 9, 12], 4.4]], gluteo: [[[-10, 0, 7], [-9.5, -7, 8.5], 8]], cuad: [[mu(.24, 7, 1), mu(.86, 5, 1), 5.4]], isq: [[mu(.3, -7.4, .4), mu(.88, -5, .4), 5]], adu: [[mu(.06, .5, -6), mu(.6, .5, -6), 4.8]], gemelo: [[pi(.12, -5, 0), pi(.5, -3.4, 0), 4.7]], tibial: [[pi(.14, 3.6, 1.4), pi(.72, 2.4, .6), 2.5]], lumbar: [[[-9, 24, 3.2], [-9, 7, 3.2], 4]], serrato: [[[4, 35, 14.5], [6, 25, 12.5], 3.6]], psoas: [[[8, 10, 5], [7.6, -7, 9.5], 4]], ante: [[an(.05, 0, 0), an(.62, 0, 0), 5]] };
  })();
  function activa(pos, mus, borde = .9) {
    const n = pos.length / 3, o = new Float32Array(n);
    for (const m of mus) { const [id, lado] = m.split(':'); for (const [a, b, r] of MUS[id]) for (const z of lado ? [lado === 'r' ? 1 : -1] : [1, -1]) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = V.p(d, d);
      for (let i = 0; i < n; i++) { const p = [pos[i * 3] - a[0], pos[i * 3 + 1] - a[1], pos[i * 3 + 2] * z - a[2]], t = Math.max(0, Math.min(1, V.p(p, d) / l)), e = Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t); const v = 1 - suave(e, r - borde, r + borde + .2); if (v > o[i]) o[i] = v; }
    } }
    return o;
  }
  // Mapa muscular: cada punto se queda con el valor (0 a 1) del músculo que más lo cubre
  function calor(pos, val) {
    const o = new Float32Array(pos.length / 3);
    for (const [m, v] of Object.entries(val)) { if (!zonas.has(m)) zonas.set(m, activa(pos, [m], 2)); const z = zonas.get(m); for (let i = 0; i < o.length; i++) if (z[i] * v > o[i]) o[i] = z[i] * v; }
    return o;
  }
  const zonas = new Map();

  const LUZ = `vec3 luz(vec3 c,vec3 n,float br){n=normalize(n);float k=dot(n,normalize(vec3(-.42,.78,.5)))*.5+.5,f=max(n.z,0.);vec3 s=mix(vec3(.40,.47,.66),vec3(1.10,1.09,1.07),smoothstep(.12,1.,k));vec3 h=normalize(vec3(-.42,.78,1.5));float e=pow(max(dot(n,h),0.),26.)*br,o=pow(1.-f,3.)*.16;return c*s+e+o*vec3(.55,.7,1.);}`;
  const VS = `attribute vec3 p,n;attribute vec4 bi,bw;attribute float ac;uniform vec4 B[69];uniform vec3 cx,cy,cz;uniform vec4 en;uniform float aire,som;varying vec3 vn,vp;varying float va;
void main(){vp=p;va=ac;vec3 q=p+n*aire*smoothstep(12.,34.,p.y)*(1.-smoothstep(40.,52.,p.y))*step(abs(p.z),16.)*(p.x>0.?1.:.3);vec4 a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int j=int((i==0?bi.x:i==1?bi.y:i==2?bi.z:bi.w)+.5)*3;float w=i==0?bw.x:i==1?bw.y:i==2?bw.z:bw.w;a+=B[j]*w;b+=B[j+1]*w;c+=B[j+2]*w;}
vec4 h=vec4(q,1.);vec3 g=vec3(dot(a,h),dot(b,h),dot(c,h)),m=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));if(som>.5)g=vec3(g.x+g.y*.22,.1,g.z-g.y*.12);vn=vec3(dot(m,cx),dot(m,cy),dot(m,cz));gl_Position=vec4(dot(g,cx)*en.x+en.z,dot(g,cy)*en.y+en.w,-dot(g,cz)/500.,1.);}`;
  const FS = `precision highp float;varying vec3 vn,vp;varying float va;uniform float som,cal;uniform vec3 k0,k1,k2;${LUZ}
void main(){if(som>.5){gl_FragColor=vec4(.1,.2,.42,1.);return;}if(cal>.5){vec3 m=va<.5?mix(k0,k1,va*2.):mix(k1,k2,va*2.-1.);gl_FragColor=vec4(luz(m,vn,.1),1.);return;}vec3 piel=vec3(.76,.81,.90),c=piel,az=vec3(.10,.35,1.),pan=vec3(.13,.21,.42),tin=vec3(.07,.12,.24);float br=.07,y=vp.y,z=abs(vp.z);
if(z<25.&&y<7.6&&y>-19.4){c=pan;br=.05;if(y>5.4)c=pan*1.5;}
if(y<-80.){c=vec3(.95,.97,1.);if(y<-83.4&&!(vp.x>1.5&&vp.x<6.5&&y>-85.6)){c=tin;br=.16;}if(y<-91.6)c=vec3(.93,.95,.99);}
if(y>62.&&z<12.){float l=72.6+vp.x*.62+(vp.x>4.?(vp.x-4.)*1.1:0.);bool or=z>7.9&&vp.x>-3.&&vp.x<2.2&&y<73.8;if(y>l&&!or&&y>64.){c=tin;br=.12;}
else if(vp.x>5.){vec2 o=vec2(vp.z<0.?vp.z+3.1:vp.z-3.1,y-71.5);float d=length(o*vec2(.8,1.25));c=mix(vec3(.08,.13,.27),c,smoothstep(.8,1.15,d));float ce=length(vec2(o.x*.55,(y-74.1+abs(z-3.)*.12)*1.9));c=mix(vec3(.2,.27,.42),c,smoothstep(.75,1.15,ce));float bo=length(vec2(vp.z*.5,(y-65.5)*2.2));c=mix(vec3(.62,.62,.74),c,smoothstep(.7,1.2,bo));}}
c=mix(c,az,va*.94);gl_FragColor=vec4(luz(c,vn,br),1.);}`;
  const VO = `attribute vec3 p,n;uniform mat4 M;uniform vec3 cx,cy,cz;uniform vec4 en;uniform float som;varying vec3 vn;void main(){vec3 g=(M*vec4(p,1.)).xyz,m=mat3(M)*n;if(som>.5)g=vec3(g.x+g.y*.22,.1,g.z-g.y*.12);vn=vec3(dot(m,cx),dot(m,cy),dot(m,cz));gl_Position=vec4(dot(g,cx)*en.x+en.z,dot(g,cy)*en.y+en.w,-dot(g,cz)/500.,1.);}`;
  const FO = `precision highp float;varying vec3 vn;uniform vec3 col;uniform float som,bri;${LUZ}void main(){gl_FragColor=som>.5?vec4(.1,.2,.42,1.):bri<0.?vec4(col*(.98+.05*normalize(vn).x),1.):vec4(luz(col,vn,bri),1.);}`;

  let ultCalor = '', gl = null, cv, prog, po, M = null, estado = 'nada', aviso = [];
  const act = new Map(), buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  function programa(v, f, at) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    at.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u };
  }
  function normales(pos, ind) {
    const n = new Float32Array(pos.length); for (let i = 0; i < ind.length; i += 3) { const [a, b, c] = [ind[i] * 3, ind[i + 1] * 3, ind[i + 2] * 3], u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]], m = V.c(u, v); for (const q of [a, b, c]) { n[q] += m[0]; n[q + 1] += m[1]; n[q + 2] += m[2]; } }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } return n;
  }
  const solido = (pos, ind, nor) => ({ p: buf(new Float32Array(pos)), n: buf(nor ? new Float32Array(nor) : normales(pos, ind)), i: buf(new Uint16Array(ind), gl.ELEMENT_ARRAY_BUFFER), c: ind.length });
  function formas() {
    const cil = (() => { const p = [], n = [], d = [], s = 24; for (let i = 0; i <= s; i++) { const a = i / s * 2 * Math.PI, c = Math.cos(a), e = Math.sin(a); for (const z of [-1, 1]) { p.push(c, e, z); n.push(c, e, 0); } if (i < s) d.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } for (const z of [-1, 1]) { const b = p.length / 3; p.push(0, 0, z); n.push(0, 0, z); for (let i = 0; i <= s; i++) { const a = i / s * 2 * Math.PI; p.push(Math.cos(a), Math.sin(a), z); n.push(0, 0, z); if (i < s) d.push(b, b + 1 + i, b + 2 + i); } } return solido(p, d, n); })();
    const esf = (() => { const p = [], d = [], a = 10, b = 16; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const t = i / a * Math.PI, f = j / b * 2 * Math.PI; p.push(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)); if (i < a && j < b) { const q = i * (b + 1) + j; d.push(q, q + 1, q + b + 1, q + 1, q + b + 2, q + b + 1); } } return solido(p, d, p); })();
    const cubo = (() => { const p = [], n = [], d = []; for (const [i, j, k] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const s of [1, -1]) { const b = p.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0]; q[i] = s; q[j] = u; q[k] = v; p.push(...q); const m = [0, 0, 0]; m[i] = s; n.push(...m); } d.push(b, b + 1, b + 2, b, b + 2, b + 3); } return solido(p, d, n); })();
    return { cil, esf, cubo };
  }
  function prepara(b) {
    const cab = new Uint32Array(b, 0, 6); let o = 24; const lee = i => { const pos = Float32Array.from(new Int16Array(b, o, cab[i * 2] * 3), v => v / 100); o += cab[i * 2] * 6; const ind = new Uint16Array(b, o, cab[i * 2 + 1]); o += cab[i * 2 + 1] * 2; return [pos, ind]; };
    const [pos, ind] = lee(0), n = pos.length / 3, bi = new Uint8Array(n * 4), bw = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { const w = pesos([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]), m = [...w.keys()].filter(j => w[j] > .003).sort((x, y) => w[y] - w[x]).slice(0, 4), t = m.reduce((a, j) => a + w[j], 0); m.forEach((j, q) => { bi[i * 4 + q] = j; bw[i * 4 + q] = Math.round(w[j] / t * 255); }); bw[i * 4] += 255 - bw[i * 4] - bw[i * 4 + 1] - bw[i * 4 + 2] - bw[i * 4 + 3]; }
    cv = document.createElement('canvas'); gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) throw Error('sin WebGL');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; estado = 'nada'; act.clear(); zonas.clear(); ultCalor = ''; }); // se vuelve a cargar en el próximo dibujo
    prog = programa(VS, FS, ['p', 'n', 'bi', 'bw', 'ac']); po = programa(VO, FO, ['p', 'n']);
    M = { pos, cuerpo: { ...solido(pos, ind), bi: buf(bi), bw: buf(bw) }, puno: solido(...lee(1)), abierta: solido(...lee(2)), ...formas() };
  }
  const carga = () => { if (estado !== 'nada') return; estado = 'carga'; fetch('cuerpo.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { prepara(b); estado = 'si'; }).catch(e => { estado = 'no'; console.info('Animaciones sin WebGL:', e.message); }).finally(() => { aviso.forEach(f => f()); aviso = []; }); };

  const COL = new Map(), rgb = h => { if (!COL.has(h)) { const n = parseInt(h.slice(1), 16); COL.set(h, [n >> 16, n >> 8 & 255, n & 255].map(v => v / 255)); } return COL.get(h); };
  // Mano: puño alrededor de g, o abierta con los dedos hacia d; n es hacia dónde mira la palma
  function mano(J, k, m, z) {
    const E = J['E' + k], W = J['W' + k], a = V.n(V.r(W, E)), b = V.n(V.r(E, J['H' + k])), at = V.q(V.c(V.c(b, J['pe' + k]), a), a), dentro = V.x(J.sc, -z);
    let n = m.n === 'sup' ? V.x(at, -1) : m.n === 'pro' ? at : m.n ? (Array.isArray(m.n[0]) ? m.n[z > 0 ? 0 : 1] : [m.n[0], m.n[1], m.n[2] * (m.esp === 0 ? 1 : z)]) : dentro, x, y;
    if (m.puno) { const g = m.g ? V.n([m.g[0], m.g[1], m.g[2] * (m.esp === 0 ? 1 : z)]) : V.n(V.c(a, n)); x = V.q(a, g); y = V.n(V.c(g, x)); if (V.p(y, n) > 0) y = V.x(y, -1); }
    else { x = m.d ? V.n([m.d[0], m.d[1], m.d[2] * z]) : a; y = V.x(V.q(n, x), -1); }
    const w = V.x(V.c(x, y), z);
    // La malla es la mano derecha; la izquierda es su reflejo
    return [...x, 0, ...y, 0, ...V.x(V.c(x, y), z), 0, ...(m.puno ? W : V.s(W, y, 0)), 1].map((v, i) => i >= 8 && i < 11 ? w[i - 8] : v);
  }

  function pinta(ctx, W, H, dp, esc, cam, enc) {
    if (!gl) return false; const w = Math.round(W * dp), h = Math.round(H * dp); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const en = [2 * enc.k / W, 2 * enc.k / H, 2 * enc.ox / W - 1, 1 - 2 * enc.oy / H], ma = {};
    for (const [k] of lados) ma[k] = { ...(esc.F.ma?.[k] || esc.F.ma?.t || {}) };
    const cuerpos = [{ J: esc.J, act: esc.id, mus: esc.F.m || [], ma }, ...(esc.J2 ? [{ J: esc.J2, act: '-', mus: [], ma: { r: {}, l: {} } }] : [])];
    const K = esc.calor;
    if (K) { const f = JSON.stringify(K.val); if (K.val && f !== ultCalor) { ultCalor = f; if (act.has(esc.id)) gl.deleteBuffer(act.get(esc.id)); act.set(esc.id, buf(calor(M.pos, K.val))); } }
    for (const c of cuerpos) { c.B = huesos(c.J, c.ma); if (!act.has(c.act)) act.set(c.act, buf(activa(M.pos, c.mus))); }
    const usa = (p, s) => { gl.useProgram(p.p); gl.uniform3fv(p.u.cx, cam.x); gl.uniform3fv(p.u.cy, cam.y); gl.uniform3fv(p.u.cz, cam.z); gl.uniform4fv(p.u.en, en); gl.uniform1f(p.u.som, s); };
    const atr = (i, b, n, t = gl.FLOAT, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, 0, 0); };
    let ult = null; const pon = (s, m, c, bri = .12) => { if (ult !== s) { atr(0, s.p, 3); atr(1, s.n, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.i); ult = s; } gl.uniformMatrix4fv(po.u.M, false, m); if (po.u.col) gl.uniform3fv(po.u.col, c); gl.uniform1f(po.u.bri, bri); gl.drawElements(gl.TRIANGLES, s.c, gl.UNSIGNED_SHORT, 0); };
    const ejes = d => { const z = V.n(d), x = V.n(Math.abs(z[1]) > .9 ? V.c(z, X) : V.c(z, Y)); return [x, V.c(z, x), z]; };
    const mat = (x, y, z, o) => [...x, 0, ...y, 0, ...z, 0, ...o, 1], tubo = (a, b, r, c, br) => { const d = V.r(b, a), l = V.l(d); if (l < .01) return; const [x, y, z] = ejes(d); pon(M.cil, mat(V.x(x, r), V.x(y, r), V.x(z, l / 2), V.m(a, b)), c, br); }, bolita = (p, r, c, br) => pon(M.esf, mat([r, 0, 0], [0, r, 0], [0, 0, r], p), c, br);
    const cosas = (s, l) => { for (const q of l) { const c = rgb(q.col), metal = q.atras ? -1 : q.col === '#8c99b0' || q.col === '#b4c2d8' ? .32 : .1; if (s && q.nos) continue;
      if (q.k === 'l') { for (let i = 1; i < q.pts.length; i++) tubo(q.pts[i - 1], q.pts[i], Math.max(q.g / 2, .7), c, metal); if (!q.nos) for (const p of q.pts) bolita(p, Math.max(q.g / 2, .7), c, metal); }
      else if (q.k === 'b') { q.pts.forEach(([p, r], i) => { bolita(p, r, c, .12); if (i) tubo(q.pts[i - 1][0], p, (r + q.pts[i - 1][1]) / 2, c, .12); }); }
      else if (q.k === 'd') { const [x, y, z] = ejes(q.n), d = (r, g, k, b) => pon(M.cil, mat(V.x(x, r), V.x(y, r), V.x(z, g / 2), q.c), k, b); d(q.r, q.g, c, .1); if (q.r > 9 && !s) { d(q.r * .93, q.g + .5, c.map(v => v * 1.5), .1); d(q.r * .72, q.g + .9, c.map(v => v * .85), .1); d(q.r * .3, q.g + 1.6, rgb('#8c99b0'), .3); } }
      else pon(M.cubo, mat(V.x(q.u, q.h[0]), V.x(q.v, q.h[1]), V.x(q.w, q.h[2]), q.c), c, q.atras ? -1 : .04); } };
    const gente = s => { usa(prog, s); gl.uniform1f(prog.u.aire, esc.aire); gl.uniform1f(prog.u.cal, K ? 1 : 0); if (K) { gl.uniform3fv(prog.u.k0, K.base); gl.uniform3fv(prog.u.k1, K.c1); gl.uniform3fv(prog.u.k2, K.c2); } atr(0, M.cuerpo.p, 3); atr(1, M.cuerpo.n, 3); atr(2, M.cuerpo.bi, 4, gl.UNSIGNED_BYTE); atr(3, M.cuerpo.bw, 4, gl.UNSIGNED_BYTE, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.cuerpo.i);
      for (const c of cuerpos) { atr(4, act.get(c.act), 1); gl.uniform4fv(prog.u.B, c.B); gl.drawElements(gl.TRIANGLES, M.cuerpo.c, gl.UNSIGNED_SHORT, 0); } for (const i of [2, 3, 4]) gl.disableVertexAttribArray(i); usa(po, s); ult = null;
      for (const c of cuerpos) for (const [k, z] of lados) pon(c.ma[k].puno ? M.puno : M.abierta, mano(c.J, k, c.ma[k], z), K ? K.base : [.76, .81, .90], .08); };
    const cosa = esc.x || [], fondo = cosa.filter(q => q.atras), resto = cosa.filter(q => !q.atras);
    gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    // Sombra: todo aplastado contra el suelo, pequeño y luego ampliado para que quede difusa
    const e = 5, sw = Math.ceil(w / e), sh = Math.ceil(h / e); gl.viewport(0, h - sh, sw, sh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gente(1); cosas(1, resto); gl.flush();
    if (!K) { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; for (const [d, a] of [[0, .1], [1.6, .06], [-1.6, .06]]) { ctx.globalAlpha = a; ctx.drawImage(cv, 0, 0, sw, sh, d, d * .5, W, H); } ctx.restore(); }
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    if (fondo.length) { usa(po, 0); ult = null; cosas(0, fondo); gl.clear(gl.DEPTH_BUFFER_BIT); }
    gente(0); cosas(0, resto); ctx.drawImage(cv, 0, 0, W, H); return true;
  }
  return { pinta, carga, listo: f => { if (estado === 'si' || estado === 'no') f?.(); else if (f) aviso.push(f); }, get estado() { return estado; } };
})();
