import mongoose from 'mongoose';

const mensajeSchema = new mongoose.Schema({
  partidaId: Number,
  uid: Number,
  texto: String,
  fecha: Date
}, { _id: false });

const conversacionSchema = new mongoose.Schema({
  partidaId: Number,
  usuarios: [Number],
  inicio: Date,
  fin: Date,
  mensajes: [mensajeSchema]
}, { collection: 'conversaciones', versionKey: false });

export default mongoose.model('Conversacion', conversacionSchema);
