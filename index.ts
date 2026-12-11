import { app } from "./app.js";
import { port } from "./config.js";
import { clearExpiredRecords } from "./services/expiry.js";
import { db } from "./data/db.js";
await db.$connect();
const server = app.listen(port, () =>
  console.log("Kisaan Mitra listening on port", port),
);
const clean = setInterval(
  async () => {
    try {
      await clearExpiredRecords();
    } catch {
      console.error("Expired session cleanup failed");
    }
  },
  60 * 60 * 1000,
);
clean.unref();
function shutdown() {
  clearInterval(clean);
  server.close(() => {
    void db.$disconnect();
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
