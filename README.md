# Mis entrenos

App web instalable con el plan diario, el progreso y las sensaciones. Sin paso de compilación: HTML, CSS y JavaScript servidos por GitHub Pages desde `main`.

- `app.js`: vistas (Hoy, Plan, Progreso, Cuéntame). Admite enlaces `#dia=AAAA-MM-DD` y `#dia=AAAA-MM-DD&hecho=1`.
- `datos.js`: sesión, lectura y escritura en Supabase, copia en el móvil e instalación.
- `ejercicios.js`: explicación de cada ejercicio.
- `figuras.js`: motor de las animaciones en 3D, dibujadas en un lienzo sin librerías.
- `posturas.js`: posturas, material y músculos de cada animación.
- `cuerpo3d.js` y `cuerpo.bin`: el cuerpo de una sola malla, con WebGL. La malla se genera con `node herramientas/cuerpo.mjs`. Sin WebGL, `figuras.js` dibuja una versión más sencilla.
- `musculos.js`: mapa muscular en 3D y qué músculos trabaja cada ejercicio de Hevy.
- `paisaje.js`: carreras en 3D, una pared por carrera con su pulso, ritmo o altitud.
- `tema.js`: fondo claro u oscuro. De entrada, oscuro en el ordenador y claro en el móvil.
- `estilos.css` y `pc.css`: estilos comunes y versión para ordenador (desde 1024 px de ancho). `fondo.svg` es su paisaje.
- `crono.js`: temporizador de los ejercicios por tiempo.
- `importar.js`: lectura en el móvil del CSV de Hevy y de actividades GPX o TCX.
- `config.js`: dirección y clave pública de Supabase.
- `supabase/base.sql`: tabla `docs` y reglas de acceso.
- `sw.js`: archivos disponibles sin conexión. Al añadir archivos, súmalos a la lista y sube la versión de `CACHE`.

Los datos no están aquí. Viven en Supabase, separados por usuario: cada cuenta solo lee y escribe lo suyo. Solo pueden registrarse los correos de `privado.acceso`. No subas datos ni claves secretas a este repositorio.

## Seguridad

- La clave de `config.js` es pública a propósito. Sin iniciar sesión, la base no deja leer ni escribir nada. Con sesión, las reglas de `base.sql` limitan cada cuenta a sus filas.
- La cabecera `Content-Security-Policy` de `index.html` solo deja cargar archivos propios y conectar con esa base. Las librerías van en `vendor/`, con versión fija. Nada de scripts dentro del HTML.
- Todo texto que venga de los datos pasa por `esc()` antes de llegar a `innerHTML`.
- Una tabla nueva en `public` no es accesible hasta darle permisos y reglas de fila.

## Montar la tuya

1. Crea un proyecto en Supabase. En `supabase/base.sql` cambia el correo y el código de alta, y ejecútalo en el editor SQL.
2. Pon en `config.js` la dirección y la clave pública (publishable) de tu proyecto, y la misma dirección en `connect-src`, en la cabecera de `index.html`. Nunca la clave secreta.
3. Publica la carpeta con GitHub Pages u otro alojamiento estático con HTTPS.
4. Abre `https://tu-app/#alta=TU-CODIGO` y crea tu cuenta. El código solo sirve una vez.
5. En «Conexiones y datos» puedes crear tu plan desde un texto e importar tus entrenos. Para los gráficos por zonas, los avisos y los objetivos, guarda en `docs` un documento `estado/config` con `inicio`, `carrera {fecha, km}`, `peso {desde, meta}`, `banca`, `zonas`, `avisos` y `zonasPulso` (inicio de las zonas 2 a 5).
