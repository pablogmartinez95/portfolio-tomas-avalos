import test from 'node:test';
import assert from 'node:assert/strict';
import { armarBento, type Caja, type Pieza } from '../src/lib/bento.ts';

const H: Pieza = { formato: 'horizontal', destacado: false };
const V: Pieza = { formato: 'vertical', destacado: false };
const HD: Pieza = { formato: 'horizontal', destacado: true };
const VD: Pieza = { formato: 'vertical', destacado: true };

/** Generador determinista, para que un fallo se pueda reproducir. */
function listas(cantidad: number): Pieza[][] {
  let semilla = 7;
  const azar = (n: number) => (semilla = (semilla * 48271) % 2147483647) % n;
  return Array.from({ length: cantidad }, () =>
    Array.from({ length: 1 + azar(12) }, () => [H, V, HD, VD][azar(4)]),
  );
}

const celdas = (c: Caja) =>
  Array.from({ length: c.alto }, (_, f) => Array.from({ length: c.ancho }, (_, x) => `${c.fila + f},${c.col + x}`)).flat();

for (const columnas of [2, 4] as const) {
  test(`${columnas} columnas: todos los videos, sin superposiciones ni desbordes`, () => {
    for (const piezas of listas(2000)) {
      const cajas = armarBento(piezas, columnas);
      assert.deepEqual(cajas.map((c) => c.indice).sort((a, b) => a - b), piezas.map((_, i) => i));
      const usadas = cajas.flatMap(celdas);
      assert.equal(new Set(usadas).size, usadas.length);
      assert.ok(cajas.every((c) => c.col >= 1 && c.col + c.ancho - 1 <= columnas));
    }
  });
}

test('el resultado sale en orden visual', () => {
  for (const piezas of listas(500)) {
    const cajas = armarBento(piezas, 4);
    const orden = cajas.map((c) => c.fila * 10 + c.col);
    assert.deepEqual(orden, [...orden].sort((a, b) => a - b));
  }
});

test('estira la tarjeta vecina en lugar de dejar un hueco', () => {
  const cajas = armarBento([V, H, H], 4);
  assert.deepEqual(cajas.map((c) => [c.indice, c.col, c.fila, c.ancho, c.alto]), [
    [0, 1, 1, 1, 2],
    [1, 2, 1, 3, 1],
    [2, 2, 2, 2, 1],
  ]);
});
