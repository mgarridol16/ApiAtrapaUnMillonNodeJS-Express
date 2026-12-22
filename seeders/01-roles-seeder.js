export async function up({ context: queryInterface }) {
  await queryInterface.bulkInsert('roles', [
    { nombre: 'ADMIN' },
    { nombre: 'JUGADOR' },
  ], {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('roles', null, {});
}
