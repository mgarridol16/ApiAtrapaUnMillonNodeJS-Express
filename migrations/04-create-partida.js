import { Sequelize } from 'sequelize';

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('partidas', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    usuario_id: {
      allowNull: false,
      type: Sequelize.INTEGER,
      references: { model: 'usuarios', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    activa: {
      allowNull: false,
      defaultValue: true,
      type: Sequelize.BOOLEAN,
    },
    estado: {
      allowNull: false,
      defaultValue: 'activa',
      type: Sequelize.STRING(20),
    },
    premio_actual: {
      allowNull: false,
      defaultValue: 0,
      type: Sequelize.INTEGER,
    },
    pregunta_actual_id: {
      allowNull: true,
      type: Sequelize.INTEGER,
      references: { model: 'preguntas', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    uso_5050: {
      allowNull: false,
      defaultValue: false,
      type: Sequelize.BOOLEAN,
    },
    opciones_5050: {
      allowNull: true,
      type: Sequelize.JSON,
    },
    uso_publico: {
      allowNull: false,
      defaultValue: false,
      type: Sequelize.BOOLEAN,
    },
    uso_llamada: {
      allowNull: false,
      defaultValue: false,
      type: Sequelize.BOOLEAN,
    },
    uso_segunda_oportunidad: {
      allowNull: false,
      defaultValue: false,
      type: Sequelize.BOOLEAN,
    },
    segunda_activa: {
      allowNull: false,
      defaultValue: false,
      type: Sequelize.BOOLEAN,
    },
    fecha_inicio: {
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      type: Sequelize.DATE,
    },
    fecha_fin: {
      allowNull: true,
      type: Sequelize.DATE,
      defaultValue: null,
    },
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('partidas');
}
