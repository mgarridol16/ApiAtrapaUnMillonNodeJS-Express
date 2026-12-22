import { DataTypes, Model } from "sequelize";
import db from "../database/connection.js";

class Pregunta extends Model {}

Pregunta.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  enunciado: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { notEmpty: true }
  },
  posiblesRespuestas: {
    type: DataTypes.JSON,
    allowNull: false,
    field: "posibles_respuestas",
    validate: {
      esArrayDeCuatro(valor) {
        if (!Array.isArray(valor) || valor.length !== 4) {
          throw new Error("posiblesRespuestas debe tener exactamente 4 opciones");
        }
      }
    }
  },
  respuestaCorrecta: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: "respuesta_correcta",
    validate: { notEmpty: true }
  },
  categoria: {
    type: DataTypes.STRING(80),
    allowNull: false,
    validate: { notEmpty: true, len: [2, 80] }
  },
  dificultad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { isInt: true, min: 1, max: 4 }
  }
}, { sequelize: db, tableName: "preguntas", modelName: "Pregunta", timestamps: false });

export default Pregunta;
