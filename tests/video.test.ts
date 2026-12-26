import test from 'node:test';
import assert from 'node:assert/strict';
import { analizarVideo } from '../src/lib/video.ts';

test('YouTube: watch, youtu.be, shorts y live', () => {
  for (const link of [
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=10',
    'https://youtu.be/aqz-KE-bpKQ?si=abc',
    'https://youtube.com/shorts/aqz-KE-bpKQ',
    'https://m.youtube.com/live/aqz-KE-bpKQ',
    '  https://www.youtube.com/embed/aqz-KE-bpKQ  ',
  ]) {
    const video = analizarVideo(link);
    assert.equal(video?.plataforma, 'youtube', link);
    assert.equal(video?.id, 'aqz-KE-bpKQ', link);
  }
});

test('Instagram: reel, reels, post y link con usuario', () => {
  for (const ruta of ['reel/Ab_1-x', 'reels/Ab_1-x', 'usuario/reel/Ab_1-x']) {
    const video = analizarVideo(`https://www.instagram.com/${ruta}/?igsh=1`);
    assert.equal(video?.embed, 'https://www.instagram.com/reel/Ab_1-x/embed/', ruta);
  }
  assert.equal(analizarVideo('https://instagram.com/p/Ab12/')?.embed, 'https://www.instagram.com/p/Ab12/embed/');
});

test('TikTok: link completo', () => {
  const video = analizarVideo('https://www.tiktok.com/@usuario/video/7123456789012345678');
  assert.equal(video?.id, '7123456789012345678');
});

test('rechaza links que no se pueden reproducir', () => {
  for (const link of [
    'https://vm.tiktok.com/ZMabc/',
    'https://www.youtube.com/@canal',
    'https://www.youtube.com/watch?v=corto',
    'https://www.instagram.com/usuario/',
    'https://vimeo.com/123',
    'javascript:alert(1)',
    'no es un link',
    '',
  ]) {
    assert.equal(analizarVideo(link), null, link);
  }
});
