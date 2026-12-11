import { Router } from "express";
import { db } from "../data/db.js";
import { actor, requireAccount } from "../services/access.js";
import { orderDetails, productDetails, view } from "../services/marketplace.js";
export const dashboard = Router();
dashboard.get(
  "/dashboard",
  requireAccount("farmer", "consumer"),
  async (_req, res) => {
    const a = actor(res.locals),
      selling = a.role === "farmer",
      where = selling ? { farmerId: a.id } : { buyerId: a.id };
    const [orders, active, listed, favorites, reviews, totals, recent] =
      await Promise.all([
        db.order.count({ where }),
        db.order.count({ where: { ...where, fulfilledAt: null } }),
        db.product.count({ where: { farmerId: a.id, published: true } }),
        db.favorite.count({ where: { userId: a.id } }),
        db.review.count({ where: { product: { farmerId: a.id } } }),
        db.order.aggregate({
          where: { ...where, isDemo: false },
          _sum: { totalPaise: true },
        }),
        db.order.findMany({
          where,
          include: orderDetails,
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);
    const ranking = await db.orderItem.groupBy({
      by: ["productId"],
      where: { order: where },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 3,
    });
    const ids = selling
      ? ranking.map((row) => row.productId)
      : [
          ...new Set(
            recent.flatMap((row) => row.items.map((i) => i.productId)),
          ),
        ].slice(0, 3);
    const products = await db.product.findMany({
      where: { id: { in: ids } },
      include: productDetails,
    });
    res.json({
      data: {
        orders,
        active,
        listed,
        favorites,
        reviews,
        totalPaise: totals._sum.totalPaise ?? 0,
        recent,
        products: ids.flatMap((id) =>
          products.filter((p) => p.id === id).map(view),
        ),
      },
    });
  },
);
