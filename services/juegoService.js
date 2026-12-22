export const premios = [100, 200, 500, 1000, 2500, 5000, 10000, 50000, 100000, 1000000];

export async function elegirPregunta(db, historial = []) {
  const ronda = historial.length + 1;
  let dificultad = 1;
  if (ronda >= 3) {
    dificultad = 2;
  }
  if (ronda >= 6) {
    dificultad = 3;
  }
  if (ronda >= 9) {
    dificultad = 4;
  }

  const usadas = [];
  for (const fila of historial) {
    usadas.push(fila.pregunta_id);
  }

  const preguntas = await db.obtenerPreguntasDisponibles(dificultad, usadas);
  if (preguntas.length === 0) {
    return null;
  }
  const indice = Math.floor(Math.random() * preguntas.length);
  return preguntas[indice];
}

export function preguntaPublica(pregunta, opciones5050) {
  let opciones = opciones5050 || pregunta.posibles_respuestas;
  if (typeof opciones === 'string') {
    opciones = JSON.parse(opciones);
  }

  return {
    id: pregunta.id,
    enunciado: pregunta.enunciado,
    categoria: pregunta.categoria,
    dificultad: pregunta.dificultad,
    posibles_respuestas: opciones
  };
}
