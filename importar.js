// Importar archivos en el propio móvil, sin mandarlos a ningún otro sitio: CSV de Hevy y actividades GPX o TCX (Garmin, Strava y casi cualquier reloj).
window.IMPORTAR = (() => {
  const MES = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
  const p2 = n => String(n).padStart(2, '0');
  const dia = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const media = l => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0;
  const limpio = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== ''));

  function csv(t) {
    const filas = []; let f = [], c = '', q = false;
    for (let i = t.charCodeAt(0) === 0xfeff ? 1 : 0; i < t.length; i++) {
      const x = t[i];
      if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; }
      else if (x === '"') q = true;
      else if (x === ',') { f.push(c); c = ''; }
      else if (x === '\n') { f.push(c.replace(/\r$/, '')); filas.push(f); f = []; c = ''; }
      else c += x;
    }
    if (c || f.length) { f.push(c); filas.push(f); }
    return filas;
  }
  // «21 dic 2026, 19:00», en español o en inglés
  const fecha = s => { const m = /^(\d{1,2}) (\p{L}{3})\p{L}*\.? (\d{4}),? (\d{1,2}):(\d\d)/u.exec(s); const k = m && MES[m[2].toLowerCase()]; return k == null ? null : new Date(+m[3], k, +m[1], +m[4], +m[5]); };
  const TIPO = { Correr: 'carrera', Running: 'carrera', Snowboarding: 'nieve', Boxeo: 'boxeo', Boxing: 'boxeo', Bicicleta: 'otro', Cycling: 'otro' };

  function hevy(t) {
    const [cab, ...filas] = csv(t), W = new Map();
    for (const l of filas) {
      const x = Object.fromEntries(cab.map((k, i) => [k, l[i] ?? ''])), a = fecha(x.start_time || ''), b = fecha(x.end_time || '');
      if (!a || !b) continue;
      const k = x.start_time + x.title;
      if (!W.has(k)) W.set(k, { a, b, titulo: x.title, ej: new Map() });
      if (x.set_type === 'warmup') continue;
      const w = W.get(k), n = x.exercise_title, seg = +x.duration_seconds || 0;
      if (!w.ej.has(n)) w.ej.set(n, []);
      if (x.reps) w.ej.get(n).push(`${+x.weight_kg || 0}×${+x.reps}`);
      else if (seg) w.ej.get(n).push(seg >= 300 ? `${Math.floor(seg / 60)} min` : `${seg} s`);
    }
    if (!W.size) throw new Error('No encuentro entrenos en ese archivo de Hevy.');
    return [...W.values()].map(w => {
      const ej = [...w.ej].map(([n, s]) => ({ n, s })), f = ej.filter(e => !TIPO[e.n]);
      const vol = f.flatMap(e => e.s).reduce((v, s) => { const [kg, r] = s.split('×').map(Number); return v + (r ? kg * r : 0); }, 0);
      return { sesion: { fecha: dia(w.a), inicio: `${p2(w.a.getHours())}:${p2(w.a.getMinutes())}`, tipos: [...new Set(ej.map(e => TIPO[e.n] || 'fuerza'))], titulo: w.titulo, fuente: 'Hevy', min: Math.round((w.b - w.a) / 6e4), series: f.reduce((n, e) => n + e.s.length, 0), vol: Math.round(vol), ej } };
    }).filter(x => x.sesion.tipos.length);
  }

  const metros = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2; return 12742000 * Math.asin(Math.min(1, Math.sqrt(x))); };
  function actividad(t, zonas) {
    const x = new DOMParser().parseFromString(t, 'text/xml');
    if (x.querySelector('parsererror')) throw new Error('El archivo está dañado o incompleto.');
    const uno = (e, n) => e.getElementsByTagNameNS('*', n)[0], num = (e, n) => { const v = parseFloat(e && uno(e, n)?.textContent); return Number.isFinite(v) ? v : null; };
    const esT = x.documentElement.localName === 'TrainingCenterDatabase';
    let q = [...x.getElementsByTagNameNS('*', esT ? 'Trackpoint' : 'trkpt')].map(e => ({
      t: Date.parse((uno(e, 'Time') || uno(e, 'time'))?.textContent), la: +e.getAttribute('lat'), lo: +e.getAttribute('lon'),
      d: esT ? num(e, 'DistanceMeters') : null, al: num(e, esT ? 'AltitudeMeters' : 'ele'), h: esT ? num(uno(e, 'HeartRateBpm'), 'Value') : num(e, 'hr'),
    })).filter(p => p.t);
    if (q.length < 10) throw new Error('El archivo no lleva puntos con hora, así que no puedo sacar la sesión.');
    if (esT) { let u = 0; for (const p of q) u = p.d = p.d ?? u; } else { let u = 0; q.forEach((p, i) => { if (i) u += metros(q[i - 1], p); p.d = u; }); }
    const dep = (esT ? x.getElementsByTagNameNS('*', 'Activity')[0]?.getAttribute('Sport') : uno(x, 'trk') && uno(uno(x, 'trk'), 'type')?.textContent) || '', corre = /run|carrera|^9$/i.test(dep);
    const a = new Date(q[0].t), D = q.at(-1).d, seg = (q.at(-1).t - q[0].t) / 1000, hs = q.map(p => p.h).filter(Boolean), id = `imp-${q[0].t}`;
    let sube = 0, ref = q.find(p => p.al != null)?.al; for (const p of q) if (p.al != null) { if (p.al - ref >= 3) { sube += p.al - ref; ref = p.al; } else if (p.al < ref) ref = p.al; }
    const sesion = limpio({ fecha: dia(a), inicio: `${p2(a.getHours())}:${p2(a.getMinutes())}`, tipos: [corre ? 'carrera' : 'otro'], titulo: x.getElementsByTagNameNS('*', 'name')[0]?.textContent || 'Actividad importada', fuente: 'Archivo', min: Math.round(seg / 60), gid: id, g: limpio({ id, fc: media(hs) || null, fcmax: hs.length ? hs.reduce((m, v) => Math.max(m, v), 0) : null }), km: D > 200 ? Math.round(D / 10) / 100 : null });
    const tramos = (N, de, v) => { const c = Array.from({ length: N }, () => []); for (const p of q) if (v(p)) c[Math.min(N - 1, Math.floor(de(p) * N))].push(v(p)); return c.map(media); };
    if (!corre || D < 500) return { sesion, id, pulso: hs.length > 30 ? { m: Math.round(seg / 60), fc: tramos(60, p => (p.t - q[0].t) / 1000 / seg, p => p.h) } : null };
    Object.assign(sesion, { seg: Math.round(seg), ritmo: Math.round(seg / D * 1000), desnivel: Math.round(sube) });
    const v = []; let k = q[0], hk = [];
    for (const p of q) { if (p.h) hk.push(p.h); const m = p.d - k.d; if (m >= 1000 || (p === q.at(-1) && m > 80)) { v.push([Math.round(m / 10) / 100, Math.round((p.t - k.t) / 1000), media(hk)]); k = p; hk = []; } }
    const det = { fc: tramos(80, p => p.d / D, p => p.h), v };
    if (q.some(p => p.al != null)) det.al = tramos(40, p => p.d / D, p => p.al);
    if (zonas?.length === 4 && hs.length) { const z = [0, 0, 0, 0, 0]; q.forEach((p, i) => { const s = q[i + 1]; if (s && p.h) z[zonas.filter(n => p.h >= n).length] += Math.min(10, (s.t - p.t) / 1000); }); det.z = z.map(n => Math.round(n / 6) / 10); }
    return { sesion, id, carrera: det };
  }

  async function lee(archivo, zonas) {
    if (archivo.size > 30e6) throw new Error('El archivo pasa de 30 MB.');
    const t = await archivo.text(), c = t.slice(0, 600);
    if (/exercise_title/.test(c) && /start_time/.test(c)) return hevy(t);
    if (/<gpx|<TrainingCenterDatabase/i.test(c)) return [actividad(t, zonas)];
    throw new Error('No reconozco ese archivo. Valen el CSV de Hevy y las actividades GPX o TCX.');
  }
  return { lee };
})();
