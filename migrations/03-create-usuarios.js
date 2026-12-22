import { Sequelize } from "sequelize";

export async function up({ context: queryInterface }) {
  await queryInterface.createTable("usuarios", {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    nombre: {
      allowNull: false,
      type: Sequelize.STRING(100),
    },
    email: {
      allowNull: false,
      unique: true,
      type: Sequelize.STRING(150),
    },
    password_hash: {
      allowNull: false,
      type: Sequelize.STRING(100),
    },
    img: {
      allowNull: true,
      type: Sequelize.STRING(500),
    },
    rol_id: {
      allowNull: false,
      type: Sequelize.INTEGER,
      references: { model: "roles", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable("usuarios");
}
