import { genUsers } from '../factories/userFactory.js';

export async function up({ context: queryInterface }) {
  const usuariosGenerados = await genUsers(10, 2); // 10 jugadores (rol_id = 2)
  await queryInterface.bulkInsert('usuarios', usuariosGenerados, {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('usuarios', null, {});
}
