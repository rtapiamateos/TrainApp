// Modela el cuerpo de las animaciones y lo guarda en ../cuerpo.bin. Uso: node herramientas/cuerpo.mjs
// El cuerpo es la unión suave de formas redondeadas en una postura neutra (centímetros, cadera en el origen, x delante, y arriba, z derecha).
import { writeFileSync } from 'node:fs';
const r3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const P = []; // cada forma: a, b, ra, rb, k (cuánto se funde)
const f = (a, b, ra, rb, k = 3) => P.push([a, b, ra, rb, k]);
const par = (a, b, ra, rb, k) => { for (const z of [1, -1]) f([a[0], a[1], a[2] * z], [b[0], b[1], b[2] * z], ra, rb, k); };
// Tronco
par([0, 41, 7.5], [.5, 28, 6.5], 10.2, 9.3, 4); par([0, 26, 5], [0, 11, 5.6], 8.4, 8.6, 4); par([-.5, 5, 6.6], [-.5, -3, 8], 9, 9, 4);
par([3.9, 43.4, 12], [5.2, 41.4, 5.2], 5, 5.8, 2.4); par([4.6, 39, 10], [5.4, 38, 5], 4.6, 5.1, 2); par([-3.5, 41, 13], [-4.5, 26, 8.6], 6, 4.4, 3); par([-1.6, 60, 2.6], [-1.5, 51.5, 13], 3.6, 4.4, 4); par([-6, 47, 6], [-6.6, 33, 3.4], 5, 3.6, 3);
par([0, 47.6, 13], [0, 47.6, 15], 6.2, 6, 4); par([-7, 32, 3.1], [-6.6, 9, 3.4], 3, 3.2, 2); par([1.8, 21, 9.4], [.6, 10, 10.6], 4, 4.2, 3);
for (const y of [31.6, 25.4, 19.2]) par([y > 30 ? 7.6 : 7, y, 2.8], [y > 30 ? 7.4 : 6.9, y - 2, 2.8], 2.8, 2.8, 1); par([6.2, 13.5, 2.6], [5.6, 7, 2], 3.2, 3.2, 2);
par([-5.6, -.5, 6.4], [-5.2, -5.5, 7.4], 7.8, 7.4, 2.5);
// Cuello y cabeza
f([-.6, 50, 0], [.6, 65, 0], 6, 5.5, 3); par([3.4, 52.5, 2.4], [-1, 65, 5], 1.7, 1.8, 2);
f([-1, 75.6, 0], [1.4, 75.6, 0], 9, 8.4, 3); f([2.5, 71.4, 0], [4.9, 66.6, 0], 7.2, 5.2, 4); par([.8, 67.6, 4], [6, 63.4, 1.4], 3.1, 2.6, 4);
f([9.4, 72.6, 0], [10.7, 68.9, 0], .8, 1.3, 1.8); par([7.9, 74, 1.6], [6.6, 74, 4.6], 1.8, 1.7, 3); par([5.9, 69.4, 3.4], [4, 69.6, 4.6], 2.9, 2.9, 4); f([9, 65.6, -1.4], [9, 65.6, 1.4], 1, 1, 1);
par([-.8, 71.6, 8.3], [-.6, 69, 7.8], 1.7, 1.2, .5);
// Brazos: d es la dirección, F delante, O hacia fuera
for (const z of [1, -1]) {
  const H = [0, 50, 18 * z], d = [0, -.766, .643 * z], O = [0, .643, .766 * z], X = [1, 0, 0], p = (t, l, dx = 0, o = 0, b = H) => r3(r3(r3(b, d, t * l), X, dx), O, o), E = p(1, 30), q = (t, dx, o) => p(t, 25, dx, o, E);
  f(H, E, 5, 3.7, 3); f(p(-.03, 30, 0, .6), p(.38, 30, 0, 1.5), 6.6, 3.2, 2); f(p(-.02, 30, 3, -.4), p(.3, 30, 1.8, .9), 4.7, 3, 2.2); f(p(-.02, 30, -3, -.4), p(.3, 30, -1.8, .9), 4.7, 3, 2.2);
  f(p(.4, 30, 2, 0), p(.74, 30, 1.9, 0), 3.7, 3.3, 1.4); f(p(.3, 30, -2, .3), p(.62, 30, -1.9, .6), 3.8, 3.2, 1.6);
  f(E, q(.3, 0, 0), 3.6, 3.8, 3); f(q(.3, 0, 0), q(1, 0, 0), 3.8, 2.35, 3); f(q(-.05, 1.4, .8), q(.42, .9, .7), 2.9, 2.6, 2); f(q(.05, -1.2, -.6), q(.45, -.6, -.4), 2.8, 2.5, 2);
}
// Piernas: el pantalón es algo más grueso y acaba a medio muslo
for (const z of [1, -1]) {
  const X0 = [0, 0, 9 * z], d = nor([0, -1, .1 * z]), O = nor([0, .1 * z, 1]).map(v => v * z), p = (t, l, dx = 0, o = 0, b = X0) => r3(r3(r3(b, d, t * l), [1, 0, 0], dx), O, o), K = p(1, 43), q = (t, dx = 0, o = 0) => p(t, 43, dx, o, K), A = q(1);
  f(X0, p(.5, 43), 8.4, 7.1, 3); f(p(.5, 43), K, 7.1, 4.8, 3); f(p(.12, 43, 2.4, .8), p(.76, 43, 2.3, 1), 6, 4, 2.4); f(p(.6, 43, 2, -2.4), p(.86, 43, 1.8, -2.4), 3.7, 2.9, 1.8); f(p(.55, 43, 1.4, 2.6), p(.82, 43, 1.4, 2.2), 3.7, 2.6, 1.8);
  f(p(.16, 43, -2.6, .4), p(.8, 43, -2, .4), 6, 3.3, 2.4); f(p(.08, 43, 0, -2.6), p(.46, 43, .2, -2), 5.6, 3.8, 3);
  f(p(.02, 43, .4, .2), p(.45, 43, .4, .1), 9.7, 9, .4);
  f(p(.98, 43, 1.7), q(.05, 1.3), 3.7, 3.2, 2); f(K, q(.4), 4.6, 4.1, 3); f(q(.4), A, 4.1, 3, 3); f(q(.13, -2.2, 1.5), q(.42, -1.7, 1.3), 3.6, 2.7, 1.8); f(q(.13, -2.3, -1.5), q(.46, -1.8, -1.2), 3.7, 2.8, 1.8); f(q(.15, 1.2, .8), q(.6, .9, .5), 2.8, 2.2, 2);
  const s = (x, y, o = 0) => [A[0] + x, A[1] + y, A[2] + o * z]; f(s(0, .5), s(-.6, -3), 3.7, 4, 2); f(s(-4, -3.6), s(5, -3.8), 4, 4.1, 2); f(s(5, -4, .4), s(13.6, -5.2, .3), 4.2, 3, 2); f(s(3, -1.6), s(8, -4), 3.3, 3.4, 2);
}
const suela = -Math.hypot(0, 86) * .995 - 8;
const cono = (p, [a, b, r1, r2]) => { // cono redondeado
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2 || 1e-9, t = Math.max(0, Math.min(1, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / l2));
  return Math.hypot(pa[0] - ba[0] * t, pa[1] - ba[1] * t, pa[2] - ba[2] * t) - (r1 + (r2 - r1) * t);
};
const une = (L, p, tope) => { let d = 60; for (const q of L) { const e = cono(p, q); if (e > d + 5) continue; const k = q[4], h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return tope === undefined ? d : Math.max(d, tope - p[1]); };
// Malla por celdas: un vértice por celda que corta la superficie, llevado después a la superficie exacta
function malla(sd, a, b, c, fino) {
  const n = [0, 1, 2].map(i => Math.ceil((b[i] - a[i]) / c) + 1), id = (i, j, k) => (k * n[1] + j) * n[0] + i, v = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) v[id(i, j, k)] = sd([a[0] + i * c, a[1] + j * c, a[2] + k * c]);
  const ver = [], ind = [], cel = new Int32Array(v.length).fill(-1);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let m = 0, s = [0, 0, 0]; const g = q => v[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))];
    for (const [x, y] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) { const A = g(x), B = g(y); if (A < 0 === B < 0) continue; const t = A / (A - B); m++; for (const w of [0, 1, 2]) s[w] += (x >> w & 1) + ((y >> w & 1) - (x >> w & 1)) * t; }
    if (!m) continue; let p = [a[0] + (i + s[0] / m) * c, a[1] + (j + s[1] / m) * c, a[2] + (k + s[2] / m) * c];
    for (let r = 0; r < fino; r++) { const e = .05, d = sd(p), G = [0, 1, 2].map(w => { const q = [...p]; q[w] += e; return (sd(q) - d) / e; }), l = G[0] ** 2 + G[1] ** 2 + G[2] ** 2 || 1; const paso = Math.max(-c * .5, Math.min(c * .5, d / l)); p = p.map((x, w) => x - G[w] * paso); }
    cel[id(i, j, k)] = ver.length; ver.push(p);
  }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const A = v[id(i, j, k)] < 0; for (const [w, x, y] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
      const o = [i, j, k]; o[w]++; if (v[id(...o)] < 0 === A) continue; const q = (dx, dy) => { const t = [i, j, k]; t[x] -= dx; t[y] -= dy; return cel[id(...t)]; }, Q = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]; if (!A) Q.reverse(); ind.push(Q[0], Q[1], Q[2], Q[0], Q[2], Q[3]);
    }
  }
  return { ver, ind };
}
// Manos, con la palma hacia -y y los dedos hacia x. El puño cierra sobre una barra en el origen, a lo largo de z
const puno = [], abierta = [], ma = (L, ...p) => L.push(p);
ma(puno, [-6.5, 0, 0], [-3.4, 1.6, 0], 2.5, 2.9, 2); ma(puno, [-3.2, 1.9, -2.2], [-1.4, 2.6, -2.2], 2.1, 1.8, 2); ma(puno, [-3.2, 1.9, 2.2], [-1.4, 2.6, 2.2], 2.1, 1.8, 2);
for (const z of [-3.1, -1.05, 1.05, 3.1]) { ma(puno, [-1.2, 2.7, z], [1.5, 2.2, z], 1.25, 1.15, .5); ma(puno, [1.5, 2.2, z], [2.4, -.4, z], 1.15, 1.05, .5); ma(puno, [2.4, -.4, z], [.6, -2.1, z], 1.05, .95, .5); }
ma(puno, [-4, .4, -3], [-2.2, -1.8, -3.6], 1.7, 1.3, 1); ma(puno, [-2.2, -1.8, -3.6], [.9, -2.9, -2.4], 1.25, 1.05, .6);
ma(abierta, [-1.5, 0, 0], [2, .2, 0], 2.4, 2.4, 2); ma(abierta, [3, .1, -2], [6.6, 0, -2.4], 1.7, 1.5, 2); ma(abierta, [3, .1, 1.8], [6.6, 0, 2], 1.7, 1.4, 2); ma(abierta, [2.6, 0, 0], [7, 0, 0], 1.7, 1.5, 2);
for (const [z, l, o] of [[-3, 6.2, -.8], [-1, 7.2, -.2], [1, 6.7, .3], [2.9, 5, .9]]) ma(abierta, [7, 0, z], [7 + l, -.5, z + o], 1.05, .8, .4);
ma(abierta, [1.6, -.4, -2.6], [5.4, -1, -5.6], 1.5, 1.1, 1); ma(abierta, [5.4, -1, -5.6], [7.6, -1.1, -6.2], 1.1, .85, .5);
const M = [malla(p => une(P, p, suela), [-14, -96, -60], [19, 88, 60], 1.15, 4), malla(p => une(puno, p), [-10, -6, -7], [6, 7, 7], .62, 2), malla(p => une(abierta, p), [-5, -5, -9], [17, 5, 6], .62, 2)];
// Archivo: por cada malla, cuántos vértices e índices; después posiciones (centésimas de cm, 16 bits) e índices
const cab = new Uint32Array(M.flatMap(m => [m.ver.length, m.ind.length])), tro = [Buffer.from(cab.buffer)];
for (const m of M) { tro.push(Buffer.from(new Int16Array(m.ver.flat().map(v => Math.round(v * 100))).buffer), Buffer.from(new Uint16Array(m.ind).buffer)); if (m.ver.length > 65535) throw Error('demasiados vértices'); }
writeFileSync(new URL('../cuerpo.bin', import.meta.url), Buffer.concat(tro)); console.log(M.map(m => m.ver.length + ' vértices, ' + m.ind.length / 3 + ' triángulos').join(' · '), Buffer.concat(tro).length, 'bytes');
