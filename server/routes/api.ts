import { z } from "zod";
import { isIP } from "node:net";
import { Router, type RequestHandler } from "express";

import { actor, requireAccount, readToken } from "../services/access.js";
import {
  writeOrigins,
  secureCookies,
  sessionCookie,
  sessionLifetime,
} from "../config.js";
import { db, publicFields } from "../data/db.js";
import {
  signIn,
  signUp,
  signOut,
  startDemoFarmer,
} from "../services/accounts.js";
import {
  ApiError,
  digest,
  signupInput,
  loginInput,
  profileInput,
} from "../services/security.js";

const cookieOptions = {
  httpOnly: true,
  secure: secureCookies,
  sameSite: "lax" as const,
  path: "/",
};
export function rateLimit(
  scope: string,
  limit: number,
  periodSeconds: number,
): RequestHandler {
  return async (req, res, next) => {
    const forwarded =
      process.env.VERCEL === "1"
        ? req.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
        : undefined;
    const clientIp =
      forwarded && isIP(forwarded)
        ? forwarded
        : (req.ip ?? req.socket.remoteAddress ?? "unknown");
    const key = scope + ":" + digest(clientIp);
    const windowMs = periodSeconds * 1000;
    const expiresAt = new Date(
      (Math.floor(Date.now() / windowMs) + 1) * windowMs,
    );
    const counts = await db.$queryRaw<{ hits: number }[]>`
      INSERT INTO "RateBucket" ("key","hits","expiresAt") VALUES (${key},1,${expiresAt})
      ON CONFLICT ("key") DO UPDATE SET
        "hits" = CASE WHEN "RateBucket"."expiresAt" < EXCLUDED."expiresAt" THEN 1 ELSE "RateBucket"."hits"+1 END,
        "expiresAt" = GREATEST("RateBucket"."expiresAt",EXCLUDED."expiresAt")
      RETURNING "hits"`;
    if (counts[0].hits > limit) {
      res.set(
        "Retry-After",
        String(
          Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 1000)),
        ),
      );
      throw new ApiError(
        429,
        "RATE_LIMITED",
        "Too many requests. Please try again later.",
      );
    }
    next();
  };
}

export const api = Router();
api.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
api.use(rateLimit("api", 300, 60));
api.use((req, _res, next) => {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    !writeOrigins.has(req.headers.origin ?? "")
  )
    throw new ApiError(
      403,
      "INVALID_ORIGIN",
      "The request origin is not allowed.",
    );
  next();
});
api.get("/health", async (_req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ data: { status: "ok" } });
});
const authLimit = rateLimit("auth", 20, 900);
api.get("/prototype", (_req, res) =>
  res.json({
    data: { demoFarmer: process.env.DEMO_FARMER_ENABLED !== "false" },
  }),
);
api.post(
  "/auth/demo-farmer",
  rateLimit("demo-farmer", 8, 900),
  async (req, res) => {
    const { account, token } = await startDemoFarmer(readToken(req));
    if (token)
      res
        .cookie(sessionCookie, token, {
          ...cookieOptions,
          maxAge: sessionLifetime,
        })
        .status(201);
    res.json({ data: account });
  },
);
api.post("/auth/signup", authLimit, async (req, res) => {
  const { account, token } = await signUp(
    signupInput.parse(req.body),
    readToken(req),
  );
  res
    .cookie(sessionCookie, token, { ...cookieOptions, maxAge: sessionLifetime })
    .status(201)
    .json({ data: account });
});
api.post("/auth/login", authLimit, async (req, res) => {
  const { account, token } = await signIn(
    loginInput.parse(req.body),
    readToken(req),
  );
  res
    .cookie(sessionCookie, token, { ...cookieOptions, maxAge: sessionLifetime })
    .json({ data: account });
});
api.post("/auth/logout", async (req, res) => {
  await signOut(readToken(req));
  res.clearCookie(sessionCookie, cookieOptions).status(204).end();
});
api.get("/me", requireAccount(), (_req, res) => {
  res.json({ data: actor(res.locals) });
});
api.patch("/me", requireAccount(), async (req, res) => {
  const { name } = profileInput.parse(req.body);
  const current = actor(res.locals);
  const account = await db.user.update({
    where: { id: current.id },
    data: {
      name,
      farm:
        current.role === "farmer"
          ? { update: { displayName: name } }
          : undefined,
    },
    select: publicFields,
  });
  res.json({ data: account });
});
api.get("/farmer/farm", requireAccount("farmer"), async (_req, res) => {
  const farm = await db.farmerProfile.findUniqueOrThrow({
    where: { userId: actor(res.locals).id },
    select: {
      displayName: true,
      region: true,
      _count: { select: { products: true } },
    },
  });
  res.json({ data: farm });
});
api.get("/consumer/summary", requireAccount("consumer"), async (_req, res) => {
  const purchases = await db.order.count({
    where: { buyerId: actor(res.locals).id },
  });
  res.json({ data: { orders: purchases } });
});
api.get("/admin/summary", requireAccount("admin"), async (_req, res) => {
  const roles = await db.user.groupBy({ by: ["role"], _count: { _all: true } });
  res.json({
    data: {
      accountsByRole: Object.fromEntries(
        roles.map((entry) => [entry.role, entry._count._all]),
      ),
    },
  });
});
import { market } from "./marketplace.js";
import { dashboard } from "./dashboard.js";
import { searchCities } from "../services/weather-locations.js";
import { weatherFor } from "../services/weather.js";
import { schemes, banks } from "../data/directory.js";
api.use(market, dashboard);
api.get("/weather/locations", async (req, res) => {
  const q = z.string().trim().min(2).max(80).parse(req.query.q);
  res.json({ data: await searchCities(q) });
});
api.get("/weather", async (req, res) => {
  const location =
    req.query.place !== undefined
      ? z
          .string()
          .regex(/^[1-9]\d{0,9}$/)
          .transform(Number)
          .parse(req.query.place)
      : z.string().max(100).default("Delhi, India").parse(req.query.city);
  res.json({ data: await weatherFor(location) });
});
api.get("/schemes", (_req, res) => res.json({ data: schemes }));
api.get("/banking", (_req, res) => res.json({ data: banks }));
