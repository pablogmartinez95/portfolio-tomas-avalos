export type Plataforma = 'youtube' | 'instagram' | 'tiktok';

export interface Video {
  plataforma: Plataforma;
  id: string;
  embed: string;
  /** Solo YouTube ofrece miniaturas públicas y estables. */
  miniatura?: string;
}

export const NOMBRE_PLATAFORMA: Record<Plataforma, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  tiktok: 'TikTok',
};

const ID_YOUTUBE = /^[\w-]{11}$/;

function youtube(id: string | undefined): Video | null {
  if (!id || !ID_YOUTUBE.test(id)) return null;
  return {
    plataforma: 'youtube',
    id,
    embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
    miniatura: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

/** Devuelve null si el link no es un video de una plataforma soportada. */
export function analizarVideo(link: string): Video | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  const partes = url.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') return youtube(partes[0]);

  if (host === 'youtube.com') {
    if (partes[0] === 'watch') return youtube(url.searchParams.get('v') ?? undefined);
    if (['shorts', 'embed', 'live'].includes(partes[0])) return youtube(partes[1]);
    return null;
  }

  if (host === 'instagram.com') {
    // El link puede incluir el usuario: /usuario/reel/CODIGO
    const i = partes.findIndex((p) => p === 'reel' || p === 'reels' || p === 'p');
    const id = i >= 0 ? partes[i + 1] : undefined;
    if (!id || !/^[\w-]+$/.test(id)) return null;
    const tipo = partes[i] === 'p' ? 'p' : 'reel';
    return { plataforma: 'instagram', id, embed: `https://www.instagram.com/${tipo}/${id}/embed/` };
  }

  if (host === 'tiktok.com') {
    const i = partes.indexOf('video');
    const id = i >= 0 ? partes[i + 1] : undefined;
    if (!id || !/^\d+$/.test(id)) return null;
    return { plataforma: 'tiktok', id, embed: `https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0` };
  }

  return null;
}
