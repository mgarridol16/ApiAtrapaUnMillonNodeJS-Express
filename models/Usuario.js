import { DataTypes, Model } from "sequelize";
import db from "../database/connection.js";

class Usuario extends Model {}

Usuario.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: true, len: [2, 100] }
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
    passwordHash: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: "password_hash",
    validate: {
      notEmpty: true,
      len: [60, 100]
    }
  },
  img: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  rolId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: "rol_id",
    validate: { isInt: true, min: 1 }
  }
}, { sequelize: db, tableName: "usuarios", modelName: "Usuario", timestamps: false });

export default Usuario;
