import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const bin = (path) =>
  fileURLToPath(new URL("../node_modules/" + path, import.meta.url));
const children = [
  spawn(
    process.execPath,
    [bin("tsx/dist/cli.mjs"), "watch", "server/index.ts"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        PORT: "3001",
        APP_ORIGIN: "http://localhost:5173",
      },
    },
  ),
  spawn(
    process.execPath,
    [bin("vite/bin/vite.js"), "--port", "5173", "--strictPort"],
    { stdio: "inherit" },
  ),
];
let closing = false;
function stop(code) {
  if (closing) return;
  closing = true;
  for (const child of children) child.kill();
  process.exitCode = code;
}
for (const child of children) child.on("exit", (code) => stop(code ?? 0));
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
