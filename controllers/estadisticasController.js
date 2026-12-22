import Resultado from '../models/resultadoMongoose.js';

async function obtenerEstadisticas(usuarioId) {
  const partidas = await Resultado.find({ usuarioId: usuarioId });
  const datos = {
    partidasJugadas: partidas.length,
    ganadas: 0,
    perdidas: 0,
    retiradas: 0,
    premioTotal: 0,
    aciertos: 0,
    fallos: 0
  };

  for (const partida of partidas) {
    if (partida.estado === 'ganada') {
      datos.ganadas++;
    }
    if (partida.estado === 'perdida') {
      datos.perdidas++;
    }
    if (partida.estado === 'finalizada') {
      datos.retiradas++;
    }

    datos.premioTotal += partida.premio;
    datos.aciertos += partida.aciertos || 0;
    datos.fallos += partida.fallos || 0;
  }
  return datos;
}

export async function misEstadisticas(req, res) {
  try {
    const datos = await obtenerEstadisticas(req.idToken);
    res.json(datos);
  } catch (error) {
    res.status(500).json({ error: 'No se pudieron consultar las estadísticas' });
  }
}

export async function preguntasFalladas(req, res) {
  try {
    
    const consulta = Resultado.find({ usuarioId: req.idToken });
    const partidas = await consulta.sort({ _id: -1 });
    const preguntas = [];

    for (const partida of partidas) {
      for (const pregunta of partida.falladas) {
        preguntas.push({
          partidaId: partida._id,
          preguntaId: pregunta.preguntaId,
          enunciado: pregunta.enunciado,
          categoria: pregunta.categoria,
          respuestaCorrecta: pregunta.respuestaCorrecta
        });
      }
    }
    res.json(preguntas);
  } catch (error) {
    res.status(500).json({ error: 'No se pudieron consultar las estadísticas' });
  }
}

export async function porcentajeAciertos(req, res) {
  try {
    const datos = await obtenerEstadisticas(req.idToken);
    const respondidas = datos.aciertos + datos.fallos;
    let porcentaje = 0;

    if (respondidas > 0) {
      porcentaje = (datos.aciertos * 100) / respondidas;
    }
    res.json({ aciertos: datos.aciertos, respondidas, porcentajeAciertos: Number(porcentaje.toFixed(2)) });
  } catch (error) {
    res.status(500).json({ error: 'No se pudieron consultar las estadísticas' });
  }
}
