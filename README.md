# Mis entrenos

App web instalable con el plan diario, el progreso y las sensaciones. Sin paso de compilación: HTML, CSS y JavaScript servidos por GitHub Pages desde `main`.

- `app.js`: vistas (Hoy, Plan, Progreso, Cuéntame). Admite enlaces `#dia=AAAA-MM-DD` y `#dia=AAAA-MM-DD&hecho=1`.
- `datos.js`: sesión, lectura y escritura en Supabase, copia en el móvil e instalación.
- `config.js`: dirección y clave pública de Supabase.
- `supabase/base.sql`: tabla `docs` y reglas de acceso.
- `sw.js`: archivos disponibles sin conexión. Al añadir archivos, súmalos a la lista y sube la versión de `CACHE`.

Los datos no están aquí. Viven en Supabase, separados por usuario: cada cuenta solo lee y escribe lo suyo. Solo pueden registrarse los correos de `privado.acceso`. No subas datos ni claves secretas a este repositorio.

## Montar la tuya

1. Crea un proyecto en Supabase. En `supabase/base.sql` cambia el correo y el código de alta, y ejecútalo en el editor SQL.
2. Pon en `config.js` la dirección y la clave pública (publishable) de tu proyecto. Nunca la clave secreta.
3. Publica la carpeta con GitHub Pages u otro alojamiento estático con HTTPS.
4. Abre `https://tu-app/#alta=TU-CODIGO` y crea tu cuenta. El código solo sirve una vez.
