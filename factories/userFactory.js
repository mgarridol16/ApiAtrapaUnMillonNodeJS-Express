import { fakerES } from "@faker-js/faker";
import { hashPassword } from "../helpers/hashPassword.js";

export const genUsers = async (ctos = 1, rolIdPorDefecto = 2) => {
  const usersGen = [];
  const passwordHash = hashPassword("1234");

  for (let i = 0; i < ctos; i++) {
    const nombre = fakerES.person.fullName();
    const email = `${i + 1}_${fakerES.internet.email().toLowerCase()}`;

    usersGen.push({
      nombre: nombre,
      email: email,
      password_hash: passwordHash,
      rol_id: rolIdPorDefecto,
    });
  }

  return usersGen;
};
