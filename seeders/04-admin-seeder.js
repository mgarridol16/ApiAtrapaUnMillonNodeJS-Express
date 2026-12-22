import 'dotenv/config';
import { hashPassword } from '../helpers/hashPassword.js';

const email = 'admin@atrapamillon.test';

export async function up({ context: queryInterface }) {
  if (!process.env.ADMIN_PASSWORD) {
    throw new Error('Define ADMIN_PASSWORD en .env antes de ejecutar el seeder');
  }

  await queryInterface.bulkInsert('usuarios', [{
    nombre: 'Administrador',
    email,
    password_hash: hashPassword(process.env.ADMIN_PASSWORD),
    rol_id: 1
  }]);
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('usuarios', { email, rol_id: 1 });
}
