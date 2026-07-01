import app from "./app.js";
import { logger } from "./lib/logger.js";
import { runSeed } from "./db/seed.js";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Run seed (only writes if files don't exist)
runSeed().then(() => {
  logger.info("Database seed complete");
}).catch((err: unknown) => {
  logger.error({ err }, "Seed error");
});

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
