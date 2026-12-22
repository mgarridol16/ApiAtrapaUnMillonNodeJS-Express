import { abrirLlamada, cerrarLlamada, crearLlamada, validarLlamada } from '../services/llamadas.js';
import { guardarResultado, obtenerRanking, obtenerPremiosAcumulados } from '../services/rankingService.js';
import { ConexionBasica } from '../database/connectionBasica.js';
import { premios, elegirPregunta, preguntaPublica } from '../services/juegoService.js';
import { aplicar5050, aplicarPublico } from '../services/comodinService.js';

const db = new ConexionBasica();

function responderError(res, error) {
  console.error(error.message);
  res.status(500).json({ error: 'Error interno del servidor' });
}

const claveRanking = 'ranking:' + process.env.NODE_ENV;

async function ranking(req, res) {
  const redis = req.app.locals.redis;


  if (redis.isReady) {
    try {
      const datos = await redis.get(claveRanking);
      if (datos) {
        return res.json(JSON.parse(datos));
      }
    } catch (error) {
      console.log('No se pudo leer el ranking de Redis');
    }
  }


  let jugadores;
  try {
    jugadores = await obtenerRanking();
  } catch (error) {
    return responderError(res, error);
  }

  if (redis.isReady) {
    try {

      const datos = JSON.stringify(jugadores);
      await redis.setEx(claveRanking, 60, datos);
    } catch (error) {
      console.log('No se pudo guardar el ranking en Redis');
    }
  }

  res.json(jugadores);
}


async function premiosAcumulados(req, res) {
  try {
    const total = await obtenerPremiosAcumulados();
    res.json({ premioTotal: total });
  } catch (error) {
    responderError(res, error);
  }
}

async function cerrarPartida(req, partida, estado, premio) {
  const redis = req.app.locals.redis;
  await db.cerrarPartida(partida.id, estado, premio);
  cerrarLlamada(req.app.locals.io, partida.id);

  try {
    partida.estado = estado;
    const usuario = await db.getUsuario(partida.usuario_id);
    partida.nombre = usuario.nombre;
    partida.premio_actual = premio;
    await guardarResultado(db, partida);
  } catch (error) {
    console.error('No se pudo guardar el resultado en MongoDB.', error.message);
  }
  if (redis.isReady) {
    try {
      await redis.del(claveRanking);
    } catch (error) {
      console.log('No se pudo borrar el ranking de Redis');
    }
  }
}

async function buscarPartida(req, res, soloActiva = true) {
  const partida = await db.obtenerPartidaPorId(Number(req.params.id));
  if (!partida || partida.usuario_id !== req.idToken) {
    res.status(404).json({ error: 'Partida no encontrada' });
    return null;
  }
  if (soloActiva && !partida.activa) {
    res.status(409).json({ error: 'Partida cerrada' });
    return null;
  }
  return partida;
}

async function comenzarPartida(req, res) {
  try {
    const usuarioId = Number(req.params.id);
    if (usuarioId !== Number(req.idToken)) {
      return res.status(403).json({ error: 'Usuario no autorizado' });
    }

    const existe = await db.getUsuario(usuarioId);
    if (!existe) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const activas = await db.obtenerPartidaActivaPorUsuario(usuarioId);
    if (activas.length > 0) {
      return res.status(409).json({ error: 'Ya tienes una partida activa' });
    }

    const pregunta = await elegirPregunta(db);
    if (!pregunta) {
      return res.status(404).json({ error: 'No quedan preguntas' });
    }
    const nueva = await db.crearPartida(usuarioId, pregunta.id);
    await db.registrarPreguntaEnPartida(nueva.insertId, pregunta.id, 1);

    return res.status(201).json({
      partidaId: nueva.insertId,
      ronda: 1,
      premioActual: 0,
      preguntaActual: preguntaPublica(pregunta)
    });
  } catch (error) {
    responderError(res, error);
  }
}

async function obtenerPreguntaAleatoria(req, res) {
  try {
    const partida = await buscarPartida(req, res);
    if (!partida) {
      return;
    }
    const historial = await db.obtenerIdsPreguntasPartida(partida.id);
    let ronda = historial.length;
    let pregunta;


    if (partida.pregunta_actual_id) {
      pregunta = await db.obtenerPreguntaPorId(partida.pregunta_actual_id);
    } else {
      ronda++;
      pregunta = await elegirPregunta(db, historial);
      if (!pregunta) {
        return res.status(404).json({ error: 'No quedan preguntas' });
      }
      await db.actualizarPartida(partida.id, partida.premio_actual, pregunta.id);
      await db.registrarPreguntaEnPartida(partida.id, pregunta.id, ronda);
    }

    return res.status(200).json({
      partidaId: partida.id,
      ronda,
      dificultad: pregunta.dificultad,
      pregunta: preguntaPublica(pregunta, partida.opciones_5050)
    });
  } catch (error) {
    responderError(res, error);
  }
}

