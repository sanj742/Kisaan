import path from "node:path";
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { nodeFileTrace } from "@vercel/nft";

const output = ".vercel/output";
const staticDir = path.join(output, "static");
const functionDir = path.join(output, "functions/backend.func");
const handler = "dist-server/server/vercel.js";
const major = process.versions.node.split(".")[0];
if (!["22", "24"].includes(major)) {
  throw new Error("Choose Node.js 22.x or 24.x in Vercel project settings.");
}
await rm(output, { recursive: true, force: true });
await mkdir(staticDir, { recursive: true });
await mkdir(functionDir, { recursive: true });

// The Express handler serves HTML, metadata and private routes with its normal
// headers. Vercel serves Vite assets and uploaded verification files via CDN.
for (const entry of await readdir("dist", { withFileTypes: true })) {
  if (entry.name !== "index.html" && !entry.isSymbolicLink()) {
    await cp(path.join("dist", entry.name), path.join(staticDir, entry.name), {
      recursive: true,
    });
  }
}
await mkdir(path.join(functionDir, "dist"), { recursive: true });
await cp("dist/index.html", path.join(functionDir, "dist/index.html"));

const { fileList } = await nodeFileTrace([handler], {
  base: process.cwd(),
  ignore: ["dist/**", ".vercel/**", "docs/**", "test-results/**", ".env*"],
});
for (const file of fileList) {
  if (
    file.startsWith("node_modules/") ||
    file.startsWith("dist-server/server/")
  ) {
    const target = path.join(functionDir, file);
    await mkdir(path.dirname(target), { recursive: true });
    await cp(file, target, { dereference: true });
  }
}
// Prisma's generated modules and WASM compiler are loaded dynamically.
await cp(
  "node_modules/.prisma/client",
  path.join(functionDir, "node_modules/.prisma/client"),
  { recursive: true },
);
await writeFile(
  path.join(functionDir, "package.json"),
  JSON.stringify({ type: "module" }),
);
await writeFile(
  path.join(functionDir, ".vc-config.json"),
  JSON.stringify({
    runtime: "nodejs" + major + ".x",
    handler,
    launcherType: "Nodejs",
    shouldAddHelpers: false,
  }),
);
await writeFile(
  path.join(output, "config.json"),
  JSON.stringify({
    version: 3,
    routes: [
      {
        src: "/assets/(.*)",
        headers: { "Cache-Control": "public, max-age=31536000, immutable" },
        continue: true,
      },
      { handle: "filesystem" },
      { src: "/(.*)", dest: "/backend" },
    ],
  }),
);
if (process.env.VERCEL_ENV === "production") {
  if (!process.env.DATABASE_URL)
    throw new Error("Add DATABASE_URL to the Vercel Production environment.");
  execFileSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    { stdio: "inherit" },
  );
}
console.log("Vercel static assets and Node function are ready.");
