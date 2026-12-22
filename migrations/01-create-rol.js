import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('roles', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    nombre: {
      allowNull: false,
      unique: true,
      type: Sequelize.STRING(30),
    },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('roles');
}
