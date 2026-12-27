// Aspecto claro u oscuro. Va en la cabecera para que la página no parpadee al abrirse. En ordenador empieza oscuro; en el móvil, claro.
window.TEMA = (() => {
  const CLAVE = 'mis-entrenos-tema', raiz = document.documentElement;
  const lee = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  const pon = t => {
    raiz.dataset.tema = t;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'oscuro' ? '#0a1228' : '#ffffff');
  };
  pon(lee() || (matchMedia('(min-width:1024px)').matches ? 'oscuro' : 'claro'));
  return {
    get oscuro() { return raiz.dataset.tema === 'oscuro'; },
    cambia() { const t = this.oscuro ? 'claro' : 'oscuro'; pon(t); try { localStorage.setItem(CLAVE, t); } catch { /* sin espacio: dura hasta cerrar */ } },
    color: n => getComputedStyle(raiz).getPropertyValue(n).trim(),
  };
})();
