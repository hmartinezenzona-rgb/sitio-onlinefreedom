# Sitio Onlinefreedom

Sitio estático (sin build) de Onlinefreedom: IA y automatización para negocios.

- En vivo: https://proyect.onlinefreedom.site/
- Hosting: Cloudflare Pages, publicación automática desde la rama `main`.

## Archivos
- `index.html`: contenido y secciones.
- `styles.css`: diseño (fondo casi negro, acentos lavanda; estilo tomado del proyecto de Julio `onlinefreedom-sitio`, 27-nov-2026).
- `app.js`: menú móvil, animaciones, demo del chat, enlaces de WhatsApp y formulario.
- `assets/`: logo y favicon.
- `conozcamos-su-negocio.pdf`, `google7773a3c08c7ac086.html` (Search Console: no borrar), `_headers`, `robots.txt`, `sitemap.xml`.

## Cambiar datos de contacto
Arriba del bloque de WhatsApp en `app.js`:

```js
const WHATSAPP = '529624017470'; // con 52, sin espacios; no se muestra escrito en la página
```

Todos los enlaces `wa.me` toman ese número y el saludo de su `data-msg`.
El formulario anota la solicitud en el CRM (RPC `diagnostico_solicitar`, tablero Ventas) y abre WhatsApp con un folio `OF-XXXXXX`.
