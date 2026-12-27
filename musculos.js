// Mapa muscular en 3D: el mismo cuerpo de las animaciones, de frente y de espaldas, con cada músculo pintado según las series hechas.
window.MUSCULOS = (() => {
  const { V, articula } = window.FIGURAS;
  const NOMBRES = { pecho: 'Pecho', dorsal: 'Dorsal', alta: 'Espalda alta', hombro: 'Hombro', biceps: 'Bíceps', triceps: 'Tríceps', ante: 'Antebrazo', abd: 'Abdomen', obli: 'Oblicuos', serrato: 'Serrato', lumbar: 'Espalda baja', gluteo: 'Glúteo', cuad: 'Cuádriceps', isq: 'Isquios', adu: 'Aductores', gemelo: 'Gemelo', tibial: 'Tibial', psoas: 'Psoas' };
  // Nombres de Hevy: [qué busca, músculos principales, músculos que ayudan]. Gana la primera que encaja
  const REGLAS = [
    [/boxeo|bicicleta|cinta|correr|caminar|estiramiento/i, [], []],
    [/remo/i, ['dorsal', 'alta'], ['biceps']],
    [/brazos rectos|pullover/i, ['dorsal'], ['triceps']],
    [/dominada|jal[oó]n|pull ?up|lat pulldown/i, ['dorsal'], ['biceps', 'alta']],
    [/tir[oó]n a la cara|face pull|encogimiento|p[aá]jaro|deltoides posterior/i, ['alta'], ['hombro']],
    [/curl de pierna|curl femoral|leg curl|isquio/i, ['isq'], []],
    [/hip thrust|empuje de cadera|puente/i, ['gluteo'], ['isq']],
    [/peso muerto|deadlift/i, ['gluteo', 'isq'], ['lumbar', 'cuad']],
    [/aducci[oó]n|aductor/i, ['adu'], []], [/abducci[oó]n|patada de gl/i, ['gluteo'], []],
    [/gemelo|calf/i, ['gemelo'], []], [/tibial/i, ['tibial'], []],
    [/extensi[oó]n de (pierna|cu[aá]driceps)|leg extension/i, ['cuad'], []],
    [/sentadilla|prensa|press de piernas?|zancada|b[uú]lgara|step|squat|lunge|caj[oó]n/i, ['cuad'], ['gluteo', 'adu']],
    [/martillo/i, ['biceps'], ['ante']], [/curl|b[ií]ceps/i, ['biceps'], []],
    [/tr[ií]ceps|press franc[eé]s|patada/i, ['triceps'], []], [/fondos/i, ['triceps'], ['pecho']],
    [/flexi[oó]n|flexiones|push ?up/i, ['pecho'], ['triceps', 'serrato']],
    [/elevaci[oó]n lateral|elevaci[oó]n frontal/i, ['hombro'], []],
    [/press.*(hombro|militar|arnold)|landmine/i, ['hombro'], ['triceps']],
    [/pallof|giro ruso|plancha lateral|oblicu|le[ñn]ador/i, ['obli'], ['abd']],
    [/serrato|deslizamiento/i, ['serrato'], ['hombro']],
    [/plancha|rueda|abdominal|crunch|elevaci[oó]n de (piernas|rodillas)|dead ?bug|hollow/i, ['abd'], ['obli']],
    [/granjero/i, ['ante'], ['alta', 'obli']], [/hiperextensi|lumbar/i, ['lumbar'], ['gluteo']],
    [/press|apertura|cables cruzados|cruces|bench/i, ['pecho'], ['triceps', 'hombro']],
  ];
  const memo = new Map();
  const de = n => { if (!memo.has(n)) memo.set(n, REGLAS.find(r => r[0].test(n)) || null); return memo.get(n); };
  // Una serie cuenta entera para el músculo principal y media para los que ayudan
  function series(sesiones) {
    const m = {}; let total = 0; const fuera = new Set();
    for (const h of sesiones) for (const e of h.ej || []) {
      const r = de(e.n), n = Array.isArray(e.s) ? e.s.length : 1; if (!r) { fuera.add(e.n); continue; } if (!r[1].length) continue;
      total += n; for (const k of r[1]) m[k] = (m[k] || 0) + n; for (const k of r[2]) m[k] = (m[k] || 0) + n / 2;
    }
    return { m, total, fuera: [...fuera] };
  }

  const X = [1, 0, 0], brazo = { d: [0, -1, .24], r: .985, e: [-1, 0, .25] }, pie = { w: [0, 8, 12], e: [1, 0, .12], t: [1, 0, .22] }, iz = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? [v[0], v[1], -v[2]] : v]));
  let J0 = null; const pose = () => J0 ||= articula({ p: [0, 93, 0], u: [0, 1, 0], hr: brazo, hl: iz(brazo), pr: pie, pl: iz(pie) });
  // Dónde se toca cada músculo: punto del cuerpo y hacia qué lado mira
  function puntos() {
    const J = pose(), o = [], t = (id, x, y, z, n) => { for (const s of [1, -1]) o.push([id, [x, 93 + y, z * s], n]); };
    t('pecho', 10, 40, 9, 1); t('abd', 9, 20, 2.5, 1); t('obli', 4, 16, 12, 1); t('serrato', 5, 30, 14, 1); t('psoas', 8, 1, 7, 1);
    t('dorsal', -9, 31, 10, -1); t('alta', -10, 45, 5, -1); t('lumbar', -9, 15, 3, -1); t('gluteo', -10, -4, 8, -1);
    for (const k of ['r', 'l']) {
      const en = (a, b, q, dx, id, n) => o.push([id, V.s(V.m(J[a + k], J[b + k], q), X, dx), n]);
      en('H', 'E', .12, 0, 'hombro', 0); en('H', 'E', .62, 4, 'biceps', 1); en('H', 'E', .58, -4, 'triceps', -1); en('E', 'W', .3, 0, 'ante', 0);
      en('X', 'K', .55, 6, 'cuad', 1); en('X', 'K', .6, -7, 'isq', -1); en('K', 'A', .3, -5, 'gemelo', -1); en('K', 'A', .4, 4, 'tibial', 1);
      const z = k === 'r' ? 1 : -1; o.push(['adu', [1, 93 - 14, 4 * z], 1]);
    }
    return o;
  }
  const camara = (gi, al) => { const a = gi * Math.PI / 180, b = al * Math.PI / 180, z = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], x = [Math.cos(a), 0, -Math.sin(a)]; return { x, y: V.c(z, x), z }; };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => v / 255); };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), nf = x => x.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // el: dónde va · m: {músculo: valor} · uni: texto de la unidad · corto: sin la lista de músculos a cero
  function monta(el, m, { uni = 'series', corto = false, lista = true } = {}) {
    const antes = el._mus; antes?.para();
    const max = Math.max(1, ...Object.values(m)), orden = Object.entries(m).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), cero = Object.keys(NOMBRES).filter(k => !m[k] && k !== 'psoas');
    el.innerHTML = `<div class="mapa"><div class="cuerpos" role="img" aria-label="${esc('Mapa muscular. ' + (orden.slice(0, 4).map(([k, v]) => NOMBRES[k] + (lista ? `, ${nf(v)} ${uni}` : '')).join('; ') || 'Sin datos'))}"><canvas aria-hidden="true"></canvas><span>Frente</span><canvas aria-hidden="true"></canvas><span>Espalda</span><div class="tip" hidden></div></div>${lista ? `<div class="mlista">${orden.map(([k, v]) => `<div data-m="${k}"><span>${NOMBRES[k]}</span><span class="bar"><i style="width:${v / max * 100}%"></i></span><b>${nf(v)}</b></div>`).join('')}${!corto && cero.length && orden.length ? `<p class="fit">Sin series: ${cero.map(k => NOMBRES[k].toLowerCase()).join(', ')}.</p>` : ''}</div>` : ''}</div>`;
    const caja = el.querySelector('.cuerpos'), cvs = [...caja.querySelectorAll('canvas')], tip = caja.querySelector('.tip'), P = puntos();
    let giro = quieto.matches || antes ? 0 : -70, foco = null, raf = 0, arr = null, vivo = true, t0 = 0;
    const cam = i => camara((i ? 270 : 90) - 14 + giro, 5);
    const enc = (W, H) => { const k = Math.min(H / 194, W / 84); return { k, ox: W / 2, oy: H / 2 + 91 * k }; };
    function pinta() {
      raf = 0; if (!vivo || !el.isConnected) return; if (!el.offsetParent) return;
      const C = window.TEMA, col = { base: rgb(C.color('--m0')), c1: rgb(C.color('--m1')), c2: rgb(C.color('--m2')) }, dp = Math.min(2.5, devicePixelRatio || 1);
      const val = {}; for (const [k, v] of orden) val[k] = foco && k !== foco ? .06 : .16 + .84 * v / max;
      cvs.forEach((cv, i) => {
        const W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
        const x = cv.getContext('2d'); x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, W, H);
        if (!window.CUERPO3D.pinta(x, W, H, dp, { F: {}, id: 'calor', J: pose(), aire: .2, calor: { val, ...col } }, cam(i), enc(W, H))) sigue();
      });
      if (giro < 0 && !arr && !quieto.matches && t0) { const t = Math.min(1, (performance.now() - t0) / 1100); giro = -70 * (1 - t) ** 3; if (t < 1) pide(); else giro = 0; }
    }
    // Sin WebGL no hay figuras: queda la lista o, si no la hay, los nombres
    const sin = () => { vivo = false; caja.hidden = true; if (!lista && !el.querySelector('.solo')) { const p = document.createElement('p'); p.className = 'solo'; p.textContent = orden.map(([k]) => NOMBRES[k]).join(', '); el.append(p); } };
    // Aún cargando, no se hace nada; si se ha perdido WebGL, se vuelve a cargar; si no lo hay, queda el texto
    const sigue = () => { const Q = window.CUERPO3D; if (Q.estado === 'nada') { Q.carga(); Q.listo(() => vivo && sigue()); } else if (Q.estado === 'si') pide(); else if (Q.estado === 'no') sin(); };
    const pide = () => { if (!raf) raf = requestAnimationFrame(pinta); };
    const enfoca = k => { if (k === foco) return; foco = k; el.querySelectorAll('[data-m]').forEach(d => d.classList.toggle('si', d.dataset.m === k)); pide(); };
    const cerca = e => {
      const i = cvs.findIndex(c => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; }); if (i < 0) return null;
      const cv = cvs[i], r = cv.getBoundingClientRect(), c = cam(i), q = enc(r.width, r.height); let mejor = null, d0 = 9.5 * q.k;
      for (const [id, p, n] of P) { if (n && n * c.z[0] < .1) continue; const x = q.ox + V.p(p, c.x) * q.k, y = q.oy - V.p(p, c.y) * q.k, d = Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y); if (d < d0) { d0 = d; mejor = { id, x: x + r.left, y: y + r.top }; } }
      return mejor;
    };
    caja.addEventListener('pointerdown', e => { arr = { x: e.clientX, g: giro }; caja.setPointerCapture?.(e.pointerId); toca(e); });
    const toca = e => { const p = cerca(e), r = caja.getBoundingClientRect(); enfoca(p && m[p.id] ? p.id : null); tip.hidden = !p; if (p) { tip.textContent = NOMBRES[p.id] + (lista ? `\n${m[p.id] ? nf(m[p.id]) + ' ' + uni : 'sin ' + uni}` : m[p.id] ? '\nHoy trabaja' : '\nHoy descansa'); const w = tip.offsetWidth / 2; tip.style.left = Math.max(w, Math.min(r.width - w, p.x - r.left)) + 'px'; tip.style.top = Math.max(tip.offsetHeight + 4, p.y - r.top - 12) + 'px'; } };
    caja.addEventListener('pointermove', e => { if (arr && Math.abs(e.clientX - arr.x) > 5) { giro = arr.g - (e.clientX - arr.x) * .6; tip.hidden = true; pide(); return; } toca(e); });
    for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, () => arr = null);
    const fuera = e => { if (!caja.contains(e.target)) { tip.hidden = true; enfoca(null); } }; document.addEventListener('pointerdown', fuera);
    caja.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !arr) { tip.hidden = true; enfoca(null); } });
    el.querySelectorAll('[data-m]').forEach(d => { d.onpointerenter = () => enfoca(d.dataset.m); d.onpointerleave = () => enfoca(null); });
    const ob = new ResizeObserver(pide); ob.observe(caja);
    window.CUERPO3D.carga(); window.CUERPO3D.listo(() => { if (window.CUERPO3D.estado !== 'si') { sin(); return; } t0 = performance.now(); pide(); });
    el._mus = { para() { vivo = false; document.removeEventListener('pointerdown', fuera); ob.disconnect(); cancelAnimationFrame(raf); }, pide };
  }
  return { NOMBRES, de, series, monta };
})();
