import { DataTypes, Model } from "sequelize";
import db from "../database/connection.js";

class Rol extends Model {}

Rol.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true,
    validate: { notEmpty: true, len: [2, 30] }
  }
}, { sequelize: db, tableName: "roles", modelName: "Rol", timestamps: false });

export default Rol;
