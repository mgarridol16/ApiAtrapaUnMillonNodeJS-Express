import { leerToken } from '../middlewares/validarJWT.js';
import { esJugador } from '../middlewares/esUser.js';
import Conversacion from '../models/conversacionMongoose.js';
import { llamadas, conectados, avisarJugadores } from '../services/llamadas.js';

export function socketController(socket, io) {
  const jugador = leerToken(socket.handshake.auth.token);
  if (!jugador || !esJugador(jugador.roles)) {
    return socket.disconnect(true);
  }

  const uid = jugador.uid;
  socket.data.uid = uid;
  socket.join('jugador:' + uid);

  socket.on('solicitar-clientes', async callback => {
    if (typeof callback !== 'function') {
      return;
    }
    const jugadores = await conectados(io);
    callback(jugadores.filter(id => id !== uid));
  });

  socket.on('mensaje-privado', async (datos, callback) => {
    if (!datos || !Number.isInteger(datos.partidaId)) {
      if (typeof callback === 'function') {
        callback({ error: 'Partida no válida' });
      }
      return;
    }
    const { partidaId, texto } = datos;
    const chat = llamadas[partidaId];
    if (!chat || !chat.usuarios.includes(uid) || Date.now() >= chat.fin) {
      if (typeof callback === 'function') {
        callback({ error: 'Chat no disponible' });
      }
      return;
    }
    if (typeof texto !== 'string' || !texto.trim() || texto.length > 500) {
      if (typeof callback === 'function') {
        callback({ error: 'Mensaje no válido' });
      }
      return;
    }

    const mensaje = { partidaId, uid, texto: texto.trim(), fecha: new Date() };
    try {
      await Conversacion.updateOne({ _id: chat._id }, { $push: { mensajes: mensaje } });
      if (llamadas[partidaId] && Date.now() < chat.fin) {
        avisarJugadores(io, chat, 'recibir-mensaje', mensaje);
      }
      if (typeof callback === 'function') {
        callback({ ok: true });
      }
    } catch {
      if (typeof callback === 'function') {
        callback({ error: 'No se pudo guardar el mensaje' });
      }
    }
  });
}
