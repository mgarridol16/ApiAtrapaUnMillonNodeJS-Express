import { Umzug, SequelizeStorage } from 'umzug';
import db from './connection.js';

export const migrator = new Umzug({
  migrations: { glob: 'migrations/*.js' },
  context: db.getQueryInterface(),
  storage: new SequelizeStorage({
    sequelize: db,
    modelName: 'SequelizeMeta',
    tableName: 'SequelizeMeta',
  }),
  logger: console,
});

export const seeder = new Umzug({
  migrations: { glob: 'seeders/*.js' },
  context: db.getQueryInterface(),
  storage: new SequelizeStorage({
    sequelize: db,
    modelName: 'SequelizeData',
    tableName: 'SequelizeData',
  }),
  logger: console,
});
