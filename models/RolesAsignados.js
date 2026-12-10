import { DataTypes, Model } from "sequelize";
import db from "../database/connectionBasica.js";

class RolesAsignados extends Model {}

RolesAsignados.init(
  {
    idra: {
      type: DataTypes.BIGINT,
      primaryKey: true,
    },
    id_user: {
      type: DataTypes.STRING,
      references: { model: "Persona", key: "id" },
    },
    id_rol: {
      type: DataTypes.BIGINT,
      references: { model: "Rol", key: "id" },
    },
  },
  {
    sequelize: db,
    tableName: "rolesasignados",
    modelName: "RolesAsignados",
    timestamps: false,
  },
);

export default RolesAsignados;
