import { loadConfig } from "./shared/config/env";
import { createDatabase } from "./shared/config/database";
import { Cuid2IdGenerator } from "./shared/infrastructure/cuid2IdGenerator";
import { RealDateProvider } from "./shared/infrastructure/realDateProvider";
import { createApp } from "./bootstrap";

const config = loadConfig();
const { db } = createDatabase(config.DATABASE_URL);
const idGenerator = new Cuid2IdGenerator();
const dateProvider = new RealDateProvider();

const app = createApp({ db, config, dateProvider, idGenerator });

app.listen(config.PORT, () => {
  process.stdout.write(
    `Server running on http://localhost:${config.PORT}\n`,
  );
});
