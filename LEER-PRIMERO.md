# Lubricentro TARDÍO — Proyecto (Supabase + Netlify)

App de gestión conectada a la nube y en **tiempo real**. Cualquiera con el
enlace entra directo (sin login) y todos ven los mismos datos al instante.

Tus claves de Supabase ya están puestas en `src/config.js`, así que solo
faltan 2 pasos: preparar la base de datos y publicar en Netlify.

---

## PASO 1 — Base de datos en Supabase (una sola vez)

1. Entra a tu proyecto en https://supabase.com
2. Menú lateral **SQL Editor → New query**.
3. Abre `supabase-acceso-publico.sql`, copia **todo**, pégalo y pulsa **RUN**.
   (Debe decir "Success". Se puede correr varias veces sin problema.)

Listo. La app creará sola la primera fila de datos.

---

## PASO 2 — Publicar en Netlify

Elige UNA de las dos formas:

### Opción A — Sin instalar nada en tu PC (recomendada)
1. Crea una cuenta en https://github.com y un repositorio nuevo (botón **New**).
2. En el repo, usa **Add file → Upload files** y arrastra **todo el contenido
   de la carpeta `tardio-erp`** (las carpetas y archivos, NO subas `node_modules`).
   Confirma con **Commit changes**.
3. Entra a https://netlify.com → **Add new site → Import an existing project**.
4. Conecta tu GitHub y elige el repositorio.
5. Netlify detecta la configuración automáticamente (gracias a `netlify.toml`:
   build `npm run build`, publish `dist`). Pulsa **Deploy**.
6. En 1–2 minutos te da el enlace `https://...netlify.app`. ¡Ese es el link!

> Cada vez que cambies algo en GitHub, Netlify vuelve a publicar solo.

### Opción B — Compilando en tu computadora
Necesitas Node.js instalado (https://nodejs.org). En una terminal, dentro de
la carpeta `tardio-erp`:
```
npm install
npm run build
```
Esto crea una carpeta `dist`. En Netlify ve a **Add new site → Deploy manually**
y **arrastra la carpeta `dist`**. Te dará el enlace.

---

## Probar en tu computadora (opcional)
```
npm install
npm run dev
```
Abre la dirección que aparece (algo como http://localhost:5173).

---

## Notas
- **Sin login:** cualquiera con el enlace puede ver y editar. No publiques el
  link abiertamente. Cuando quieras, te agrego una contraseña de acceso o login.
- La app trae datos de ejemplo (clientes y tickets); bórralos cuando cargues
  los reales.
- **Respaldo:** además de la nube, la app guarda una copia local en el navegador,
  y cada pestaña tiene **Exportar a Excel**.
- Para cambiar el proyecto de Supabase, edita `src/config.js` (o define las
  variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Netlify →
  Site settings → Environment variables).
- Indicador **"En la nube"** (verde) en la barra = está sincronizando bien.
