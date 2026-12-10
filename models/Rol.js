import { DataTypes, Model } from "sequelize";
import db from "../database/connectionBasica.js";

class Rol extends Model {
  static associate(models) {}
}

Rol.init(
  {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER,
    },
    descripcion: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: {
          args: [["Admin", "User"]],
          msg: "El rol de usuario debe ser 'admin' o 'user'",
        },
        notEmpty: {
          msg: "El rol es obligatorio",
        },
      },
    },
  },
  {
    sequelize: db,
    tableName: "roles",
    modelName: "Rol",
    timestamps: false,
  },
);

export default Rol;
