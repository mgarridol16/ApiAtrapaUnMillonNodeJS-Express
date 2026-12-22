import { seeder } from './umzug.js';

try {
  await seeder.runAsCLI();
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
