import { Prisma } from "@prisma/client";
import { db } from "../data/db.js";
import { ApiError } from "./security.js";
import { z } from "zod";

export const categories = [
  "Grains",
  "Vegetables",
  "Fruits",
  "Pulses",
  "Spices",
  "Other",
] as const;
export const listingInput = z.strictObject({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  category: z.enum(categories),
  region: z.string().trim().min(2).max(80),
  unit: z.enum(["kg", "dozen", "piece", "litre", "box"]),
  price: z.number().min(0.01).max(100000).multipleOf(0.01),
  quantity: z.number().int().min(0).max(100000),
  organic: z.boolean(),
  harvestDate: z.iso.date(),
  published: z.boolean().default(true),
});
export const productDetails = {
  farmer: { select: { displayName: true } },
  category: { select: { name: true } },
  images: { orderBy: { position: "asc" as const } },
  _count: { select: { reviews: true } },
};
export function view(
  p: Prisma.ProductGetPayload<{ include: typeof productDetails }>,
) {
  return {
    id: p.id,
    revision: p.revision,
    name: p.name,
    description: p.description,
    price: p.pricePaise / 100,
    quantity: Number(p.quantity),
    location: p.region,
    images: p.images.map((i) => i.url),
    category: p.category.name,
    farmerId: p.farmerId,
    farmerName: p.farmer.displayName,
    unit: p.unit,
    harvestDate: p.harvestDate?.toISOString().slice(0, 10) ?? "",
    isOrganic: p.organic,
    isDemo: p.isDemo,
    published: p.published,
    rating: p.rating,
    reviews: p._count.reviews,
  };
}
export const missing = () =>
  new ApiError(404, "NOT_FOUND", "This item is unavailable.");
export const conflict = (message: string) =>
  new ApiError(409, "CONFLICT", message);
type Tx = Prisma.TransactionClient;
export async function cartFor(tx: Tx, userId: string) {
  const rows = await tx.cartItem.findMany({
    where: { userId },
    orderBy: { productId: "asc" },
    include: { product: { include: productDetails } },
  });
  return rows.map((row) => ({
    product: view(row.product),
    quantity: Number(row.quantity),
  }));
}
// All checkout and cart writes for one buyer acquire the same lock, including retries.
export async function lockBuyer(tx: Tx, userId: string) {
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${userId}::uuid FOR UPDATE`;
}
export async function changeCart(
  tx: Tx,
  userId: string,
  productId: string,
  amount: number,
  add: boolean,
) {
  if (amount === 0 && !add) {
    await tx.cartItem.deleteMany({ where: { userId, productId } });
    return;
  }
  const product = await tx.product.findFirst({
    where: { id: productId, published: true },
  });
  if (!product) throw missing();
  const where = { userId_productId: { userId, productId } };
  const current = add ? await tx.cartItem.findUnique({ where }) : null;
  if (
    !current &&
    !(await tx.cartItem.count({ where: { userId, productId } })) &&
    (await tx.cartItem.count({ where: { userId } })) >= 100
  )
    throw conflict("A cart can hold up to 100 listings.");
  const quantity = Number(current?.quantity ?? 0) + amount;
  if (quantity > Number(product.quantity))
    throw conflict("The requested quantity exceeds the available stock.");
  await tx.cartItem.upsert({
    where,
    create: { userId, productId, quantity },
    update: { quantity },
  });
}
export const orderDetails = {
  buyer: { select: { name: true } },
  farmer: { select: { displayName: true } },
  items: { orderBy: { id: "asc" as const } },
};
export const confirmation = z
  .array(
    z.strictObject({
      id: z.uuid(),
      quantity: z.number().int().positive(),
      pricePaise: z.number().int().positive(),
    }),
  )
  .min(1)
  .max(100);
export async function checkout(
  userId: string,
  requestKey: string,
  expected: z.infer<typeof confirmation>,
) {
  return db.$transaction(async (tx) => {
    await lockBuyer(tx, userId);
    const previous = await tx.order.findMany({
      where: { buyerId: userId, requestKey },
      include: orderDetails,
    });
    if (previous.length) return previous;
    const cart = await tx.cartItem.findMany({
      where: { userId },
      orderBy: { productId: "asc" },
      include: { product: true },
    });
    if (!cart.length) throw conflict("Your cart is empty.");
    const confirm = new Map(expected.map((p) => [p.id, p]));
    if (
      confirm.size !== cart.length ||
      expected.length !== cart.length ||
      cart.some(
        (row) =>
          confirm.get(row.productId)?.quantity !== Number(row.quantity) ||
          confirm.get(row.productId)?.pricePaise !== row.product.pricePaise,
      )
    )
      throw conflict("A listing changed. Please review your cart.");
    const groups = new Map<string, typeof cart>();
    for (const row of cart) {
      const p = row.product;
      const changed = await tx.product.updateMany({
        where: {
          id: p.id,
          published: true,
          pricePaise: p.pricePaise,
          quantity: { gte: row.quantity },
        },
        data: {
          quantity: { decrement: row.quantity },
          revision: { increment: 1 },
        },
      });
      if (!changed.count)
        throw conflict("A listing changed. Please review your cart.");
      const group = groups.get(p.farmerId) ?? [];
      group.push(row);
      groups.set(p.farmerId, group);
    }
    const orders = [];
    for (const [farmerId, rows] of groups) {
      const totalPaise = rows.reduce(
        (sum, row) => sum + Number(row.quantity) * row.product.pricePaise,
        0,
      );
      if (totalPaise > 2147483647)
        throw conflict("The order total exceeds the supported limit.");
      const data = {
        buyerId: userId,
        farmerId,
        requestKey,
        totalPaise,
        isDemo: rows.some((row) => row.product.isDemo),
        items: {
          create: rows.map(({ quantity, product: p }) => ({
            productId: p.id,
            quantity,
            unit: p.unit,
            unitPricePaise: p.pricePaise,
            productName: p.name,
          })),
        },
      };
      orders.push(await tx.order.create({ data, include: orderDetails }));
    }
    await tx.cartItem.deleteMany({ where: { userId } });
    return orders;
  });
}
