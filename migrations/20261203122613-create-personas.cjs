"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("personas", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      nombre:{
        allowNull: false,
        type: Sequelize.STRING,
      } ,
      clave: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      tfno: Sequelize.STRING,
      edad: Sequelize.INTEGER,
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("personas");
  },
};
