import { loadConfig } from "./shared/config/env";
import { createDatabase } from "./shared/config/database";
import { Cuid2IdGenerator } from "./shared/infrastructure/cuid2IdGenerator";
import { RealDateProvider } from "./shared/infrastructure/realDateProvider";
import { ConsoleLogger } from "./shared/infrastructure/consoleLogger";
import { createApp } from "./bootstrap/app";

const logger = new ConsoleLogger();
const config = loadConfig();
const { db } = createDatabase(config.DATABASE_URL);
const idGenerator = new Cuid2IdGenerator();
const dateProvider = new RealDateProvider();

const app = createApp({ db, config, dateProvider, idGenerator, logger });

app.listen(config.PORT, () => {
  logger.info("Server started", {
    port: config.PORT,
    url: `http://localhost:${config.PORT}`,
  });
});

async function shutdown() {
  logger.info("Shutting down server");
  await app.stop();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
