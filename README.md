# Portfolio de Tomas Avalos

Página de una sola vista, hecha con Astro y Tailwind. El contenido vive en archivos del repo y se edita con [Pages CMS](https://app.pagescms.org).

## Para editar el portfolio (Tomas)

1. Abrí el link de invitación que llega por email e iniciá sesión en Pages CMS con esa misma dirección.
2. **Clientes**: creá, editá o borrá clientes, con sus redes y videos.
3. **Datos del sitio**: redes propias, WhatsApp y video de fondo.
4. Guardá. La web se actualiza sola en unos minutos.

Consejos:

- Formato **horizontal** para videos de YouTube; **vertical** para shorts, reels y TikToks.
- Instagram y TikTok: subí una **portada** (imagen de hasta 500 KB). Sin portada, la tarjeta muestra el título sobre el color del cliente.
- TikTok: pegá el link completo (`tiktok.com/@usuario/video/...`), no el acortado.
- Video de fondo: MP4 H.264, sin audio, de 10 a 20 segundos y hasta 10 MB.
- Si un cambio no aparece, puede que tenga un error. La web anterior sigue online; avisale a quien la mantiene.

## Antes de publicar

- [ ] Completar el número de WhatsApp (vacío, el botón abre WhatsApp sin destinatario).
- [ ] Reemplazar el link de Instagram (`https://www.instagram.com/`) y el Gmail (`ejemplo@gmail.com`).
- [ ] Subir el video de fondo (sin video, el hero queda con fondo liso).
- [ ] Borrar los tres clientes de ejemplo. Sus links de Instagram y TikTok son ficticios y no reproducen.

## Desarrollo

Requiere Node 22.23.4 o superior.

```bash
npm install
npm run dev      # http://localhost:4321
npm test
npm run check
npm run build
```

## Publicación

1. Subir el repo a GitHub.
2. En Cloudflare, crear un Worker conectado al repo. Build: `npm run build`. Deploy: `npx wrangler deploy`.
3. En Pages CMS, instalar su GitHub App en el repo e invitar a Tomas desde **Collaborators**.
