// Las carreras en 3D: cada una es una pared, tan larga como sus kilómetros, con el perfil de pulso, ritmo o altitud y el color de cada zona. Lienzo 2D, sin librerías.
window.PAISAJE = (() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), SEP = 7, ALTO = 24;
  const tono = (h, k) => { const n = parseInt(h.slice(1), 16), g = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${g(n >> 16)},${g(n >> 8 & 255)},${g(n & 255)})`; };
  const mez = (a, b, t) => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((n >> s & 255) * (1 - t) + (m >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
  // C: [{f, eti, km, fc, al, v, tip(i)}], de la más antigua a la más nueva · zona(ppm): 0 a 4 · colores: 5 · elige(carrera)
  function monta(el, C, { modo = 'pulso', zona, colores, tinta, linea, fondo, elige }) {
    const antes = el._pai; antes?.para();
    el.innerHTML = `<canvas role="img" tabindex="0" aria-label="${C.length} carreras en 3D. Usa las flechas para girar. Los datos están en la lista de carreras."></canvas><div class="tip" hidden></div>`;
    const cv = el.firstChild, tip = el.lastChild, km = Math.max(...C.map(c => c.km)), N = 80; let g = antes?.g ?? { y: 24, p: 30 }, sobre = null, arr = null, raf = 0, t0 = quieto.matches || antes ? 0 : performance.now(), vivo = true, formas = [];
    const todoAl = C.flatMap(c => c.al || []), am = Math.min(...todoAl), ax = Math.max(am + 40, ...todoAl);
    const alto = C.map(c => {
      const o = [];
      for (let i = 0; i < N; i++) {
        const f = c.fc[Math.floor(i / N * c.fc.length)] || 0; let v = 0;
        if (modo === 'pulso') v = f ? (f - 95) / 90 : 0;
        else if (modo === 'altitud') v = c.al?.length ? .06 + .94 * (c.al[Math.floor(i / N * c.al.length)] - am) / (ax - am) : 0;
        else { let k = (i + .5) / N * c.km, q = c.v.at(-1); for (const x of c.v) { if (k <= x[0]) { q = x; break; } k -= x[0]; } v = q ? (480 - q[1] / q[0]) / 270 : 0; }
        o.push(Math.max(.03, Math.min(1, v)) * ALTO);
      }
      return o;
    });
    // Suavizado corto, para que se lea la forma y no el ruido
    if (modo !== 'ritmo') alto.forEach((a, n) => { alto[n] = a.map((_, i) => { const q = a.slice(Math.max(0, i - 1), i + 2); return q.reduce((s, x) => s + x, 0) / q.length; }); });
    function pinta() {
      raf = 0; if (!vivo || !el.isConnected || !el.offsetParent) return;
      const W = cv.clientWidth, H = cv.clientHeight, dp = Math.min(2.5, devicePixelRatio || 1), x = cv.getContext('2d'); if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
      x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, W, H); x.lineJoin = 'round';
      const LARGO = W < 560 ? 84 : 150, a = g.y * Math.PI / 180, b = g.p * Math.PI / 180, prof = (C.length - 1) * SEP, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const cru = (u, v, z) => { const X = u - LARGO / 2, Z = z - prof / 2, rx = X * ca + Z * sa, rz = -X * sa + Z * ca, d = 1 / (1 - (rz * cb) / 620); return [rx * d, (-v * cb + rz * sb) * d, rz]; };
      const esq = [[-2, 0, 0], [LARGO, 0, 0], [-2, 0, prof + 14], [LARGO, 0, prof + 14], [-2, ALTO, 0], [LARGO, ALTO, 0], [-2, ALTO, prof], [LARGO, ALTO, prof]].map(q => cru(...q)), mx = Math.min(...esq.map(q => q[0])), Mx = Math.max(...esq.map(q => q[0])), my = Math.min(...esq.map(q => q[1])), My = Math.max(...esq.map(q => q[1]));
      const ml = W < 560 ? 44 : 62, k = Math.min((W - ml * 2) / (Mx - mx), (H - 44) / (My - my)), ox = ml + (W - ml * 2 - (Mx - mx) * k) / 2 - mx * k, oy = 12 + (H - 44 - (My - my) * k) / 2 - my * k, P = (u, v, z) => { const q = cru(u, v, z); return [ox + q[0] * k, oy + q[1] * k]; };
      const poli = (l, c) => { x.beginPath(); l.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fillStyle = c; x.fill(); };
      // Suelo con los kilómetros
      const paso = km > 30 ? 10 : km > 12 ? 5 : 2, z0 = -SEP * .8, z1 = prof + SEP * .9; x.font = '600 12px Archivo,sans-serif'; x.textAlign = 'center'; x.fillStyle = tinta;
      for (let q = 0; q <= km + .01; q += paso) { const u = q / km * LARGO, A = P(u, 0, z0), B = P(u, 0, z1), T = P(u, 0, z1 + 5); x.strokeStyle = linea; x.lineWidth = 1; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.stroke(); x.fillText(q ? q + ' km' : '0', T[0], T[1] + 9); }
      const t = t0 ? (performance.now() - t0) / 1000 : 9; formas = [];
      const alin = sa >= 0 ? 'right' : 'left', cada = Math.ceil(17 / Math.max(3, Math.abs(P(0, 0, prof)[1] - P(0, 0, prof - SEP)[1]) * .8));
      for (let i = 0; i < C.length; i++) {
        const c = C[i], z = i * SEP, gro = 3.2, L = c.km / km * LARGO, cre = Math.max(0, Math.min(1, (t - i * .045) / .7)), s = 1 - (1 - cre) ** 3, apaga = sobre && sobre.i !== i; if (!s) continue;
        const zt = z - gro / 2, zd = z + gro / 2, pr = P(sa >= 0 ? 0 : LARGO, 0, z), M = Math.max(12, Math.round(N * L / LARGO * 1.2));
        const h = q => { const j = Math.min(N - 1, q * N); const n = Math.floor(j), r = j - n; return modo === 'ritmo' ? alto[i][n] * s : (alto[i][n] * (1 - r) + alto[i][Math.min(N - 1, n + 1)] * r) * s; };
        const js = Array.from({ length: M }, (_, j) => j); if (sa > 0) js.reverse();
        const lado = sa > 0 ? 0 : 1, tapa = () => { const u = lado * L, q = h(lado ? .999 : 0); poli([P(u, 0, zt), P(u, q, zt), P(u, q, zd), P(u, 0, zd)], tono(colores[zona(c.fc[lado ? c.fc.length - 1 : 0] || c.fc.find(Boolean) || 0)], -.45)); };
        for (const j of js) {
          const u0 = j / M * L, u1 = (j + 1) / M * L + .3, h0 = h(j / M), h1 = modo === 'ritmo' ? h0 : h(Math.min(.999, (j + 1) / M)), cz = colores[zona(c.fc[Math.floor(j / M * c.fc.length)] || c.fc.find(Boolean) || 0)], co = apaga ? mez(cz, fondo, .72) : cz;
          poli([P(u0, h0, zt), P(u1, h1, zt), P(u1, h1, zd), P(u0, h0, zd)], tono(co, .3));
          const A = P(u0, 0, zd), B = P(u0, Math.max(h0, h1), zd), gr = x.createLinearGradient(0, B[1], 0, A[1]); gr.addColorStop(0, co); gr.addColorStop(1, tono(co, -.5)); poli([P(u0, h0, zd), P(u1, h1, zd), P(u1, 0, zd), A], gr);
        }
        tapa();
        x.strokeStyle = sobre?.i === i ? tinta : apaga ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.55)'; x.lineWidth = sobre?.i === i ? 2 : 1; x.beginPath(); for (let j = 0; j <= M; j++) { const q = P(j / M * L, h(Math.min(.999, j / M)), zd); j ? x.lineTo(...q) : x.moveTo(...q); } x.stroke();
        const cara = []; for (let j = 0; j <= M; j++) cara.push(P(j / M * L, h(Math.min(.999, j / M)), zd)); cara.push(P(L, 0, zd), P(0, 0, zd)); formas.push({ i, cara, L });
        if (sobre?.i === i) { const u = sobre.q * L, A = P(u, h(Math.min(.999, sobre.q)), zd); x.fillStyle = tinta; x.beginPath(); x.arc(A[0], A[1], 5, 0, 7); x.fill(); sobre.px = A; }
        if ((C.length - 1 - i) % cada === 0 || sobre?.i === i) { x.fillStyle = tinta; x.textAlign = alin; x.font = (sobre?.i === i ? '700' : '500') + ' 12px Archivo,sans-serif'; x.fillText(c.eti, pr[0] - (sa >= 0 ? 8 : -8), pr[1] + 4); }
      }
      if (t < C.length * .045 + .75) pide();
      if (sobre?.px) { tip.textContent = C[sobre.i].tip(sobre.q); tip.hidden = false; const w = tip.offsetWidth / 2; tip.style.left = Math.max(w, Math.min(W - w, sobre.px[0])) + 'px'; tip.style.top = Math.max(tip.offsetHeight + 2, sobre.px[1] - 12) + 'px'; } else tip.hidden = true;
    }
    const pide = () => { if (!raf) raf = requestAnimationFrame(pinta); };
    const dentro = (l, x, y) => { let o = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > y !== l[j][1] > y && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) o = !o; return o; };
    const busca = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (const f of [...formas].reverse()) if (dentro(f.cara, x, y)) { const n = f.cara.length - 3; let q = 0, d = 1e9; for (let j = 0; j <= n; j++) { const v = Math.abs(f.cara[j][0] - x); if (v < d) { d = v; q = j / n; } } return { i: f.i, q }; } return null; };
    cv.addEventListener('pointerdown', e => { arr = { x: e.clientX, y: e.clientY, ...g, gy: g.y, gp: g.p, raton: e.pointerType === 'mouse', m: false }; cv.setPointerCapture(e.pointerId); const s = busca(e); arr.otra = !!s && s.i === sobre?.i; sobre = s; pide(); });
    cv.addEventListener('pointermove', e => { if (arr) { const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (!arr.m && Math.hypot(dx, dy) < 5) return; arr.m = true; sobre = null; g = { y: Math.max(-62, Math.min(62, arr.gy + dx * .3)), p: arr.raton ? Math.max(12, Math.min(62, arr.gp + dy * .25)) : arr.gp }; pide(); return; } const s = busca(e); if (s?.i !== sobre?.i || s?.q !== sobre?.q) { sobre = s; pide(); } });
    cv.addEventListener('pointerup', () => { const a = arr; arr = null; if (a && !a.m && (a.raton || a.otra) && sobre) elige?.(C[sobre.i]); }); cv.addEventListener('pointercancel', () => arr = null);
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !arr && sobre) { sobre = null; pide(); } });
    cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (!d) return; e.preventDefault(); g = { y: Math.max(-62, Math.min(62, g.y + d[0])), p: Math.max(12, Math.min(62, g.p + d[1])) }; pide(); });
    const fuera = e => { if (!el.contains(e.target) && sobre) { sobre = null; pide(); } }; document.addEventListener('pointerdown', fuera);
    const ob = new ResizeObserver(pide); ob.observe(cv); pide(); document.fonts?.ready.then(pide);
    el._pai = { get g() { return g; }, para() { vivo = false; document.removeEventListener('pointerdown', fuera); ob.disconnect(); cancelAnimationFrame(raf); } };
  }
  return { monta };
})();
