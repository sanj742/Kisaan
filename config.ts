import "dotenv/config";
import { z } from "zod";

const vercelHost =
  process.env.VERCEL_ENV === "production"
    ? (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL)
    : process.env.VERCEL_URL;
const vercelOrigin =
  process.env.VERCEL === "1" && vercelHost
    ? "https://" + vercelHost
    : undefined;
const environment = z
  .object({
    DATABASE_URL: z.string().regex(/^postgres(?:ql)?:\/\//),
    APP_ORIGIN: z.url(),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  })
  .parse({
    ...process.env,
    APP_ORIGIN:
      process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL || vercelOrigin,
  });

export const origin = new URL(environment.APP_ORIGIN).origin;
export const secureCookies = origin.startsWith("https://");
if (
  !secureCookies &&
  !["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname)
) {
  throw new Error("The public application origin must use HTTPS.");
}
export const port = environment.PORT;
export const sessionCookie = secureCookies
  ? "__Host-kisaan_session"
  : "kisaan_session";
export const sessionLifetime = 7 * 24 * 60 * 60 * 1000;

export const writeOrigins = new Set([origin]);
if (process.env.VERCEL === "1" && process.env.VERCEL_URL)
  writeOrigins.add("https://" + process.env.VERCEL_URL);
