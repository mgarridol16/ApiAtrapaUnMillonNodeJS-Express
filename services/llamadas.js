import Conversacion from '../models/conversacionMongoose.js';

// La posicion de d llamada es el ID de la partidaa
export const llamadas = {};

export async function conectados(io) {
  const sockets = await io.fetchSockets();
  const jugadores = [];
  for (const socket of sockets) {
    const id = socket.data.uid;
    if (!jugadores.includes(id)) {
      jugadores.push(id);
    }
  }
  return jugadores;
}

export async function validarLlamada(io, partida, amigo) {
  const jugador = partida.usuario_id;
  const lista = await conectados(io);
  if (!lista.includes(jugador)) {
    return 'Conéctate al chat';
  }
  if (jugador === amigo) {
    return 'Elige a otro jugador';
  }
  if (!lista.includes(amigo)) {
    return 'Ese jugador no está conectado';
  }
  return '';
}

export async function crearLlamada(partida, amigo) {
  const jugador = partida.usuario_id;
  const chat = new Conversacion();
  chat.partidaId = partida.id;
  chat.usuarios = [jugador, amigo];
  chat.inicio = new Date();
  chat.fin = new Date(Date.now() + 30000);
  await chat.save();
  return {
    tipo: 'LLAMADA',
    partidaId: partida.id,
    usuarios: chat.usuarios,
    duracionSegundos: 30,
    fin: chat.fin.getTime(),
    _id: chat._id
  };
}


export function avisarJugadores(io, chat, evento, datos) {
  for (const id of chat.usuarios) {
    io.to('jugador:' + id).emit(evento, datos);
  }
}

export function abrirLlamada(io, chat) {
  llamadas[chat.partidaId] = chat;
  avisarJugadores(io, chat, 'llamada', chat);


  const tiempoRestante = chat.fin - Date.now();
  setTimeout(() => cerrarLlamada(io, chat.partidaId), tiempoRestante);
}

export function cerrarLlamada(io, partidaId) {
  const chat = llamadas[partidaId];
  if (!chat) {
    return;
  }

  delete llamadas[partidaId];
  avisarJugadores(io, chat, 'finLlamada', { partidaId });
}
