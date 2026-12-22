import mongoose from 'mongoose';

const preguntaFallada = new mongoose.Schema({
  preguntaId: Number,
  enunciado: String,
  categoria: String,
  respuestaCorrecta: String
}, { _id: false });

const resultadoSchema = new mongoose.Schema({
  _id: Number, 
  usuarioId: Number,
  nombre: String,
  premio: Number,
  estado: String,
  aciertos: Number,
  fallos: Number,
  falladas: [preguntaFallada]
}, { collection: 'resultados', versionKey: false });

export default mongoose.model('Resultado', resultadoSchema);
