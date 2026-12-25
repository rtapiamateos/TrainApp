// Temporizador de los ejercicios por tiempo: mantiene la pantalla encendida y avisa al acabar con un toque suave
(() => {
  document.addEventListener('click', e => { const b = e.target.closest('[data-crono]'); if (b) empieza(+b.dataset.crono * 60, b.dataset.n, 'calma' in b.dataset); });

  function campana(ctx, cuando) {
    for (const [hz, vol] of [[528, .2], [1056, .06], [1584, .02]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz; g.gain.setValueAtTime(.0001, cuando); g.gain.exponentialRampToValueAtTime(vol, cuando + .03); g.gain.exponentialRampToValueAtTime(.0001, cuando + 4);
      o.connect(g).connect(ctx.destination); o.start(cuando); o.stop(cuando + 4.1);
    }
  }

  function empieza(total, nombre, calma) {
    const d = document.createElement('dialog'), ini = Date.now(); let luz = null, ctx = null, listo = false;
    d.className = 'crono' + (calma ? ' calma' : ''); d.setAttribute('aria-label', nombre);
    d.innerHTML = '<h2></h2><div class="aro"><b role="timer"></b></div><p></p><button type="button">Terminar</button>';
    d.querySelector('h2').textContent = nombre; const reloj = d.querySelector('b'), txt = d.querySelector('p');
    document.body.append(d); d.showModal();
    const tema = document.querySelector('meta[name=theme-color]'), antes = tema.content; tema.content = '#0c1c3a';
    // El sonido se programa ya, con el toque del dedo: así suena aunque la página vaya más lenta al final
    try { ctx = new AudioContext(); campana(ctx, ctx.currentTime + total); } catch { ctx = null; }
    const despierta = async () => { try { if (!listo && document.visibilityState === 'visible') luz = await navigator.wakeLock.request('screen'); } catch { /* sin permiso: el tiempo sigue igual */ } };
    const pinta = () => {
      const s = (Date.now() - ini) / 1000, q = Math.max(0, Math.ceil(total - s));
      reloj.textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
      if (!listo) txt.textContent = calma ? (s % 10 < 4 ? 'Toma aire por la nariz' : 'Suelta despacio') : 'Respira tranquilo';
      if (!q && !listo) { listo = true; txt.textContent = 'Hecho'; d.classList.remove('calma'); d.querySelector('button').textContent = 'Cerrar'; navigator.vibrate?.([200, 150, 200]); luz?.release().catch(() => {}); clearInterval(tic); }
    };
    const tic = setInterval(pinta, 250); pinta(); despierta(); document.addEventListener('visibilitychange', despierta);
    d.querySelector('button').onclick = () => d.close();
    d.addEventListener('close', () => { listo = true; clearInterval(tic); document.removeEventListener('visibilitychange', despierta); luz?.release().catch(() => {}); ctx?.close(); tema.content = antes; d.remove(); });
  }
})();
