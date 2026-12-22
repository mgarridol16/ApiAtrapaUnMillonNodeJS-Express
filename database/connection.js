import { Sequelize } from "sequelize";
import dotenv from "dotenv";
import kleur from "kleur";
dotenv.config();


let databaseName = process.env.DB_DEV;
if (process.env.NODE_ENV === "production") {
  databaseName = process.env.DB_PROD;
}
if (process.env.NODE_ENV === "test") {
  databaseName = process.env.DB_TEST;
}

const db = new Sequelize(
  databaseName,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect: "mysql",
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
    logging: false
  }
);


(async () => {
  try {
    await db.authenticate();
    console.log(kleur.blue().bold('🔵 Conexión con la BD establecida'));
  } catch (err) {
    console.error(kleur.red().bold('❌ Error en la conexión'), err);
  }
})();


process.on("SIGINT", async () => {
    try {
        await db.close();
        console.log(kleur.green().bold("✅ Conexiones cerradas correctamente"));
        process.exit(0);
    } catch (err) {
        console.error(kleur.red().bold("Error cerrando conexiones"), err);
        process.exit(1);
    }
});

export default db;
