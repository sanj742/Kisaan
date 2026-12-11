import type { Prisma } from "@prisma/client";
import "dotenv/config";
import { createClient } from "./client.js";
export const db = createClient(process.env.DATABASE_URL ?? "");
export const publicFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  isDemo: true,
} satisfies Prisma.UserSelect;
export type Account = Prisma.UserGetPayload<{ select: typeof publicFields }>;
