import Resultado from '../models/resultadoMongoose.js';

export async function guardarResultado(conexion, partida) {

  let resultado = await Resultado.findById(partida.id);
  if (!resultado) {
    resultado = new Resultado();
    resultado._id = partida.id;
  }

  resultado.usuarioId = partida.usuario_id;
  resultado.nombre = partida.nombre;
  resultado.premio = partida.premio_actual;
  resultado.estado = partida.estado;
  resultado.aciertos = 0;
  resultado.falladas = [];

  const preguntas = await conexion.obtenerRespuestasPartida(partida.id);
  for (const pregunta of preguntas) {
    if (pregunta.respondida_ok) {
      resultado.aciertos++;
    } else {
      resultado.falladas.push({
        preguntaId: pregunta.id,
        enunciado: pregunta.enunciado,
        categoria: pregunta.categoria,
        respuestaCorrecta: pregunta.respuesta_correcta
      });
    }
  }

  resultado.fallos = resultado.falladas.length;
  await resultado.save();
}

function ordenarPorPremio(a, b) {
  if (a.premioTotal !== b.premioTotal) {
    return b.premioTotal - a.premioTotal;
  }
  if (a.nombre < b.nombre) {
    return -1;
  }
  if (a.nombre > b.nombre) {
    return 1;
  }
  return a.id - b.id;
}

export async function obtenerRanking() {
  const partidas = await Resultado.find();
  const ranking = [];

  for (const partida of partidas) {

    const jugador = ranking.find(j => j.id === partida.usuarioId);
    if (jugador) {
      jugador.premioTotal += partida.premio;
    } else {
      ranking.push({
        id: partida.usuarioId,
        nombre: partida.nombre,
        premioTotal: partida.premio
      });
    }
  }

  ranking.sort(ordenarPorPremio);
  return ranking;
}

export async function obtenerPremiosAcumulados() {
  const partidas = await Resultado.find();
  let total = 0;
  for (const partida of partidas) {
    total += partida.premio;
  }
  return total;
}
