import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('preguntas', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    enunciado: {
      allowNull: false,
      type: Sequelize.TEXT,
    },
    posibles_respuestas: {
      allowNull: false,
      type: Sequelize.JSON,
    },
    respuesta_correcta: {
      allowNull: false,
      type: Sequelize.STRING(255),
    },
    categoria: {
      allowNull: false,
      type: Sequelize.STRING(80),
    },
    dificultad: {
      allowNull: false,
      type: Sequelize.INTEGER,
    },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('preguntas');
}
