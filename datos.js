// Sesión, datos y conexión con Supabase. Los datos se guardan también en el móvil para poder verlos sin cobertura.
(() => {
  // Dentro de otra página no arranca: así nadie puede poner la app debajo de un botón engañoso.
  if (window.top !== window.self) { document.body.textContent = ''; return; }
  const $ = id => document.getElementById(id);
  const COPIA = 'mis-entrenos-copia';
  const sb = supabase.createClient(CONFIG.url, CONFIG.clave);
  let docs = {}, oyentes = [], enMarcha = false, ultima = 0;

  const lee = () => { try { return JSON.parse(localStorage.getItem(COPIA)) || {}; } catch { return {}; } };
  const guarda = () => { try { localStorage.setItem(COPIA, JSON.stringify(docs)); } catch { /* sin espacio: solo se pierde la copia */ } };
  const foto = (ruta, datos) => ({ id: ruta.split('/')[1], exists: datos !== undefined, data: () => datos });
  const avisa = ruta => { for (const o of oyentes) if (!ruta || o.toca(ruta)) o.emite(); };

  const escribe = async (ruta, datos) => {
    const { error } = await sb.from('docs').upsert({ ruta, datos });
    if (error) throw error;
    docs[ruta] = datos; guarda(); avisa(ruta);
  };
  const borra = async ruta => {
    const { error } = await sb.from('docs').delete().eq('ruta', ruta);
    if (error) throw error;
    delete docs[ruta]; guarda(); avisa(ruta);
  };
  const escucha = (toca, emite) => { oyentes.push({ toca, emite }); emite(); };

  const db = {
    doc: ruta => ({
      set: datos => escribe(ruta, datos),
      delete: () => borra(ruta),
      onSnapshot: f => escucha(r => r === ruta, () => f(foto(ruta, docs[ruta]))),
    }),
    collection: nombre => {
      const c = {
        limit: () => c,
        onSnapshot: f => escucha(r => r.startsWith(nombre + '/'), () => f({
          docs: Object.keys(docs).filter(r => r.startsWith(nombre + '/')).sort().map(r => foto(r, docs[r])),
        })),
      };
      return c;
    },
  };

  async function actualiza() {
    ultima = Date.now();
    if (!navigator.onLine) { $('lect').hidden = false; return; }
    const { data, error } = await sb.from('docs').select('ruta,datos').order('ruta').limit(1000);
    $('lect').hidden = !error;
    if (error) return;
    docs = Object.fromEntries(data.filter(d => !d.datos.borrado).map(d => [d.ruta, d.datos]));
    guarda(); avisa();
    window.cargado();
    window.abreEnlace();
  }

  function muestra(sesion) {
    $('entrar').hidden = !!sesion; $('app').hidden = $('nav').hidden = !sesion;
    if (!sesion) { localStorage.removeItem(COPIA); docs = {}; return; }
    if (!enMarcha) { enMarcha = true; docs = lee(); window.arranca(db); }
    actualiza();
  }

  sb.auth.onAuthStateChange((evento, sesion) => {
    // Supabase pide no hacer llamadas dentro de este aviso
    if (evento === 'INITIAL_SESSION' || evento === 'SIGNED_OUT') setTimeout(() => {
      if (evento === 'SIGNED_OUT' && enMarcha) { localStorage.removeItem(COPIA); location.reload(); } else muestra(sesion);
    });
  });

  // Primera vez: el enlace #alta=CODIGO deja crear la cuenta. La base comprueba el correo y el código, que solo sirve una vez.
  const alta = new URLSearchParams(location.hash.slice(1)).get('alta');
  if (alta) {
    $('saludo').textContent = 'Crea tu cuenta con tu correo y una contraseña';
    $('bent').textContent = 'Crear mi cuenta';
    $('clave').autocomplete = 'new-password'; $('clave').minLength = 12;
    $('pista').hidden = false;
  }
  $('fent').onsubmit = async e => {
    e.preventDefault();
    const datos = { email: $('correo').value.trim(), password: $('clave').value };
    const di = t => { $('ement').textContent = t; $('bent').disabled = false; };
    $('bent').disabled = true; $('ement').textContent = alta ? 'Creando tu cuenta…' : 'Entrando…';
    if (alta) {
      const { error } = await sb.auth.signUp({ ...datos, options: { data: { alta } } });
      if (error?.code === 'weak_password') return di('Elige una contraseña más larga o menos común.');
      // Si la cuenta ya existía, el inicio de sesión de abajo lo resuelve
      if (error && !['user_already_exists', 'unexpected_failure'].includes(error.code)) return di(error.status ? 'No se ha podido crear la cuenta. Revisa que el correo sea el tuyo y que el enlace esté completo.' : 'No hay conexión. Prueba otra vez.');
    }
    const { data, error } = await sb.auth.signInWithPassword(datos);
    if (error) return di(error.code !== 'invalid_credentials' ? 'No he podido entrar. Comprueba la conexión.'
      : alta ? 'No se ha podido crear. Revisa el correo; si el enlace ya se usó, entra sin él.' : 'El correo o la contraseña no coinciden.');
    di(''); $('fent').reset();
    if (alta) history.replaceState(null, '', '#hoy');
    muestra(data.session);
  };
  $('salir').onclick = () => sb.auth.signOut({ scope: 'local' });
  // Cambiar la contraseña: pide la actual, y al acabar deja abierta solo esta sesión.
  $('fclave').onsubmit = async e => {
    e.preventDefault();
    const nueva = $('cl1').value, di = t => { $('mclave').textContent = t; $('bclave').disabled = false; };
    if (nueva !== $('cl2').value) return di('Las dos contraseñas nuevas no coinciden.');
    if (new Set(nueva).size < 6) return di('Es demasiado fácil de adivinar. Usa más caracteres distintos.');
    $('bclave').disabled = true; $('mclave').textContent = 'Cambiando…';
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return di('Tu sesión ha caducado. Vuelve a entrar.');
    const { error: mal } = await sb.auth.signInWithPassword({ email: session.user.email, password: $('cl0').value });
    if (mal) return di(mal.code === 'invalid_credentials' ? 'La contraseña actual no es correcta.' : 'No se ha podido comprobar. Prueba otra vez.');
    const { error } = await sb.auth.updateUser({ password: nueva });
    if (error) return di({ weak_password: 'Elige una más larga o menos común.', same_password: 'La nueva tiene que ser distinta de la actual.' }[error.code] || 'No se ha podido cambiar. Sigue valiendo la de antes.');
    const { error: resto } = await sb.auth.signOut({ scope: 'others' });
    $('fclave').reset();
    di(resto ? 'Contraseña cambiada, pero no se han cerrado los otros dispositivos. Usa «Cerrar en todos los dispositivos».' : 'Contraseña cambiada y otros dispositivos cerrados.');
  };
  // Por si pierde el móvil o entró en un ordenador ajeno. Pide un segundo toque.
  $('salirtodo').onclick = async e => {
    const b = e.currentTarget;
    if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Seguro? Cerrar en todos'; return; }
    b.disabled = true;
    const { error } = await sb.auth.signOut({ scope: 'global' });
    if (error) { b.disabled = false; delete b.dataset.seguro; b.textContent = 'No se ha podido cerrar. Prueba otra vez'; }
  };

  document.addEventListener('visibilitychange', () => { if (!document.hidden && enMarcha && Date.now() - ultima > 30000) actualiza(); });
  addEventListener('online', () => enMarcha && actualiza());

  // Instalación. Si el navegador no ofrece su aviso, se explica cómo hacerlo a mano.
  let instala;
  const tarjetas = [...document.querySelectorAll('.inst')];
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const verTarjetas = si => tarjetas.forEach(t => { t.hidden = !si; });
  verTarjetas(!instalada && /Android|iPhone|iPad/i.test(navigator.userAgent));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); instala = e; verTarjetas(true); });
  addEventListener('appinstalled', () => verTarjetas(false));
  tarjetas.forEach(t => { t.querySelector('button').onclick = async () => {
    if (!instala) {
      t.querySelector('p').textContent = /iPhone|iPad/i.test(navigator.userAgent) ? 'En Safari: Compartir y «Añadir a pantalla de inicio».' : 'En Chrome: menú ⋮ y «Añadir a pantalla de inicio».';
      return;
    }
    const aviso = instala; instala = null;
    await aviso.prompt();
    if ((await aviso.userChoice).outcome === 'accepted') verTarjetas(false);
  }; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();
