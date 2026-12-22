import mysql from 'mysql2/promise';
import 'dotenv/config';

let database = process.env.DB_DEV;
if (process.env.NODE_ENV === 'test') {
  database = process.env.DB_TEST;
}
if (process.env.NODE_ENV === 'production') {
  database = process.env.DB_PROD;
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || process.env.DB_URL,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: database,
  port: Number(process.env.DB_PORT || 3306),
  connectionLimit: Number(process.env.DB_MAXCONNECTIONS || 10)
});

class ConexionBasica {
  constructor() {
    this.pool = pool;
  }

  async query(sql, valores) {
    const [filas] = await this.pool.query(sql, valores);
    return filas;
  }

  async getUserLogin(mail, claveHash) {
    const sql = 'SELECT id, nombre, email, rol_id, img FROM usuarios WHERE email = ? AND password_hash = ?';
    const filas = await this.query(sql, [mail, claveHash]);
    return filas[0];
  }

  async getUsuarioPorEmail(email) {
    const sql = 'SELECT id, nombre, email, rol_id, img FROM usuarios WHERE email = ?';
    const filas = await this.query(sql, [email]);
    return filas[0];
  }

  async getUsuario(id) {
    const sql = 'SELECT id, nombre, email, rol_id, img FROM usuarios WHERE id = ?';
    const filas = await this.query(sql, [id]);
    return filas[0];
  }

  async getRoles(usuarioId) {
    const sql = `
      SELECT r.nombre FROM roles r
      INNER JOIN usuarios u ON u.rol_id = r.id
      WHERE u.id = ?
    `;
    const filas = await this.query(sql, [usuarioId]);
    return filas.map(fila => fila.nombre);
  }

  async registrarUsuario(nombre, email, claveHash, rolId) {
    const sql = 'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)';
    return this.query(sql, [nombre, email, claveHash, rolId]);
  }

  async crearPregunta(enunciado, opciones, correcta, categoria, dificultad) {
    const sql = `
      INSERT INTO preguntas (enunciado, posibles_respuestas, respuesta_correcta, categoria, dificultad)
      VALUES (?, ?, ?, ?, ?)
    `;
    return this.query(sql, [enunciado, JSON.stringify(opciones), correcta, categoria, dificultad]);
  }

  async actualizarFoto(id, img) {
    return this.query('UPDATE usuarios SET img = ? WHERE id = ?', [img, id]);
  }

  async eliminarUsuario(id) {
    return this.query('DELETE FROM usuarios WHERE id = ?', [id]);
  }

  async obtenerPreguntaPorId(idPregunta) {
    const filas = await this.query("SELECT * FROM preguntas WHERE id = ?", [idPregunta]);
    return filas[0] || null;
  }

  async obtenerPreguntasDisponibles(dificultad, usadas) {
    const preguntas = await this.query("SELECT * FROM preguntas WHERE dificultad = ?", [dificultad]);
    const disponibles = [];
    for (const pregunta of preguntas) {
      if (!usadas.includes(pregunta.id)) {
        disponibles.push(pregunta);
      }
    }
    return disponibles;
  }

  async obtenerPartidaPorId(partidaId) {
    const filas = await this.query("SELECT * FROM partidas WHERE id = ?", [partidaId]);
    return filas[0] || null;
  }

  async obtenerPartidaActivaPorUsuario(usuarioId) {
    return this.query(
      "SELECT * FROM partidas WHERE usuario_id = ? AND activa = 1",
      [usuarioId]
    );
  }

  async crearPartida(usuarioId, preguntaActualId) {
    const sql =
      "INSERT INTO partidas (usuario_id, pregunta_actual_id) VALUES (?, ?)";
    return this.query(sql, [usuarioId, preguntaActualId]);
  }

  async actualizarPartida(partidaId, premioActual, preguntaActualId) {
    const sql =
      "UPDATE partidas SET premio_actual = ?, pregunta_actual_id = ?, opciones_5050 = NULL, segunda_activa = 0 WHERE id = ?";
    return this.query(sql, [premioActual, preguntaActualId, partidaId]);
  }

  async cerrarPartida(partidaId, estado, premioActual) {
    const sql =
      "UPDATE partidas SET activa = 0, estado = ?, premio_actual = ?, fecha_fin = NOW(), pregunta_actual_id = NULL WHERE id = ?";
    return this.query(sql, [estado, premioActual, partidaId]);
  }

  async guardar5050(id, opciones) {
    const sql = "UPDATE partidas SET uso_5050 = 1, opciones_5050 = ? WHERE id = ? AND activa = 1 AND uso_5050 = 0";
    return this.query(sql, [JSON.stringify(opciones), id]);
  }

  async usarPublico(id) {
    return this.query("UPDATE partidas SET uso_publico = 1 WHERE id = ? AND activa = 1 AND uso_publico = 0", [id]);
  }

  async usarLlamada(id) {
    return this.query("UPDATE partidas SET uso_llamada = 1 WHERE id = ? AND activa = 1 AND uso_llamada = 0", [id]);
  }

  async activarSegundaOportunidad(id) {
    const sql = "UPDATE partidas SET uso_segunda_oportunidad = 1, segunda_activa = 1 WHERE id = ? AND activa = 1 AND uso_segunda_oportunidad = 0";
    return this.query(sql, [id]);
  }

  async devolverLlamada(id) {
    return this.query("UPDATE partidas SET uso_llamada = 0 WHERE id = ?", [id]);
  }

  async gastarSegundaOportunidad(id) {
    await this.query("UPDATE partidas SET segunda_activa = 0 WHERE id = ?", [id]);
  }

  async obtenerRespuestasPartida(partidaId) {
    const sql = `
      SELECT p.id, p.enunciado, p.categoria, p.respuesta_correcta, pp.respondida_ok
      FROM partida_preguntas pp
      INNER JOIN preguntas p ON p.id = pp.pregunta_id
      WHERE pp.partida_id = ? AND pp.respondida_ok IS NOT NULL
      ORDER BY pp.orden
    `;
    return this.query(sql, [partidaId]);
  }

  async obtenerIdsPreguntasPartida(partidaId) {
    return this.query(
      "SELECT pregunta_id, respondida_ok FROM partida_preguntas WHERE partida_id = ? ORDER BY orden ASC",
      [partidaId]
    );
  }

  async registrarPreguntaEnPartida(partidaId, preguntaId, orden) {
    const sql =
      "INSERT INTO partida_preguntas (partida_id, pregunta_id, orden) VALUES (?, ?, ?)";
    return this.query(sql, [partidaId, preguntaId, orden]);
  }

  async registrarIntentoPregunta(partidaId, preguntaId, respondidaOk) {
    const sql =
      "UPDATE partida_preguntas SET intentos = intentos + 1, respondida_ok = ?, fecha_respuesta = NOW() WHERE partida_id = ? AND pregunta_id = ?";
    return this.query(sql, [respondidaOk, partidaId, preguntaId]);
  }

}

export { ConexionBasica };
