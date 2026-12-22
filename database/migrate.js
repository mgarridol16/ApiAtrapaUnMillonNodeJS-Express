import { migrator } from './umzug.js';

try {
  await migrator.runAsCLI();
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
