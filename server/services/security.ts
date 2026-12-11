import { createHash, randomBytes } from "node:crypto";
import { hash, verify, Algorithm } from "@node-rs/argon2";
import { z } from "zod";

const email = z.string().trim().email().max(254).toLowerCase();
export const signupInput = z
  .object({
    email,
    password: z.string().min(12).max(128),
    name: z.string().trim().min(2).max(100),
    role: z.enum(["farmer", "consumer"]),
  })
  .strict();
export const loginInput = z
  .object({ email, password: z.string().min(1).max(128) })
  .strict();
export const profileInput = z
  .object({ name: z.string().trim().min(2).max(100) })
  .strict();
export function hashPassword(password: string) {
  return hash(password, {
    algorithm: Algorithm.Argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}
export function checkPassword(encoded: string, password: string) {
  return verify(encoded, password);
}
export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
export function sessionToken() {
  return randomBytes(32).toString("base64url");
}
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
