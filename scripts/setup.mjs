import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";

const password = randomBytes(24).toString("hex");
const demoPassword = randomBytes(16).toString("base64url");
const config =
  [
    "POSTGRES_PASSWORD=" + password,
    "DATABASE_URL=postgresql://kisaan:" + password + "@127.0.0.1:5432/kisaan",
    "APP_ORIGIN=http://localhost:3000",
    "PORT=3000",
    "DEMO_PASSWORD=" + demoPassword,
  ].join("\n") + "\n";
try {
  await writeFile(".env", config, { flag: "wx", mode: 0o600 });
  console.log("Created .env with unique local credentials.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Using the existing .env.");
}
