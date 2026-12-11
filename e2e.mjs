import "dotenv/config";
import pg from "pg";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
const connection = process.env.DATABASE_URL;
if (!connection)
  throw new Error("Set DATABASE_URL to a development PostgreSQL database.");
const schema = "e2e_" + randomUUID().replaceAll("-", "");
const url = new URL(connection);
url.searchParams.set("schema", schema);
const env = {
  ...process.env,
  DATABASE_URL: url.toString(),
  ALLOW_DEMO_SEED: "true",
  DEMO_PASSWORD: randomUUID(),
};
const admin = new pg.Client({ connectionString: connection });
function run(args) {
  const result = spawnSync(process.execPath, args, { env, stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}
await admin.connect();
try {
  process.exitCode = run([
    "node_modules/prisma/build/index.js",
    "migrate",
    "deploy",
  ]);
  if (process.exitCode === 0)
    process.exitCode = run(["dist-server/prisma/seed.js"]);
  if (process.exitCode === 0)
    process.exitCode = run([
      "node_modules/@playwright/test/cli.js",
      "test",
      ...process.argv.slice(2),
    ]);
} finally {
  await admin.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
  await admin.end();
}
