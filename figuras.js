// Animaciones de los ejercicios: un cuerpo en 3D dibujado en un lienzo, sin librerías ni imágenes de nadie.
// Medidas en centímetros. x hacia delante, y hacia arriba, z hacia la derecha de quien entrena. Las posturas están en posturas.js.
window.FIGURAS = (() => {
  const V = {
    s: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], r: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], x: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    p: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], c: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    l: a => Math.hypot(a[0], a[1], a[2]), m: (a, b, t = .5) => a.map((v, i) => v + (b[i] - v) * t),
  };
  V.n = a => { const l = V.l(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  V.q = (a, u) => V.n(V.s(a, u, -V.p(a, u))); // parte de a perpendicular a u
  const L = { muslo: 43, pierna: 43, brazo: 30, ante: 31, tronco: 50, hombro: 18, cadera: 9 };
  const PIEL = '#c3d0e6', PANT = '#24386b', TINTA = '#0c1c3a', AZUL = '#1f5eff', ACERO = '#8c99b0', GOMA = '#19b5ea', TAPIZ = '#3a4f7d', CLARO = '#dfe8f5';

  // Codo o rodilla a partir de los extremos y de hacia dónde apunta
  function dobla(a, b, l1, l2, polo) {
    const d = V.r(b, a), D = Math.min(l1 + l2 - .05, Math.max(V.l(d), Math.abs(l1 - l2) + .5)), u = V.n(d), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
    return { j: V.s(V.s(a, u, k), V.q(polo, u), h), f: V.s(a, u, D), falta: V.l(d) - D };
  }

  // De la postura (números) a las articulaciones. Cada mano o pie se da de una de estas formas:
  // w: punto del mundo · d y r: dirección desde el hombro o la cadera y cuánto se estira · b y a: dirección de cada tramo · o: punto respecto al pecho [frente, arriba, fuera]
  function articula(p) {
    const J = { P: p.p, u: V.n(p.u || [0, 1, 0]) }, f0 = p.f || [1, 0, 0];
    J.f = V.q(f0, J.u); J.s = V.c(J.f, J.u); J.fc = p.fc ? V.q(p.fc, J.u) : J.f; J.sc = V.c(J.fc, J.u);
    J.C = V.s(J.P, J.u, L.tronco * (1 - Math.abs(p.c || 0) * .006)); J.M = V.s(V.m(J.P, J.C, .52), J.f, -(p.c || 0));
    J.falta = 0;
    for (const [k, z] of [['r', 1], ['l', -1]]) {
      const H = J['H' + k] = V.s(J.C, J.sc, z * L.hombro), h = p['h' + k], fuera = V.x(J.sc, z);
      const loc = v => V.s(V.s(V.x(J.fc, v[0]), J.u, v[1]), fuera, v[2]);
      let e = h.e || (h.eo ? loc(h.eo) : [-1, -.2, .3 * z]);
      if (h.b) { J['E' + k] = V.s(H, V.n(h.b), L.brazo); J['W' + k] = V.s(J['E' + k], V.n(h.a), L.ante); e = V.r(V.x(V.n(h.b), 1), V.n(h.a)); if (V.l(e) < .12) e = h.e || [-1, 0, 0]; }
      else {
        const t = h.w || (h.o ? V.s(J.C, loc(h.o)) : V.s(H, V.n(h.d), (h.r ?? .97) * (L.brazo + L.ante))), q = dobla(H, t, L.brazo, L.ante, e);
        J['E' + k] = q.j; J['W' + k] = q.f; J.falta = Math.max(J.falta, q.falta);
      }
      J['pe' + k] = V.q(e, V.n(V.r(J['E' + k], H)));
      const X = J['X' + k] = V.s(J.P, J.s, z * L.cadera), g = p['p' + k], lp = v => V.s(V.s(V.x(J.f, v[0]), J.u, v[1]), J.s, v[2] * z);
      let o = g.e || [1, 0, .1 * z];
      if (g.m || g.lm) { const m = V.n(g.m || lp(g.lm)), s = V.n(g.s || lp(g.ls)); J['K' + k] = V.s(X, m, L.muslo); J['A' + k] = V.s(J['K' + k], s, L.pierna); o = V.r(m, s); if (V.l(o) < .12) o = g.e || J.f; }
      else { const q = dobla(X, g.w || V.s(X, V.n(g.d), (g.r ?? .99) * 86), L.muslo, L.pierna, o); J['K' + k] = q.j; J['A' + k] = q.f; J.falta = Math.max(J.falta, q.falta); }
      const sh = V.n(V.r(J['A' + k], J['K' + k])); const um = V.n(V.r(J['K' + k], X)), po = J['po' + k] = V.q(V.s(V.x(sh, -1), V.n(o), .15), um); J['ps' + k] = V.q(V.s(um, po, .3), sh);
      const t = J['T' + k] = V.n(g.t || (g.lt ? lp(g.lt) : V.s(J['ps' + k], sh, .05))); let dn = V.s(sh, t, -V.p(sh, t)); if (V.l(dn) < .25) dn = V.x(J['ps' + k], -1);
      J['D' + k] = V.n(dn);
    }
    const n = J.n = V.n(p.n || V.s(J.u, J.fc, .12)); J.G = V.s(J.C, n, 20.4); J.cara = V.q(p.ca || J.fc, n);
    return J;
  }

  // Piezas: [tipo, puntos, color, …]. Las formas redondeadas son la envolvente de varias esferas
  const bola = (pts, col, x = {}) => ({ k: 'b', pts, col, ...x });
  const linea = (pts, col, g, x = {}) => ({ k: 'l', pts, col, g, ...x });
  const caja = (c, h, col, u = [1, 0, 0], v = [0, 1, 0], x = {}) => ({ k: 'c', c, h, col, u: V.n(u), v: V.n(v), w: V.c(V.n(u), V.n(v)), ...x });
  const disco = (c, n, r, g, col = TINTA, x = {}) => ({ k: 'd', c, n: V.n(n), r, g, col, ...x });

  const MUS = { pecho: 'pecho', dorsal: 'dorsal', alta: 'espalda alta', hombro: 'hombro', biceps: 'bíceps', triceps: 'tríceps', abd: 'abdomen', obli: 'oblicuos', gluteo: 'glúteo', cuad: 'cuádriceps', isq: 'isquios', adu: 'aductores', gemelo: 'gemelo', tibial: 'tibial', lumbar: 'espalda baja', serrato: 'serrato', psoas: 'psoas', ante: 'agarre' };
  function cuerpo(J, mus = [], aire = 0, gz = 2.5) {
    const o = [], on = (m, k) => mus.includes(m) || mus.includes(m + ':' + k), col = (m, k) => on(m, k) ? AZUL : PIEL, { C, M, P, u, f, s, fc, sc } = J, pt = (b, a, c, d) => V.s(V.s(V.s(b, u, a), fc, c), sc, d), pp = (b, a, c, d) => V.s(V.s(V.s(b, u, a), f, c), s, d);
    const uc = V.n(V.r(C, M)), pc = (a, c, d) => V.s(V.s(V.s(C, uc, a), fc, c), sc, d);
    // Tronco
    o.push(bola([[pc(-3, 0, 9), 8.5], [pc(-3, 0, -9), 8.5], [pc(-15, 1, 7), 9.5 + aire], [pc(-15, 1, -7), 9.5 + aire], [V.s(M, s, 5), 8.6 + aire * .8], [V.s(M, s, -5), 8.6 + aire * .8]], PIEL, { z: -2 }));
    o.push(bola([[V.s(M, s, 5), 8.6 + aire * .8], [V.s(M, s, -5), 8.6 + aire * .8], [pp(P, 5, 0, 6), 9], [pp(P, 5, 0, -6), 9]], PIEL, { z: -2 }));
    o.push(bola([[pp(P, 5, 0, 6), 9.4], [pp(P, 5, 0, -6), 9.4], [pp(P, -3, 0, 7), 9.6], [pp(P, -3, 0, -7), 9.6]], PANT, { z: -1 }));
    for (const z of [1, -1]) {
      o.push(bola([[pc(-7, 6 + aire * .6, z * 11), 4.8], [pc(-10, 6.8 + aire * .6, z * 5.4), 5.8]], col('pecho')));
      if (on('dorsal')) o.push(bola([[pc(-10, -4, z * 12), 5.5], [pc(-20, -4.5, z * 9), 5.5], [V.s(V.s(M, f, -4.5), s, z * 4), 3.5]], AZUL));
      if (on('alta')) o.push(bola([[pc(-3, -6, z * 6), 4.5], [pc(-12, -6.5, z * 4.5), 4]], AZUL));
      if (on('serrato')) o.push(bola([[pc(-13, 1, z * 14), 3.6], [pc(-20, 2, z * 12.5), 3.4]], AZUL));
      if (on('obli')) o.push(bola([[V.s(V.s(M, s, z * 11), f, 2.5), 3.4], [pp(P, 11, 3, z * 11), 3.6]], AZUL));
      if (on('lumbar')) o.push(bola([[V.s(V.s(M, f, -6.5), s, z * 3), 3], [pp(P, 9, -6.5, z * 3.2), 3]], AZUL));
      o.push(bola([[pp(P, -2, -5, z * 6), 7.2], [pp(P, -6, -3.5, z * 7.5), 6.2]], on('gluteo', z > 0 ? 'r' : 'l') ? AZUL : PANT, { z: on('gluteo', z > 0 ? 'r' : 'l') ? gz : 0 }));
      o.push(bola([[pc(6, -1.5, 0), 4.6], [pc(1, -1.5, z * 12), 5]], PIEL));
      if (on('psoas', z > 0 ? 'r' : 'l')) o.push(bola([[pp(P, 7, 7, z * 5), 3.6], [pp(P, -5, 7, z * 8.5), 3.8]], AZUL, { z: 2 }));
    }
    if (on('abd')) o.push(bola([[pc(-22, 6.5, 0), 4.6], [V.s(M, f, 5.8), 4.8], [pp(P, 9, 5.8, 0), 4.6]], AZUL)); else o.push(bola([[pc(-22, 5, 0), 5], [pp(P, 10, 4, 0), 5]], PIEL));
    // Cuello y cabeza
    const { n, G, cara } = J, g = (a, b) => V.s(V.s(G, n, a), cara, b);
    o.push(bola([[pc(0, -.5, 0), 6.6], [g(-6, -1), 5.4]], PIEL));
    o.push(bola([[g(3, 1.6), 9], [g(-5.5, 4), 5.6]], PIEL, { z: .5 })); o.push(bola([[g(0, 10.6), 1.7], [g(2.5, 9.8), 1.2]], PIEL, { z: 1 }));
    o.push(bola([[g(5.6, -.8), 9.3], [g(2.4, -3.4), 7.2]], TINTA));
    for (const z of [1, -1]) o.push(bola([[V.s(g(0, .2), V.c(cara, n), z * 8.6), 2]], PIEL, { z: 1.5 }));
    for (const [k, z] of [['r', 1], ['l', -1]]) {
      const H = J['H' + k], E = J['E' + k], W = J['W' + k], X = J['X' + k], K = J['K' + k], A = J['A' + k], e = J['pe' + k], ub = V.n(V.r(E, H)), ua = V.n(V.r(W, E)), mu = V.m(E, W, .86);
      o.push(bola([[H, 5.6], [V.m(H, E, .55), 5], [E, 3.9]], PIEL));
      const ov = (A, B, medio, dir, l, c, x = 0) => bola(l.map(([t, d, r]) => [V.s(V.m(A, B, t), dir, d), r]), c, { z: x, dz: V.x(V.r(B, A), medio - l.reduce((a, q) => a + q[0], 0) / l.length) });
      o.push(ov(H, E, .52, e, [[.4, -1.9, 3.5], [.74, -1.6, 3.2]], col('biceps', k)));
      o.push(ov(H, E, .52, e, [[.3, 1.9, 3.6], [.7, 1.4, 3.1]], col('triceps', k)));
      o.push(bola([[V.s(H, ub, -.4), 6.8], [V.s(H, ub, 7), 5.2]], col('hombro', k)));
      o.push(bola([[E, 3.7], [V.m(E, W, .28), 4], [mu, 2.7]], on('ante', k) ? AZUL : PIEL)); o.push(bola([[mu, 2.9], [V.s(W, ua, 1), 3.6]], PIEL, { z: .5 }));
      const um = V.n(V.r(K, X)), us = V.n(V.r(A, K)), po = J['po' + k], ps = J['ps' + k], dentro = V.x(V.c(po, um), -z), en = V.p(dentro, V.x(s, -z)) >= 0 ? dentro : V.x(dentro, -1);
      o.push(bola([[X, 8], [V.m(X, K, .5), 7], [K, 5.3]], PIEL)); o.push(ov(X, K, .5, po, [[0, 0, 8.8], [.34, 0, 8]], PANT, .3));
      o.push(ov(X, K, .5, po, [[on('cuad', k) ? .3 : .45, 3, 5.6], [.82, 1.6, 4.4]], col('cuad', k), .5));
      if (on('isq', k)) o.push(ov(X, K, .5, po, [[.3, -3.4, 5.5], [.84, -1.6, 4]], AZUL, 1.3));
      if (on('adu', k)) o.push(ov(X, K, .5, en, [[.2, 3.4, 5.4], [.68, 2, 4.4]], AZUL, .6));
      o.push(bola([[K, 5.1], [V.m(K, A, .45), 4.4], [A, 3.3]], PIEL));
      o.push(ov(K, A, .48, ps, [[.18, -2.2, 4.3], [.4, -2.1, 4], [.62, -.8, 2.9]], col('gemelo', k), on('gemelo', k) ? .7 : 0));
      if (on('tibial', k)) o.push(ov(K, A, .48, ps, [[.2, 2.4, 3], [.75, 1.4, 2.5]], AZUL, .4));
      const T = J['T' + k], D = J['D' + k], pf = (a, b) => V.s(V.s(A, T, a), D, b);
      o.push(bola([[A, 3.7], [pf(-4.5, 4), 4], [pf(6, 3), 4]], TINTA)); o.push(bola([[pf(-4.5, 4), 4], [pf(6, 3.4), 4], [pf(14, 5), 3]], TINTA));
    }
    return o;
  }

  // Curva suave por las posturas: se para donde hay pausa y sigue de largo donde no
  const CICLO = new Map();
  function ciclo(id) {
    if (CICLO.has(id)) return CICLO.get(id);
    const F = window.POSTURAS[id], k = F.s.map(([p, pausa = 0, mueve = 1]) => ({ p, pausa, mueve })), T = k.reduce((a, x) => a + x.pausa + x.mueve, 0);
    let t = 0; for (const x of k) { x.t0 = t; x.t1 = t + x.pausa; t = x.t1 + x.mueve; }
    const c = { k, T }; CICLO.set(id, c); return c;
  }
  const mezcla = (f, ...a) => { const x = a[0]; if (typeof x === 'number') return f(...a); if (Array.isArray(x)) return x.map((_, i) => mezcla(f, ...a.map(v => v[i]))); if (x && typeof x === 'object') { const o = {}; for (const i in x) o[i] = a.every(v => v[i] !== undefined) ? mezcla(f, ...a.map(v => v[i])) : x[i]; return o; } return x; };
  function postura(id, seg) {
    const F = window.POSTURAS[id]; if (F.fn) return F.fn(seg);
    const { k, T } = ciclo(id), n = k.length; if (n === 1) return k[0].p;
    const t = seg % T; let i = k.findIndex((x, j) => t >= x.t0 && t < (k[j + 1]?.t0 ?? T)); if (i < 0) i = 0;
    const a = k[i], b = k[(i + 1) % n]; if (t <= a.t1) return a.p;
    const q = (t - a.t1) / a.mueve, z = k[(i - 1 + n) % n], c = k[(i + 2) % n], ma = a.pausa ? 0 : 1, mb = b.pausa ? 0 : 1, h = a.mueve;
    const q2 = q * q, q3 = q2 * q, A = 2 * q3 - 3 * q2 + 1, B = q3 - 2 * q2 + q, C = -2 * q3 + 3 * q2, E = q3 - q2;
    return mezcla((v0, v1, vz, vc) => A * v0 + B * ma * h * (v1 - vz) / (h + z.mueve) + C * v1 + E * mb * h * (vc - v0) / (h + b.mueve), a.p, b.p, z.p, c.p);
  }

  const luz = (h, k) => { const n = parseInt(h.slice(1), 16), g = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${g(n >> 16)},${g(n >> 8 & 255)},${g(n & 255)})`; };
  function envuelve(q) {
    q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const m = l => { const o = []; for (const p of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
    return m(q).concat(m(q.reverse()));
  }
  const GI = Array.from({ length: 20 }, (_, i) => [Math.cos(i * Math.PI / 10), Math.sin(i * Math.PI / 10)]);
  const camara = (gi, al) => { const a = gi * Math.PI / 180, b = al * Math.PI / 180, z = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], x = [Math.cos(a), 0, -Math.sin(a)], y = V.c(z, x); return p => [V.p(p, x), -V.p(p, y), V.p(p, z)]; };

  function escena(id, seg) {
    const F = window.POSTURAS[id], p = postura(id, seg), J = articula(p), resp = Math.sin(seg * (F.resp ? 1.05 : 1.9)) * .5 + .5;
    const o = cuerpo(J, F.m, resp * (F.resp || .35), F.gz);
    if (F.otro) o.push(...cuerpo(articula(F.otro(seg)), []));
    if (F.x) o.push(...F.x(J, seg, p));
    return { o, J };
  }
  // Encaje: lo que ocupa la figura en todo su recorrido
  function encaja(id, gi, al) {
    const c = camara(gi, al), T = dura(id); let a = [1e9, 1e9], b = [-1e9, -1e9];
    for (let i = 0; i < 10; i++) for (const q of escena(id, T * i / 10).o) {
      if (q.libre) continue;
      const l = q.k === 'b' ? q.pts : q.k === 'l' ? q.pts.map(p => [p, 1]) : q.k === 'd' ? [[q.c, q.r]] : [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]].map(k => [V.s(V.s(V.s(q.c, q.u, k[0] * q.h[0]), q.v, k[1] * q.h[1]), q.w, k[2] * q.h[2]), 0]);
      for (const [p, r] of l) { const v = c(p); for (const j of [0, 1]) { a[j] = Math.min(a[j], v[j] - r); b[j] = Math.max(b[j], v[j] + r); } }
    }
    return { a, b };
  }
  const dura = id => window.POSTURAS[id].fn ? window.POSTURAS[id].T : ciclo(id).T;

  function dibuja(ctx, W, H, id, seg, gi, al, enc, dp = 2) {
    const c = camara(gi, al), m = 10, k = Math.min((W - 2 * m) / (enc.b[0] - enc.a[0]), (H - 2 * m) / (enc.b[1] - enc.a[1]), 1.9), ox = W / 2 - k * (enc.a[0] + enc.b[0]) / 2, oy = H - m - k * enc.b[1] - Math.max(0, (H - 2 * m - k * (enc.b[1] - enc.a[1])) / 2);
    const P = p => { const v = c(p); return [ox + v[0] * k, oy + v[1] * k, v[2]]; };
    ctx.clearRect(0, 0, W, H); ctx.lineJoin = ctx.lineCap = 'round';
    if (window.CUERPO3D?.estado === 'si') {
      const F = window.POSTURAS[id], p = postura(id, seg), J = articula(p), aire = (Math.sin(seg * (F.resp ? 1.05 : 1.9)) * .5 + .5) * (F.resp || .35), e = c([1, 0, 0]), f = c([0, 1, 0]), g = c([0, 0, 1]);
      if (window.CUERPO3D.pinta(ctx, W, H, dp, { F, id, J, aire, J2: F.otro && articula(F.otro(seg)), x: F.x?.(J, seg, p) }, { x: [e[0], f[0], g[0]], y: [-e[1], -f[1], -g[1]], z: [e[2], f[2], g[2]] }, { k, ox, oy })) return;
    }
    const { o, J } = escena(id, seg);
    const poli = (q, f) => { ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); };
    // Sombra en el suelo, más suave cuanto más lejos está el cuerpo
    for (const q of [J.P, J.C, J.M, J.G, J.Kr, J.Kl, J.Ar, J.Al, V.s(J.Ar, J.Tr, 9), V.s(J.Al, J.Tl, 9), J.Er, J.El, J.Wr, J.Wl]) { const h = Math.max(0, q[1]), r = 22 + h * .1, a = .2 * Math.max(.1, 1 - h / 110), O = P([q[0], .1, q[2]]), A = P([q[0] + r, .1, q[2]]), B = P([q[0], .1, q[2] + r]), gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(40,70,130,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(40,70,130,0)'); ctx.save(); ctx.transform(A[0] - O[0], A[1] - O[1], B[0] - O[0], B[1] - O[1], O[0], O[1]); ctx.fillStyle = gr; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
    const L2 = [];
    for (const q of o) {
      if (q.k === 'b') { const e = q.pts.map(([p, r]) => [...P(p), r * k]); L2.push([e.reduce((a, x) => a + x[2], 0) / e.length + (q.z || 0) + (q.dz ? c(q.dz)[2] : 0), q, e]); }
      else if (q.k === 'l') { const e = q.pts.map(P); for (let i = 1; i < e.length; i++) L2.push([(e[i][2] + e[i - 1][2]) / 2 + (q.z || 0), q, [e[i - 1], e[i]]]); }
      else if (q.k === 'd') L2.push([c(q.c)[2] + (q.z || 0), q]);
      else for (const [n, a, b, hn, ha, hb] of [[q.u, q.v, q.w, 0, 1, 2], [q.v, q.u, q.w, 1, 0, 2], [q.w, q.u, q.v, 2, 0, 1]]) for (const z of [1, -1]) { if (c(V.x(n, z))[2] <= 0) continue; const o2 = V.s(q.c, n, z * q.h[hn]); L2.push([c(o2)[2] + (q.z || 0) - (q.atras ? 60 : 0), q, [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(g => P(V.s(V.s(o2, a, g[0] * q.h[ha]), b, g[1] * q.h[hb]))), V.x(n, z)]); }
    }
    L2.sort((a, b) => a[0] - b[0]);
    for (const [, q, e, n] of L2) {
      if (q.k === 'b') {
        const h = e.length > 1 || 1 ? envuelve(e.flatMap(x => GI.map(g => [x[0] + g[0] * x[3], x[1] + g[1] * x[3]]))) : 0, a = e[0], b = e.at(-1), R = Math.max(...e.map(x => x[3])), cx = e.reduce((s, x) => s + x[0], 0) / e.length, cy = e.reduce((s, x) => s + x[1], 0) / e.length;
        let nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny); if (l < R * .6) { nx = -.5; ny = -.87; l = 1; } nx /= l; ny /= l; if (nx * -.45 + ny * -.9 < 0) { nx = -nx; ny = -ny; }
        const w = Math.max(R, ...e.map(x => Math.abs((x[0] - cx) * nx + (x[1] - cy) * ny) + x[3])), g = ctx.createLinearGradient(cx + nx * w, cy + ny * w, cx - nx * w, cy - ny * w), osc = q.col === TINTA || q.col === PANT;
        g.addColorStop(0, luz(q.col, osc ? .22 : .42)); g.addColorStop(.42, q.col); g.addColorStop(1, luz(q.col, osc ? -.3 : -.27)); poli(h, g);
      } else if (q.k === 'l') { ctx.beginPath(); ctx.moveTo(e[0][0], e[0][1]); ctx.lineTo(e[1][0], e[1][1]); ctx.strokeStyle = q.col; ctx.lineWidth = Math.max(1.2, q.g * k); ctx.stroke(); }
      else if (q.k === 'd') {
        const u = V.n(Math.abs(q.n[1]) > .9 ? V.c(q.n, [1, 0, 0]) : V.c(q.n, [0, 1, 0])), v = V.c(q.n, u), z = c(q.n)[2] >= 0 ? 1 : -1, ar = (d, r) => GI.map(g => P(V.s(V.s(V.s(q.c, q.n, d), u, g[0] * r), v, g[1] * r)));
        poli(envuelve([...ar(-q.g / 2, q.r), ...ar(q.g / 2, q.r)]), luz(q.col, -.25)); poli(ar(z * q.g / 2, q.r), luz(q.col, .1)); if (q.r > 9) { poli(ar(z * q.g / 2, q.r * .72), luz(q.col, .24)); poli(ar(z * q.g / 2, q.r * .22), ACERO); }
      } else poli(e, luz(q.col, n[1] > .5 ? .22 : c(n)[0] < -.3 ? .04 : -.12));
    }
  }

  // Lienzos en pantalla. Tocar para o sigue; arrastrar de lado gira la vista
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), E = new WeakMap(); let vivo = 0, lento = 0; // lento: fotogramas seguidos que llegan tarde; si son muchos, se pinta con menos detalle
  const estado = b => { let e = E.get(b); if (!e) { const F = window.POSTURAS[b.dataset.f]; e = { t: 0, gi: F.g ?? 25, al: F.h ?? 12, antes: 0 }; E.set(b, e); } return e; };
  function paso(ms) {
    vivo = 0; let alguno = false; const cu = window.CUERPO3D;
    if (cu?.estado === 'nada') cu.carga(); if (cu?.estado === 'carga') { cu.listo(arranca); return; }
    for (const b of document.querySelectorAll('.fig[data-f]')) {
      if (!b.offsetParent) continue; const r = b.getBoundingClientRect(); alguno = true; if (r.bottom < 0 || r.top > innerHeight) continue;
      const e = estado(b), cv = b.querySelector('canvas'), W = cv.clientWidth, H = cv.clientHeight, dp = Math.min(lento > 25 ? 1.5 : 3, devicePixelRatio || 1), mueve = b.dataset.p !== '1';
      if (mueve && e.antes && lento <= 25) lento = ms - e.antes > 45 && ms - e.antes < 400 ? lento + 1 : Math.max(0, lento - 2);
      if (mueve && e.antes) e.t += Math.min(.1, (ms - e.antes) / 1000); e.antes = ms;
      const firma = [W, H, e.gi, mueve ? ms : e.t].join(); if (firma === e.firma) continue; e.firma = firma;
      if (cv.width !== Math.round(W * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
      if (e.eg !== e.gi) { e.enc = encaja(b.dataset.f, e.gi, e.al); e.eg = e.gi; }
      const ctx = cv.getContext('2d'); ctx.setTransform(dp, 0, 0, dp, 0, 0); dibuja(ctx, W, H, b.dataset.f, e.t, e.gi, e.al, e.enc, dp);
    }
    if (alguno) vivo = requestAnimationFrame(paso);
  }
  const arranca = () => { if (!vivo) vivo = requestAnimationFrame(paso); };
  let ar = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest?.('.fig[data-f]'); if (b) ar = { b, x: e.clientX, gi: estado(b).gi, giro: false }; });
  document.addEventListener('pointermove', e => { if (!ar) return; const d = e.clientX - ar.x; if (Math.abs(d) > 6) ar.giro = true; if (ar.giro) { estado(ar.b).gi = ar.gi - d * .7; arranca(); } });
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { const a = ar; ar = null; if (a?.giro) { a.b.dataset.g = 1; setTimeout(() => delete a.b.dataset.g, 50); } });
  document.addEventListener('click', e => { const b = e.target.closest('.fig[data-f]'); if (!b || b.dataset.g) return; b.dataset.p = b.dataset.p === '1' ? '0' : '1'; b.querySelector('span').textContent = b.dataset.p === '1' ? 'Reproducir' : 'Parar'; arranca(); });
  document.addEventListener('toggle', e => { if (e.target.open && e.target.querySelector?.('.fig')) arranca(); }, true);
  const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);
  return {
    V, L, linea, caja, disco, bola, col: { TINTA, AZUL, ACERO, GOMA, TAPIZ, CLARO, PIEL }, articula, postura, escena, encaja, dibuja, dura,
    hay: id => !!window.POSTURAS[id],
    html: (id, n) => { const F = window.POSTURAS[id], q = quieto.matches; return `<button type="button" class="fig" data-f="${id}" data-p="${q ? 1 : 0}" aria-label="Animación del ejercicio: ${n}"><canvas aria-hidden="true"></canvas><span>${q ? 'Reproducir' : 'Parar'}</span></button><p class="fit mus">${F.m?.length ? `<i></i>${F.est ? 'Se estira' : 'Trabaja'}: ${lista(F.m.map(m => MUS[m.split(':')[0]]))}. ` : ''}Arrastra para girar.</p>`; },
  };
})();
