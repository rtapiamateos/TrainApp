// Dibujos animados de los ejercicios. Cada uno son dos posturas (a y b); codos y rodillas se calculan para que brazos y piernas no cambien de largo.
// Lienzo de 240 × 200, suelo en y = 190. sh hombro, hip cadera, ha mano, an tobillo, to punta del pie, co codo, ro rodilla. *2 es el otro lado.
window.FIGURAS = (() => {
  const L = { brazo: 32, ante: 31, muslo: 44, pierna: 44 };
  const banco = 'M66 134H186M84 134V190M168 134V190', caja = 'M150 150H214V190H150Z', polea = 'M206 8V190';
  const de = (extra) => ({ sh: [100, 36], hip: [100, 98], an: [100, 184], ...extra });
  const F = {
    banca: { p: banco, carga: 'disco', cab: [26, -6], el: 1, a: { sh: [154, 122], hip: [92, 124], an: [58, 184], ha: [154, 60] }, b: { sh: [154, 122], hip: [92, 124], an: [58, 184], ha: [142, 104], co: [147, 134] } },
    inclinado: { p: 'M60 152H98L150 96M80 152V190M126 124V190', carga: 'disco', el: 1, a: { sh: [138, 98], hip: [88, 140], an: [50, 184], ha: [142, 36] }, b: { sh: [138, 98], hip: [88, 140], an: [50, 184], ha: [128, 78], co: [131, 108] } },
    flexion: { el: 1, a: { sh: [166, 124], hip: [109, 148], an: [28, 180], to: [36, 190], ha: [166, 186] }, b: { sh: [174, 166], hip: [113, 172], an: [28, 180], to: [36, 190], ha: [166, 186], co: [145, 160] } },
    dominada: { alto: 1, p: 'M40 10H200', a: { y: 76 }, b: { y: 34 }, ha: [50, 10] },
    jalon: { alto: 1, sentado: 1, p: 'M120 -20V-8M86 150H154M120 150V190', a: { y: 82, m: 14 }, b: { y: 82, m: 60 }, ha: [50, 0] },
    remoT: { p: 'M58 150L146 94M90 132V190', carga: 'disco', el: -1, a: { sh: [136, 92], hip: [84, 126], an: [50, 184], ha: [138, 154] }, b: { sh: [136, 92], hip: [84, 126], an: [50, 184], ha: [122, 112], co: [108, 84] } },
    remoPolea: { p: 'M70 150H128M98 150V190M206 60V190M172 160L184 190', cable: [206, 100], carga: 'mango', el: 1, a: { sh: [102, 88], hip: [98, 148], an: [172, 172], ha: [162, 96] }, b: { sh: [96, 88], hip: [98, 148], an: [172, 172], ha: [112, 116] } },
    pullover: { p: polea, cable: [206, 10], carga: 'mango', recto: 1, a: { sh: [116, 50], hip: [84, 102], an: [92, 184], ha: [168, 20] }, b: { sh: [112, 48], hip: [84, 102], an: [92, 184], ha: [100, 108] } },
    cara: { p: polea, cable: [206, 34], carga: 'mango', el: -1, a: de({ ha: [160, 34] }), b: de({ ha: [116, 14], co: [84, 30] }) },
    triceps: { p: polea, cable: [150, 6], carga: 'mango', a: de({ co: [98, 68], ha: [126, 56] }), b: de({ co: [98, 68], ha: [106, 98] }) },
    curl: { carga: 'pesa', a: de({ co: [98, 68], ha: [104, 98] }), b: de({ co: [102, 67], ha: [120, 42] }) },
    predicador: { p: 'M58 148H100M80 148V190M112 92L146 132M132 118V190', carga: 'disco', a: { sh: [96, 84], hip: [82, 144], an: [120, 184], co: [118, 107], ha: [140, 129] }, b: { sh: [96, 84], hip: [82, 144], an: [120, 184], co: [118, 107], ha: [128, 78] } },
    pared: { p: 'M70 20V190', a: { sh: [80, 78], hip: [80, 140], an: [124, 184], ro: [124, 140], ha: [104, 132] } },
    bulgara: { p: 'M22 146H72M34 146V190M62 146V190', carga: 'pesa', kn: -1, kn2: -1, a: { sh: [122, 40], hip: [116, 102], an: [136, 184], an2: [62, 140], to2: [54, 146], ha: [122, 102] }, b: { sh: [130, 78], hip: [110, 137], an: [136, 184], an2: [62, 140], to2: [54, 146], ha: [130, 140] } },
    hipthrust: { p: 'M26 134H84V190H26Z', disco: 'hip', el: 1, a: { sh: [80, 126], hip: [122, 172], an: [172, 184], ha: [122, 152] }, b: { sh: [78, 130], hip: [140, 132], an: [182, 184], ha: [134, 116] } },
    muerto: { carga: 'disco', kn: -1, el: 1, a: { sh: [132, 82], hip: [84, 122], an: [112, 180], ha: [124, 144] }, b: { sh: [110, 34], hip: [108, 96], an: [110, 182], ha: [112, 97] } },
    curlFemoral: { p: 'M66 142H126M70 142L58 74M96 142V190', rodillo: 1, a: { sh: [70, 78], hip: [84, 138], ro: [128, 138], an: [171, 130], ha: [92, 128] }, b: { sh: [70, 78], hip: [84, 138], ro: [128, 138], an: [106, 176], ha: [92, 128] } },
    extension: { p: 'M66 142H126M70 142L58 74M96 142V190', rodillo: 1, a: { sh: [70, 78], hip: [84, 138], ro: [128, 138], an: [124, 182], ha: [92, 128] }, b: { sh: [70, 78], hip: [84, 138], ro: [128, 138], an: [171, 132], ha: [92, 128] } },
    gemelo: { p: 'M104 184H140V190H104Z', a: de({ an: [100, 186], to: [116, 182], ha: [104, 98] }), b: { sh: [106, 22], hip: [106, 84], an: [104, 170], to: [116, 182], ha: [110, 84] } },
    gemeloSentado: { p: 'M52 142H100M76 142V190M124 184H160V190H124Z', disco: 'ro', a: { sh: [76, 78], hip: [80, 140], ro: [124, 142], an: [120, 186], to: [136, 182], ha: [118, 126] }, b: { sh: [76, 78], hip: [80, 140], ro: [124, 126], an: [124, 170], to: [136, 182], ha: [118, 112] } },
    tibial: { p: 'M78 14V190', a: { sh: [90, 38], hip: [92, 100], an: [120, 183], to: [135, 188], ha: [94, 100] }, b: { sh: [90, 38], hip: [92, 100], an: [120, 183], to: [130, 170], ha: [94, 100] } },
    cajon: { p: 'M140 146H212V190H140Z', kn: -1, el: 1, a: { sh: [106, 74], hip: [74, 127], an: [92, 184], ha: [64, 108] }, b: { sh: [184, 32], hip: [160, 90], an: [172, 140], ha: [222, 40] } },
    rueda: { rueda: 1, recto: 1, a: { sh: [128, 116], hip: [86, 150], ro: [64, 186], an: [22, 186], to: [10, 180], ha: [132, 178] }, b: { sh: [148, 152], hip: [92, 168], ro: [58, 186], an: [16, 186], to: [6, 180], ha: [204, 178] } },
    colgado: { p: 'M70 10H170', recto: 1, kn: -1, a: { sh: [118, 72], hip: [118, 134], an: [116, 190], to: [128, 194], ha: [118, 10] }, b: { sh: [118, 72], hip: [122, 132], ro: [160, 112], an: [166, 156], ha: [118, 10] } },
    deadbug: { recto: 1, cab: [-24, -4], dos: 1, a: { sh: [84, 178], hip: [146, 180], ro: [146, 136], an: [190, 136], to: [192, 122], ro2: [146, 136], an2: [190, 136], to2: [192, 122], ha: [84, 116], ha2: [84, 116] }, b: { sh: [84, 178], hip: [146, 180], ro: [189, 172], an: [232, 172], to: [234, 158], ro2: [146, 136], an2: [190, 136], to2: [192, 122], ha: [24, 164], ha2: [84, 116] } },
    plancha: { a: { sh: [168, 146], hip: [108, 158], an: [24, 180], to: [32, 190], co: [168, 178], ha: [198, 184] } },
    landmine: { p: 'M8 190L10 184', barra: [10, 188], a: de({ sh: [104, 37], co: [94, 66], ha: [122, 52] }), b: { sh: [110, 38], hip: [102, 98], an: [100, 184], ha: [154, 4] } },
    puente: { cab: [-24, 2], el: 1, a: { sh: [60, 182], hip: [122, 180], an: [158, 184], ha: [121, 186] }, b: { sh: [60, 180], hip: [114, 148], an: [158, 184], ha: [121, 186] } },
    psoas: { a: { sh: [104, 76], hip: [102, 138], ro: [146, 142], an: [146, 184], ro2: [90, 182], an2: [46, 184], to2: [34, 180], ha: [126, 128] }, b: { sh: [120, 77], hip: [118, 139], ro: [158, 142], an: [146, 184], ro2: [90, 182], an2: [46, 184], to2: [34, 180], ha: [138, 128] } },
    rodillaPared: { p: 'M182 20V190', a: { sh: [112, 78], hip: [104, 140], ro: [146, 142], an: [146, 184], to: [162, 188], ro2: [82, 180], an2: [40, 184], to2: [28, 180], ha: [140, 126] }, b: { sh: [130, 82], hip: [122, 142], ro: [166, 146], an: [146, 184], to: [162, 188], ro2: [88, 180], an2: [44, 184], to2: [32, 180], ha: [178, 96] } },
    lateral: { frente: 1, carga: 'pesa', a: { ha: [26, 60] }, b: { ha: [80, 6] } },
    cruces: { frente: 1, carga: 'mango', poleas: 1, a: { ha: [76, -22] }, b: { ha: [6, 40] } },
  };
  const mez = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  // Articulación intermedia de un brazo o una pierna, dados sus extremos y hacia dónde dobla
  const dobla = (p, q, l1, l2, s) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.min(l1 + l2 - .01, Math.max(Math.hypot(dx, dy), 1)), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)), n = Math.hypot(dx, dy) || 1;
    return [p[0] + m * dx / n - s * h * dy / n, p[1] + m * dy / n + s * h * dx / n];
  };
  const pinta = (id, t) => {
    const f = F[id], A = f.a, B = f.b || A, g = {}, ln = (c, ...q) => `<polyline class="${c}" points="${q.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}"/>`, ci = (c, p, r) => `<circle class="${c}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/>`;
    for (const k in A) g[k] = Array.isArray(A[k]) ? mez(A[k], B[k] || A[k], t) : A[k] + (B[k] - A[k]) * t;
    for (const k in B) if (!A[k]) g[k] = null;
    let s = `<path class="sue" d="M4 191H236"/>`;
    if (f.p) s += `<path class="ob" d="${f.p}"/>`;
    if (f.alto) { // de espaldas, colgado de la barra o sentado en la polea
      const c = 120, y = g.y, by = f.sentado ? g.m : 10;
      s += f.sentado ? ln('cu', [c - 12, y + 60], [c - 26, y + 66], [c - 28, 186]) + ln('cu', [c + 12, y + 60], [c + 26, y + 66], [c + 28, 186]) + ln('cab2', [c, -10], [c, by]) + ln('bar', [c - 62, by], [c + 62, by]) : ln('cu', [c - 12, y + 58], [c - 15, y + 100], [c - 9, y + 128]) + ln('cu', [c + 12, y + 58], [c + 15, y + 100], [c + 9, y + 128]);
      s += `<path class="cu lleno" d="M${c - 20} ${y}H${c + 20}L${c + 12} ${y + 58}H${c - 12}Z"/>` + ci('cab', [c, y - 26], 13);
      for (const z of [-1, 1]) { const h = [c + z * 22, y + 2], q = [c + z * f.ha[0], by]; s += ln('cu br', h, dobla(h, q, 38, 37, z), q) + ci('pes', q, 4); }
      return s;
    }
    if (f.frente) {
      const y = 44, c = 120, m = g.ha;
      if (f.poleas) s += `<path class="ob" d="M6 4V190M234 4V190"/>`;
      s += ln('cu', [c - 12, 100], [c - 18, 144], [c - 20, 186]) + ln('cu', [c + 12, 100], [c + 18, 144], [c + 20, 186]) + `<path class="cu lleno" d="M${c - 20} ${y}H${c + 20}L${c + 12} 100H${c - 12}Z"/>` + ci('cab', [c, 18], 13);
      for (const z of [-1, 1]) {
        const h = [c + z * 22, y + 2], q = [h[0] + z * m[0] * (f.poleas ? 1 : .72), y + m[1]], co = [(h[0] + q[0]) / 2 + z * 5, (h[1] + q[1]) / 2 + (f.poleas ? 5 : -2)];
        if (f.poleas) s += ln('cab2', q, [c + z * 114, 8]);
        s += ln('cu br', h, co, q) + (f.carga === 'pesa' ? ci('pes', q, 7) : ci('pes', q, 4));
      }
      return s;
    }
    const an = p => Math.atan2(p[1] - g.sh[1], p[0] - g.sh[0]);
    if (f.recto) { // brazos rectos: giran alrededor del hombro
      let u = Math.atan2(A.ha[1] - A.sh[1], A.ha[0] - A.sh[0]), v = Math.atan2(B.ha[1] - B.sh[1], B.ha[0] - B.sh[0]);
      if (id === 'pullover' && v < u) v += 2 * Math.PI; if (id === 'deadbug') { if (v > 0) v -= 2 * Math.PI; if (v < u - Math.PI) v += 2 * Math.PI; }
      const w = u + (v - u) * t; g.ha = [g.sh[0] + 62 * Math.cos(w), g.sh[1] + 62 * Math.sin(w)];
    }
    const cod = A.co && B.co ? g.co : B.co ? mez(dobla(g.sh, A.ha, L.brazo, L.ante, f.el || 1), B.co, t) : A.co && f.b ? mez(A.co, dobla(B.sh, B.ha, L.brazo, L.ante, 1), t) : A.co ? g.co : dobla(g.sh, g.ha, L.brazo, L.ante, f.el || 1);
    const rod = (k, a, s2) => A[k] && B[k] ? g[k] : B[k] ? mez(dobla(A.hip, A[a], L.muslo, L.pierna, s2), B[k], t) : dobla(g.hip, g[a], L.muslo, L.pierna, s2);
    const pie = (a, to) => g[to] || [g[a][0] + 15, g[a][1] + 4];
    if (g.an2) s += ln('cu le', g.hip, rod('ro2', 'an2', f.kn2 || -1), g.an2, pie('an2', 'to2'));
    if (g.ha2) s += ln('cu le', g.sh, g.ha2);
    const ro = rod('ro', 'an', f.kn || -1); g.ro = ro;
    if (f.cable) s += ln('cab2', g.ha, f.cable);
    if (f.barra) s += ln('bar', f.barra, g.ha);
    s += ln('cu', g.hip, ro, g.an, pie('an', 'to')) + ln('cu tr', g.sh, g.hip);
    const n = Math.hypot(g.sh[0] - g.hip[0], g.sh[1] - g.hip[1]) || 1, cab = f.cab ? [g.sh[0] + f.cab[0], g.sh[1] + f.cab[1]] : [g.sh[0] + 24 * (g.sh[0] - g.hip[0]) / n + 2, g.sh[1] + 24 * (g.sh[1] - g.hip[1]) / n];
    s += ci('cab', cab, 13);
    if (f.carga === 'disco') s += ci('dis', g.ha, 17);
    if (f.disco) s += ci('dis', f.disco === 'hip' ? [g.hip[0] - 4, g.hip[1] - 16] : [ro[0] - 6, ro[1] - 12], f.disco === 'hip' ? 17 : 10);
    if (f.rueda) s += ci('dis', [g.ha[0], 180], 10);
    if (f.rodillo) s += ci('pes', g.an, 8);
    s += ln('cu br', g.sh, cod, g.ha);
    if (f.carga === 'pesa') s += ci('pes', g.ha, 8); else if (f.carga) s += ci('pes', g.ha, 4);
    return s;
  };
  // Mueve las figuras visibles. Tocar una la para; si el móvil pide menos movimiento, no arrancan solas.
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let vivo = 0;
  const paso = ms => {
    const v = [...document.querySelectorAll('.fig[data-f]')].filter(e => e.offsetParent);
    vivo = v.length ? requestAnimationFrame(paso) : 0;
    for (const e of v) if (e.dataset.p !== '1' && F[e.dataset.f].b) {
      const q = (ms / 3200) % 1, t = q < .4 ? q / .4 : q < .5 ? 1 : q < .9 ? 1 - (q - .5) / .4 : 0;
      e.querySelector('svg').innerHTML = pinta(e.dataset.f, t * t * (3 - 2 * t));
    }
  };
  document.addEventListener('click', e => { const b = e.target.closest('.fig[data-f]'); if (!b || !F[b.dataset.f].b) return; b.dataset.p = b.dataset.p === '1' ? '0' : '1'; b.querySelector('span').textContent = b.dataset.p === '1' ? 'Reproducir' : 'Parar'; });
  document.addEventListener('toggle', e => { if (e.target.open && e.target.querySelector?.('.fig') && !vivo) vivo = requestAnimationFrame(paso); }, true);
  return {
    hay: id => !!F[id], ids: Object.keys(F), pinta,
    html: (id, n) => { const q = quieto.matches || !F[id].b; return `<button type="button" class="fig" data-f="${id}" data-p="${q ? 1 : 0}" aria-label="Dibujo del ejercicio: ${n}"><svg viewBox="0 -22 240 218" aria-hidden="true">${pinta(id, 0)}</svg>${F[id].b ? `<span>${q ? 'Reproducir' : 'Parar'}</span>` : ''}</button>`; },
  };
})();
