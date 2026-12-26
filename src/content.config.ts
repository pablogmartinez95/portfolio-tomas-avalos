import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { analizarVideo } from './lib/video';

/** El panel puede guardar campos vacíos como "" o null: se tratan como ausentes. */
const opcional = <T extends z.ZodType>(tipo: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), tipo.optional());

const enlace = z.url({ protocol: /^https?$/, error: 'Tiene que ser un link completo, con https://' });

const clientes = defineCollection({
  loader: glob({ base: './src/content/clientes', pattern: '*.md' }),
  schema: z.object({
    nombre: z.string({ error: 'Falta el nombre del cliente' }).min(1, 'Falta el nombre del cliente'),
    orden: z.number({ error: 'El orden tiene que ser un número' }).default(100),
    color: z.enum(['coral', 'celeste', 'verde', 'rosa', 'violeta'], {
      error: 'El color tiene que ser coral, celeste, verde, rosa o violeta',
    }),
    redes: z
      .array(
        z.object({
          red: z.enum(['instagram', 'youtube', 'tiktok', 'x', 'web'], {
            error: 'La red tiene que ser instagram, youtube, tiktok, x o web',
          }),
          url: enlace,
        }),
      )
      .nullish()
      .transform((v) => v ?? []),
    videos: z
      .array(
        z.object({
          titulo: z.string({ error: 'Falta el título del video' }).min(1, 'Falta el título del video'),
          url: z
            .string({ error: 'Falta el link del video' })
            .refine((v) => analizarVideo(v) !== null, {
              error:
                'Link no reconocido. Usá un link de YouTube, Instagram (reel o publicación) o TikTok completo (no vm.tiktok.com)',
            }),
          formato: z.enum(['horizontal', 'vertical'], { error: 'El formato tiene que ser horizontal o vertical' }),
          destacado: z.preprocess((v) => v ?? false, z.boolean()),
          portada: opcional(z.string()),
        }),
      )
      .nullish()
      .transform((v) => v ?? []),
  }),
});

const sitio = defineCollection({
  loader: glob({ base: './src/data', pattern: 'sitio.yml' }),
  schema: z.object({
    nombre: z.string(),
    subtitulo: z.string(),
    instagram: opcional(enlace),
    gmail: opcional(z.email({ error: 'El Gmail no es una dirección válida' })),
    whatsappNumero: z.preprocess(
      (v) => String(v ?? '').replace(/[\s+()-]/g, ''),
      z.string().regex(/^\d*$/, 'El número de WhatsApp solo puede tener dígitos'),
    ),
    whatsappMensaje: opcional(z.string()),
    heroVideo: opcional(z.string()),
    heroPoster: opcional(z.string()),
  }),
});

export const collections = { clientes, sitio };
