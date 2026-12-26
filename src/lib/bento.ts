export interface Pieza {
  formato: 'horizontal' | 'vertical';
  destacado: boolean;
}

export interface Caja {
  /** Posición en la lista original. */
  indice: number;
  /** Columna y fila, desde 1. */
  col: number;
  fila: number;
  ancho: number;
  alto: number;
}

export function medidas(pieza: Pieza, columnas: 2 | 4): [ancho: number, alto: number] {
  if (pieza.formato === 'vertical') return pieza.destacado ? [2, 3] : [1, 2];
  return pieza.destacado && columnas === 4 ? [4, 2] : [2, 1];
}

/**
 * Recorre la grilla de arriba a abajo y de izquierda a derecha. En cada celda libre
 * coloca el primer video pendiente que entre. Si ninguno entra, estira una tarjeta
 * vecina para no dejar el hueco. El resultado sale en orden visual.
 */
export function armarBento(piezas: Pieza[], columnas: 2 | 4): Caja[] {
  const cajas: Caja[] = [];
  const ocupadas: (Caja | true | undefined)[][] = [];
  const pendientes = piezas.map((pieza, indice) => ({ pieza, indice }));

  const celda = (fila: number, col: number) => ocupadas[fila]?.[col];
  const libre = (fila: number, col: number, ancho: number, alto: number) => {
    if (col < 0 || col + ancho > columnas) return false;
    for (let f = fila; f < fila + alto; f++)
      for (let c = col; c < col + ancho; c++) if (celda(f, c)) return false;
    return true;
  };
  const ocupar = (fila: number, col: number, ancho: number, alto: number, dueño: Caja | true) => {
    for (let f = fila; f < fila + alto; f++)
      for (let c = col; c < col + ancho; c++) (ocupadas[f] ??= [])[c] = dueño;
  };

  for (let fila = 0; pendientes.length > 0; fila++) {
    for (let col = 0; col < columnas && pendientes.length > 0; col++) {
      if (celda(fila, col)) continue;

      const i = pendientes.findIndex(({ pieza }) => libre(fila, col, ...medidas(pieza, columnas)));
      if (i >= 0) {
        const [{ pieza, indice }] = pendientes.splice(i, 1);
        const [ancho, alto] = medidas(pieza, columnas);
        const caja = { indice, col: col + 1, fila: fila + 1, ancho, alto };
        cajas.push(caja);
        ocupar(fila, col, ancho, alto, caja);
        continue;
      }

      // Hueco de `ancho` celdas que ningún video pendiente puede llenar.
      let ancho = 1;
      while (col + ancho < columnas && !celda(fila, col + ancho)) ancho++;

      // 1) Ensanchar la tarjeta de la izquierda, si empieza en esta misma fila.
      const izquierda = celda(fila, col - 1);
      if (typeof izquierda === 'object' && izquierda.fila === fila + 1 && libre(fila, col, ancho, izquierda.alto)) {
        ocupar(fila, col, ancho, izquierda.alto, izquierda);
        izquierda.ancho += ancho;
        continue;
      }

      // 2) Alargar hacia abajo las tarjetas de arriba que caben enteras en el hueco.
      for (let c = col; c < col + ancho; c++) {
        const arriba = celda(fila - 1, c);
        if (typeof arriba !== 'object' || celda(fila, c)) continue;
        const inicio = arriba.col - 1;
        if (inicio >= col && inicio + arriba.ancho <= col + ancho) {
          ocupar(fila, inicio, arriba.ancho, 1, arriba);
          arriba.alto += 1;
        }
      }

      // 3) Si algo quedó libre, se marca para seguir avanzando.
      for (let c = col; c < col + ancho; c++) if (!celda(fila, c)) ocupar(fila, c, 1, 1, true);
    }
  }

  return cajas.sort((a, b) => a.fila - b.fila || a.col - b.col);
}
