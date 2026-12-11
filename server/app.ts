import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { db } from "./data/db.js";
import { ZodError, z } from "zod";
import { api } from "./routes/api.js";
import { ApiError } from "./services/security.js";
import { origin, secureCookies } from "./config.js";

export const app = express();
app.disable("x-powered-by");
// Leave forwarding headers untrusted by default. Set exact proxy IPs or CIDRs on managed deployments.
if (process.env.TRUSTED_PROXIES)
  app.set(
    "trust proxy",
    process.env.TRUSTED_PROXIES.split(",").map((item) => item.trim()),
  );
app.use(
  helmet({
    strictTransportSecurity: secureCookies ? undefined : false,
    contentSecurityPolicy: {
      directives: {
        "img-src": [
          "'self'",
          "data:",
          "https://cdn.pixabay.com",
          "https://images.pexels.com",
        ],
        "upgrade-insecure-requests": secureCookies ? [] : null,
        "frame-ancestors": ["'none'"],
      },
    },
  }),
);
app.use((_req, res, next) => {
  res.locals.requestId = randomUUID();
  res.set("X-Request-Id", res.locals.requestId);
  next();
});
app.use("/api/v1", express.json({ limit: "16kb" }), api);
app.use("/api", () => {
  throw new ApiError(404, "NOT_FOUND", "API resource not found.");
});
const dist = path.resolve("dist");
const publicPages = ["/", "/marketplace", "/weather", "/schemes", "/banking"];
app.get("/robots.txt", (_req, res) =>
  res
    .type("text")
    .send("User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n"),
);
const escapeXml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const xml = (root: string, rows: string[]) =>
  '<?xml version="1.0" encoding="UTF-8"?><' +
  root +
  ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  rows.join("") +
  "</" +
  root +
  ">";
const publicProducts = { published: true, isDemo: false };
const perMap = 5000;
app.get("/sitemap.xml", async (_req, res) => {
  const count = await db.product.count({ where: publicProducts }),
    pages = Math.max(1, Math.ceil(count / perMap));
  res.type("application/xml").send(
    xml(
      "sitemapindex",
      Array.from(
        { length: pages },
        (_, i) =>
          "<sitemap><loc>" +
          escapeXml(origin) +
          "/sitemaps/" +
          (i + 1) +
          ".xml</loc></sitemap>",
      ),
    ),
  );
});
app.get(/^\/sitemaps\/(\d+)\.xml$/, async (req, res) => {
  const page = Number(req.params[0]);
  if (page < 1 || page > 50000)
    throw new ApiError(404, "NOT_FOUND", "Sitemap unavailable.");
  const rows = await db.product.findMany({
    where: publicProducts,
    orderBy: { id: "asc" },
    select: { id: true },
    skip: (page - 1) * perMap,
    take: perMap,
  });
  if (page > 1 && !rows.length)
    throw new ApiError(404, "NOT_FOUND", "Sitemap unavailable.");
  const routes = [
    ...(page === 1 ? publicPages : []),
    ...rows.map((p) => "/product/" + p.id),
  ];
  res.type("application/xml").send(
    xml(
      "urlset",
      routes.map(
        (route) => "<url><loc>" + escapeXml(origin + route) + "</loc></url>",
      ),
    ),
  );
});
app.get("/product/:id", async (req, res) => {
  const valid = z.uuid().safeParse(req.params.id);
  const row = valid.success
    ? await db.product.findFirst({
        where: { id: valid.data, published: true },
        select: { name: true, description: true, isDemo: true },
      })
    : null;
  if (!row || row.isDemo) res.set("X-Robots-Tag", "noindex");
  const base = await readFile(path.join(dist, "index.html"), "utf8");
  const escaped = (s: string) => escapeXml(s).replaceAll('"', "&quot;");
  if (!row) {
    res.status(404).type("html").send(base);
    return;
  }
  const html = base
    .replace(
      /<title>.*?<\/title>/,
      () => "<title>" + escaped(row.name) + " | Kisaan Mitra</title>",
    )
    .replace(
      /<meta name="description"[^>]*>/,
      () =>
        '<meta name="description" content="' +
        escaped(row.description.slice(0, 180)) +
        '">',
    );
  res.type("html").send(html);
});
app.use((req, res, next) => {
  if (!publicPages.includes(req.path) && !req.path.startsWith("/product/"))
    res.set("X-Robots-Tag", "noindex");
  next();
});
app.use(
  "/assets",
  express.static(path.join(dist, "assets"), { immutable: true, maxAge: "1y" }),
);
app.use(express.static(dist));
app.get(/.*/, (req, res, next) => {
  if (path.extname(req.path) || !req.accepts("html")) return next();
  res.sendFile(path.join(dist, "index.html"));
});
app.use(() => {
  throw new ApiError(404, "NOT_FOUND", "Resource not found.");
});
const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const requestId = res.locals.requestId;
  if (error instanceof ZodError) {
    res.status(422).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Please check the submitted fields.",
        fields: error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
        requestId,
      },
    });
    return;
  }
  const clientError =
    error instanceof ApiError
      ? error
      : error.type === "entity.parse.failed"
        ? new ApiError(400, "INVALID_JSON", "Invalid JSON body.")
        : error.type === "entity.too.large"
          ? new ApiError(
              413,
              "BODY_TOO_LARGE",
              "Request body exceeds the limit.",
            )
          : null;
  if (!clientError)
    console.error(
      "Request failed",
      requestId,
      error instanceof Error ? error.name : "UnknownError",
      error?.code,
error?.meta?.driverAdapterError?.cause?.kind,
error?.meta?.driverAdapterError?.cause?.originalCode,
    );
  res.status(clientError?.status ?? 500).json({
    error: {
      code: clientError?.code ?? "INTERNAL_ERROR",
      message:
        clientError?.message ?? "The server could not complete the request.",
      requestId,
    },
  });
};
app.use(handleError);