async function enviarRespuesta(req, res) {
  try {
    const datos = req.body;
    const partida = await buscarPartida(req, res);
    if (!partida) {
      return;
    }
    if (!partida.pregunta_actual_id) {
      return res.status(409).json({ error: 'Solicita primero una pregunta' });
    }
    const pregunta = await db.obtenerPreguntaPorId(partida.pregunta_actual_id);
    const opciones = preguntaPublica(pregunta, partida.opciones_5050).posibles_respuestas;

    if (datos.preguntaId !== undefined && datos.preguntaId !== pregunta.id) {
      return res.status(409).json({ error: 'La pregunta ha cambiado' });
    }
    if (!opciones.includes(datos.respuesta)) {
      return res.status(400).json({ error: 'Elige una de las opciones disponibles' });
    }
    const historial = await db.obtenerIdsPreguntasPartida(partida.id);
    const ronda = historial.length;
    const acierto = datos.respuesta === pregunta.respuesta_correcta;

    await db.registrarIntentoPregunta(partida.id, pregunta.id, acierto);

    if (!acierto && partida.segunda_activa) {
      await db.gastarSegundaOportunidad(partida.id);
      return res.json({ acierto, ronda, segundaOportunidadActivada: true, premioActual: partida.premio_actual });
    }

    let premioActual = partida.premio_actual;
    let estado = 'perdida';
    if (acierto) {
      premioActual = premios[ronda - 1];
      estado = 'ganada';
    }

    if (acierto && ronda < premios.length) {
      await db.actualizarPartida(partida.id, premioActual, null);
      return res.json({ acierto, ronda, premioActual, estado: 'activa' });
    }

    await cerrarPartida(req, partida, estado, premioActual);
    res.json({ acierto, ronda, estado, premioActual, premioFinal: premioActual,
      respuestaCorrecta: pregunta.respuesta_correcta });
  } catch (error) {
    responderError(res, error);
  }
}

async function consultarPuntuacion(req, res) {
  try {
    const partida = await buscarPartida(req, res, false);
    if (!partida) {
      return;
    }
    const historial = await db.obtenerIdsPreguntasPartida(partida.id);
    let aciertos = 0;
    for (const pregunta of historial) {
      if (pregunta.respondida_ok) {
        aciertos++;
      }
    }

    res.json({
      partidaId: partida.id,
      estado: partida.estado,
      activa: Boolean(partida.activa),
      ronda: historial.length,
      aciertos,
      premioActual: partida.premio_actual
    });
  } catch (error) {
    responderError(res, error);
  }
}

async function utilizarComodin(req, res) {
  const io = req.app.locals.io;
  try {
    const datos = req.body;
    if (datos.tipo === 'LLAMADA' && (!Number.isInteger(datos.destinatarioId) || datos.destinatarioId < 1)) {
      return res.status(400).json({ error: 'Indica el ID de otro jugador' });
    }

    const partida = await buscarPartida(req, res);
    if (!partida) {
      return;
    }
    if (!partida.pregunta_actual_id) {
      return res.status(409).json({ error: 'Solicita primero una pregunta' });
    }
    const pregunta = await db.obtenerPreguntaPorId(partida.pregunta_actual_id);

    let resultado;
    let cambio;
    switch (datos.tipo) {
      case '50_50':
        resultado = aplicar5050(pregunta);
        cambio = await db.guardar5050(partida.id, resultado.opcionesRestantes);
        break;

      case 'PUBLICO':
        cambio = await db.usarPublico(partida.id);
        resultado = aplicarPublico(pregunta);
        break;

      case 'SEGUNDA_OPORTUNIDAD':
        cambio = await db.activarSegundaOportunidad(partida.id);
        resultado = { tipo: datos.tipo, preguntaId: pregunta.id };
        break;

      case 'LLAMADA': {
        const error = await validarLlamada(io, partida, datos.destinatarioId);
        if (error) {
          return res.status(409).json({ error });
        }
        cambio = await db.usarLlamada(partida.id);
        break;
      }

      default:
        return res.status(400).json({ error: 'Comodín desconocido' });
    }

    if (cambio.affectedRows === 0) {
      return res.status(409).json({ error: 'Comodín ya utilizado o partida cerrada' });
    }

    if (datos.tipo === 'LLAMADA') {
      try {
        resultado = await crearLlamada(partida, datos.destinatarioId);
      } catch {
        await db.devolverLlamada(partida.id);
        return res.status(503).json({ error: 'No se pudo guardar la llamada' });
      }
      abrirLlamada(io, resultado);
    }

    res.json(resultado);
  } catch (error) {
    responderError(res, error);
  }
}

async function finalizarPartida(req, res) {
  try {
    const partida = await buscarPartida(req, res);
    if (!partida) {
      return;
    }
    await cerrarPartida(req, partida, 'finalizada', partida.premio_actual);
    res.json({ partidaId: partida.id, estado: 'finalizada', premioFinal: partida.premio_actual });
  } catch (error) {
    responderError(res, error);
  }
}

export default { ranking, premiosAcumulados, comenzarPartida, obtenerPreguntaAleatoria, enviarRespuesta,
  consultarPuntuacion, utilizarComodin, finalizarPartida };
