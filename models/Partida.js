import { DataTypes, Model } from "sequelize";
import db from "../database/connection.js";

class Partida extends Model {}

function esBooleano(valor) {
  if (typeof valor !== "boolean") {
    throw new Error("Se esperaba un booleano");
  }
}

Partida.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: "usuario_id",
    validate: { isInt: true, min: 1 }
  },
  activa: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    validate: { esBooleano }
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "activa",
    validate: { isIn: [["activa", "finalizada", "perdida", "ganada"]] }
  },
  premioActual: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: "premio_actual",
    validate: { isInt: true, min: 0 }
  },
  preguntaActualId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: "pregunta_actual_id",
    validate: { isInt: true, min: 1 }
  },
  uso5050: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "uso_5050",
    validate: { esBooleano }
  },
  usoPublico: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "uso_publico",
    validate: { esBooleano }
  },
  usoLlamada: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "uso_llamada",
    validate: { esBooleano }
  },
  usoSegundaOportunidad: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "uso_segunda_oportunidad",
    validate: { esBooleano }
  },
  opciones5050: {
    type: DataTypes.JSON,
    allowNull: true,
    field: "opciones_5050"
  },
  segundaActiva: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "segunda_activa"
  },
  fechaInicio: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: "fecha_inicio",
    validate: { isDate: true }
  },
  fechaFin: {
    type: DataTypes.DATE,
    allowNull: true,
    field: "fecha_fin",
    validate: { isDate: true }
  }
}, {
  sequelize: db,
  tableName: "partidas",
  modelName: "Partida",
  timestamps: false
});

export default Partida;
