import type { Request, Response } from "express";
import { app } from "./app.js";
import { clearExpiredRecords } from "./services/expiry.js";

// A serverless process can freeze between requests. Perform periodic cleanup on
// active traffic and reuse the module-scoped Prisma client across warm requests.
let nextCleanup = Date.now() + 60 * 60 * 1000;
export default async function handler(req: Request, res: Response) {
  if (Date.now() >= nextCleanup) {
    nextCleanup = Date.now() + 60 * 60 * 1000;
    try {
      await clearExpiredRecords();
    } catch {
      console.error("Expired session cleanup failed");
    }
  }
  app(req, res);
}
