import express, { Router } from "express";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "../data/db.js";
import { actor, requireAccount } from "../services/access.js";
import { ApiError } from "../services/security.js";
import {
  confirmation,
  cartFor,
  categories,
  changeCart,
  checkout,
  conflict,
  listingInput,
  lockBuyer,
  missing,
  orderDetails,
  productDetails,
  view,
} from "../services/marketplace.js";
export const market = Router();
const id = z.uuid();
const qty = z.number().int().min(0).max(100000);
const consumer = requireAccount("consumer"),
  farmer = requireAccount("farmer");
const pageInput = z.coerce.number().int().min(1).max(100000).default(1);
const textFilter = z.string().trim().max(120).optional();
const catalog = z.object({
  q: textFilter,
  category: textFilter,
  region: textFilter,
  farmerId: id.optional(),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  organic: z.enum(["true", "false"]).optional(),
  sort: z
    .enum(["name", "price-low", "price-high", "rating", "newest"])
    .default("name"),
  page: pageInput,
  limit: z.coerce.number().int().min(1).max(48).default(12),
});
market.get("/products", async (req, res) => {
  const q = catalog.parse(req.query),
    where: Prisma.ProductWhereInput = {
      published: true,
      farmerId: q.farmerId,
      organic: q.organic === "true" ? true : undefined,
      categorySlug: q.category?.toLowerCase() || undefined,
      region: q.region ? { equals: q.region, mode: "insensitive" } : undefined,
      pricePaise: {
        gte: q.min === undefined ? undefined : Math.round(q.min * 100),
        lte: q.max === undefined ? undefined : Math.round(q.max * 100),
      },
      OR: q.q
        ? [
            { name: { contains: q.q, mode: "insensitive" } },
            { description: { contains: q.q, mode: "insensitive" } },
          ]
        : undefined,
    };
  const sorting: Record<typeof q.sort, Prisma.ProductOrderByWithRelationInput> =
    {
      name: { name: "asc" },
      "price-low": { pricePaise: "asc" },
      "price-high": { pricePaise: "desc" },
      rating: { rating: "desc" },
      newest: { harvestDate: { sort:"desc",nulls:"last" } },
    };
  const [rows, total, regions] = await Promise.all([
    db.product.findMany({
      where,
      include: productDetails,
      orderBy: [sorting[q.sort], { id: "asc" }],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    db.product.count({ where }),
    db.product.findMany({
      where: { published: true },
      distinct: ["region"],
      select: { region: true },
      orderBy: { region: "asc" },
    }),
  ]);
  res.json({
    data: {
      items: rows.map(view),
      total,
      regions: regions.map((r) => r.region),
      categories,
    },
  });
});
market.get("/market/summary", async (_req, res) => {
  const where = { published: true, isDemo: false };
  const [farmers, consumers, products, regions] = await Promise.all([
    db.user.count({ where: { role: "farmer", isDemo: false } }),
    db.user.count({ where: { role: "consumer", isDemo: false } }),
    db.product.count({ where }),
    db.product.findMany({
      where,
      select: { region: true },
      distinct: ["region"],
    }),
  ]);
  res.json({ data: { farmers, consumers, products, regions: regions.length } });
});
market.get("/products/:id", async (req, res) => {
  const p = await db.product.findFirst({
    where: { id: id.parse(req.params.id), published: true },
    include: productDetails,
  });
  if (!p) throw missing();
  res.json({ data: view(p) });
});
market.get("/farmer/products", farmer, async (req, res) => {
  const page = pageInput.parse(req.query.page),
    where = { farmerId: actor(res.locals).id };
  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * 12,
      take: 12,
      include: productDetails,
    }),
    db.product.count({ where }),
  ]);
  res.json({ data: { items: items.map(view), total } });
});
async function ownProduct(productId: string, farmerId: string) {
  const row = await db.product.findFirst({
    where: { id: productId, farmerId },
    include: productDetails,
  });
  if (!row) throw missing();
  return row;
}
market.get("/farmer/products/:id", farmer, async (req, res) =>
  res.json({
    data: view(await ownProduct(id.parse(req.params.id), actor(res.locals).id)),
  }),
);
function fields(input: z.infer<typeof listingInput>) {
  return {
    name: input.name,
    description: input.description,
    region: input.region,
    unit: input.unit,
    pricePaise: Math.round(input.price * 100),
    quantity: input.quantity,
    organic: input.organic,
    harvestDate: new Date(input.harvestDate),
    published: input.published,
    category: {
      connectOrCreate: {
        where: { slug: input.category.toLowerCase() },
        create: { slug: input.category.toLowerCase(), name: input.category },
      },
    },
  };
}
market.post("/farmer/products", farmer, async (req, res) => {
  const a = actor(res.locals),
    input = listingInput.parse(req.body);
  const p = await db.product.create({
    data: {
      ...fields(input),
      sku: randomUUID(),
      isDemo: a.isDemo,
      farmer: { connect: { userId: a.id } },
    },
    include: productDetails,
  });
  res.status(201).json({ data: view(p) });
});
market.put("/farmer/products/:id", farmer, async (req, res) => {
  const farmerId = actor(res.locals).id,
    productId = id.parse(req.params.id);
  await ownProduct(productId, farmerId);
  const input = listingInput
    .extend({ revision: z.number().int().nonnegative() })
    .parse(req.body);
  const p = await db.$transaction(async (tx) => {
    const update = await tx.product.updateMany({
      where: { id: productId, farmerId, revision: input.revision },
      data: { revision: { increment: 1 } },
    });
    if (!update.count)
      throw conflict(
        "Stock or listing details changed. Reload before editing.",
      );
    return tx.product.update({
      where: { id: productId },
      data: fields(input),
      include: productDetails,
    });
  });
  res.json({ data: view(p) });
});
market.put(
  "/farmer/products/:id/photo",
  farmer,
  express.raw({
    type: ["image/jpeg", "image/png", "image/webp"],
    limit: "3mb",
  }),
  async (req, res) => {
    const productId = id.parse(req.params.id);
    await ownProduct(productId, actor(res.locals).id);
    if (!Buffer.isBuffer(req.body))
      throw new ApiError(
        415,
        "INVALID_IMAGE",
        "Choose a JPEG, PNG or WebP image.",
      );
    let bytes: Buffer;
    try {
      const pipeline = sharp(req.body, {
        limitInputPixels: 16000000,
        failOn: "error",
      });
      const meta = await pipeline.metadata();
      if (!["png", "jpeg", "webp"].includes(meta.format ?? ""))
        throw new Error();
      bytes = await pipeline
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      throw new ApiError(422, "INVALID_IMAGE", "The image could not be read.");
    }
    const url = "/api/v1/products/" + productId + "/photo";
    await db.$transaction([
      db.productPhoto.upsert({
        where: { productId },
        create: { productId, bytes: new Uint8Array(bytes) },
        update: { bytes: new Uint8Array(bytes) },
      }),
      db.productImage.upsert({
        where: { productId_position: { productId, position: 0 } },
        create: { productId, url, position: 0, alt: "Product photo" },
        update: { url },
      }),
    ]);
    res.json({ data: { url } });
  },
);
market.get("/products/:id/photo", async (req, res) => {
  const photo = await db.productPhoto.findFirst({
    where: { productId: id.parse(req.params.id), product: { published: true } },
  });
  if (!photo) throw missing();
  res.type("image/webp").send(Buffer.from(photo.bytes));
});
market.get("/cart", consumer, async (_req, res) =>
  res.json({ data: await cartFor(db, actor(res.locals).id) }),
);
market.put("/cart/:id", consumer, async (req, res) => {
  const userId = actor(res.locals).id,
    productId = id.parse(req.params.id),
    body = z
      .strictObject({ quantity: qty, add: z.boolean().default(false) })
      .parse(req.body);
  res.json({
    data: await db.$transaction(async (tx) => {
      await lockBuyer(tx, userId);
      await changeCart(tx, userId, productId, body.quantity, body.add);
      return cartFor(tx, userId);
    }),
  });
});
market.post("/cart/import", consumer, async (req, res) => {
  const userId = actor(res.locals).id,
    input = z
      .strictObject({
        key: id,
        items: z.array(z.strictObject({ id, quantity: qty.min(1) })).max(100),
      })
      .parse(req.body);
  res.json({
    data: await db.$transaction(async (tx) => {
      await lockBuyer(tx, userId);
      const imported = await tx.cartImport.createMany({
        data: { userId, key: input.key },
        skipDuplicates: true,
      });
      if (imported.count)
        for (const item of input.items)
          await changeCart(tx, userId, item.id, item.quantity, true);
      return cartFor(tx, userId);
    }),
  });
});
market.post("/orders", consumer, async (req, res) => {
  const { key, items } = z
    .strictObject({ key: id, items: confirmation })
    .parse(req.body);
  res
    .status(201)
    .json({ data: await checkout(actor(res.locals).id, key, items) });
});
market.get(
  "/orders",
  requireAccount("farmer", "consumer"),
  async (req, res) => {
    const a = actor(res.locals),
      page = pageInput.parse(req.query.page),
      where = a.role === "farmer" ? { farmerId: a.id } : { buyerId: a.id };
    const [items, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        skip: (page - 1) * 12,
        take: 12,
        include: orderDetails,
      }),
      db.order.count({ where }),
    ]);
    res.json({ data: { items, total } });
  },
);
market.post("/orders/:id/fulfil", farmer, async (req, res) => {
  const where = { id: id.parse(req.params.id), farmerId: actor(res.locals).id };
  if (!(await db.order.count({ where }))) throw missing();
  await db.order.updateMany({
    where: { ...where, fulfilledAt: null },
    data: { fulfilledAt: new Date() },
  });
  res.json({ data: { fulfilled: true } });
});
market.get("/favorites", consumer, async (_req, res) =>
  res.json({
    data: await db.favorite.findMany({
      where: { userId: actor(res.locals).id },
      select: {
        farmer: { select: { userId: true, displayName: true, region: true } },
      },
      orderBy: { farmer: { displayName: "asc" } },
    }),
  }),
);
market.put("/favorites/:id", consumer, async (req, res) => {
  const farmerId = id.parse(req.params.id),
    userId = actor(res.locals).id,
    { saved } = z.strictObject({ saved: z.boolean() }).parse(req.body);
  if (!(await db.farmerProfile.count({ where: { userId: farmerId } })))
    throw missing();
  if (saved)
    await db.favorite.upsert({
      where: { userId_farmerId: { userId, farmerId } },
      create: { userId, farmerId },
      update: {},
    });
  else await db.favorite.deleteMany({ where: { userId, farmerId } });
  res.json({ data: { saved } });
});
market.get("/products/:id/reviews", async (req, res) => {
  const productId = id.parse(req.params.id),
    page = pageInput.parse(req.query.page);
  const where = { productId, product: { published: true } };
  const [items, total] = await Promise.all([
    db.review.findMany({
      where,
      select: {
        stars: true,
        body: true,
        createdAt: true,
        user: { select: { name: true } },
      },
      orderBy: [{ createdAt: "desc" }, { userId: "asc" }],
      skip: (page - 1) * 12,
      take: 12,
    }),
    db.review.count({ where }),
  ]);
  res.json({ data: { items, total } });
});
market.put("/products/:id/review", consumer, async (req, res) => {
  const userId = actor(res.locals).id,
    productId = id.parse(req.params.id),
    body = z
      .strictObject({
        stars: z.number().int().min(1).max(5),
        body: z.string().trim().min(1).max(1000),
      })
      .parse(req.body);
  await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Product" WHERE "id"=${productId}::uuid FOR UPDATE`;
    if (
      !(await tx.orderItem.count({
        where: {
          productId,
          order: { buyerId: userId, fulfilledAt: { not: null } },
        },
      }))
    )
      throw conflict("Reviews are available after you collect this product.");
    await tx.review.upsert({
      where: { productId_userId: { productId, userId } },
      create: { productId, userId, ...body },
      update: body,
    });
    const result = await tx.review.aggregate({
      where: { productId },
      _avg: { stars: true },
    });
    await tx.product.update({
      where: { id: productId },
      data: { rating: Math.round((result._avg.stars ?? 0) * 10) / 10 },
    });
  });
  res.json({ data: { saved: true } });
});
const participant = requireAccount("farmer", "consumer");
async function checkOrder(orderId: string, userId: string) {
  if (
    !(await db.order.count({
      where: { id: orderId, OR: [{ buyerId: userId }, { farmerId: userId }] },
    }))
  )
    throw missing();
}
market.get("/orders/:id/messages", participant, async (req, res) => {
  const orderId = id.parse(req.params.id),
    page = pageInput.parse(req.query.page);
  await checkOrder(orderId, actor(res.locals).id);
  const [items, total] = await Promise.all([
    db.orderMessage.findMany({
      where: { orderId },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * 12,
      take: 12,
      select: {
        id: true,
        createdAt: true,
        body: true,
        sender: { select: { name: true } },
      },
    }),
    db.orderMessage.count({ where: { orderId } }),
  ]);
  res.json({ data: { items, total } });
});
market.post("/orders/:id/messages", participant, async (req, res) => {
  const orderId = id.parse(req.params.id),
    senderId = actor(res.locals).id;
  await checkOrder(orderId, senderId);
  const { body } = z
    .strictObject({ body: z.string().trim().min(1).max(1500) })
    .parse(req.body);
  const result = await db.orderMessage.create({
    data: { orderId, senderId, body },
    select: { id: true },
  });
  res.status(201).json({ data: result });
});
