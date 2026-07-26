# Invitación de boda — Sofía & Mateo

Invitación interactiva de una sola página (scroll continuo) hecha en HTML, CSS y JavaScript puro, sin frameworks. Pensada para abrirse y editarse en Visual Studio Code.

## Archivos
- `index.html` — estructura y contenido de las 5 secciones
- `style.css` — diseño visual (paleta jardín/dorado)
- `script.js` — cuenta regresiva, formulario RSVP y subida de fotos

## Las 5 secciones
1. **Portada** — nombres, fecha y cuenta regresiva.
2. **Confirmación de asistencia (RSVP)** — formulario con nombre, asistencia sí/no, número de acompañantes, restricciones alimenticias y mensaje.
3. **Compartir fotos** — los invitados suben fotos desde el celular, que se guardan en la nube.
4. **Palabras de los novios** — mensaje de agradecimiento.
5. **Mesa de regalos y ubicación** — datos de regalo, mapa y direcciones.

## Cómo personalizar el contenido
Edita directamente el texto en `index.html`: nombres, fecha, direcciones, texto del agradecimiento, datos bancarios y enlace de la mesa de regalos (busca los bloques marcados con comentarios).

En `script.js`, cambia esta línea con la fecha y hora reales del evento:
```js
const FECHA_BODA = new Date('2026-11-14T17:00:00');
```

## Cómo activar la nube de fotos (gratis, sin backend)
Por defecto, las fotos solo se muestran como vista previa en el navegador de cada invitado (no se comparten entre personas). Para que **sí** se guarden en un álbum en la nube visible para todos:

1. Crea una cuenta gratuita en [cloudinary.com](https://cloudinary.com).
2. En el panel, ve a **Settings → Upload** y crea un **Upload preset** en modo **Unsigned**.
3. Copia tu **Cloud name** y el nombre del **Upload preset**.
4. En `script.js`, sección 4, reemplaza:
   ```js
   const CLOUDINARY_CLOUD_NAME = 'TU_CLOUD_NAME';
   const CLOUDINARY_UPLOAD_PRESET = 'TU_UPLOAD_PRESET';
   const CLOUDINARY_ACTIVO = false; // cámbialo a true
   ```
5. Listo: las fotos que suban tus invitados aparecerán en tu Media Library de Cloudinary, dentro de la carpeta `boda-sofia-y-mateo`, y podrás descargarlas todas juntas cuando quieras.

> El plan gratuito de Cloudinary incluye 25 créditos mensuales (equivalente a miles de fotos), más que suficiente para una boda.

## Cómo recibir las confirmaciones (RSVP) por correo
Por defecto, cada confirmación se guarda solo en el navegador del invitado (`localStorage`), como respaldo. Para recibirlas por correo en tiempo real, sin servidor propio:

1. Crea una cuenta gratuita en [emailjs.com](https://www.emailjs.com).
2. Conecta tu correo (Gmail, Outlook, etc.) como "Email Service" y crea una plantilla ("Email Template") con variables `{{nombre}}`, `{{asistencia}}`, `{{acompanantes}}`, `{{restriccion}}`, `{{mensaje}}`.
3. Agrega el script de EmailJS antes de `script.js` en `index.html`:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
   <script>emailjs.init('TU_PUBLIC_KEY');</script>
   <script src="script.js"></script>
   ```
4. En `script.js`, sección 3, reemplaza `TU_SERVICE_ID`, `TU_TEMPLATE_ID`, `TU_PUBLIC_KEY` y cambia `EMAILJS_ACTIVO` a `true`.

## Cómo publicarla para compartir el link
La forma más simple y gratuita:
1. Sube esta carpeta a un repositorio de GitHub.
2. Actívalo en **Settings → Pages**.
3. En minutos tendrás un link tipo `https://tu-usuario.github.io/invitacion-boda/` para compartir por WhatsApp.

(También funciona igual de bien con Netlify o Vercel, arrastrando la carpeta directamente en su sitio.)

## Notas técnicas
- Totalmente responsivo (celular, tablet, escritorio).
- Respeta `prefers-reduced-motion` para quienes desactivan animaciones.
- Navegación con teclado y foco visible en todos los controles.
- No requiere ningún backend propio: RSVP y fotos usan servicios externos gratuitos (EmailJS y Cloudinary) que se conectan directo desde el navegador.
