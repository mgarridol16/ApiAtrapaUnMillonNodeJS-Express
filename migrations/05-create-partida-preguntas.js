import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('partida_preguntas', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    partida_id: {
      allowNull: false,
      type: Sequelize.INTEGER,
      references: { model: 'partidas', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    pregunta_id: {
      allowNull: false,
      type: Sequelize.INTEGER,
      references: { model: 'preguntas', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    orden: {
      allowNull: false,
      type: Sequelize.INTEGER,
    },
    respondida_ok: {
      allowNull: true,
      type: Sequelize.BOOLEAN,
    },
    intentos: {
      allowNull: false,
      defaultValue: 0,
      type: Sequelize.INTEGER,
    },
    fecha_respuesta: {
      allowNull: true,
      type: Sequelize.DATE,
    },
  });

  await queryInterface.addIndex('partida_preguntas', ['partida_id', 'pregunta_id'], {
    unique: true,
    name: 'uq_partida_pregunta',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('partida_preguntas');
}
