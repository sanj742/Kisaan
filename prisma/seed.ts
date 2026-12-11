import "dotenv/config";
import { Role } from "@prisma/client";
import { hashPassword } from "../server/services/security.js";

import { db } from "../server/data/db.js";
async function seed() {
  if (process.env.ALLOW_DEMO_SEED !== "true")
    throw new Error(
      "Set ALLOW_DEMO_SEED=true for an explicitly selected demo database.",
    );
  const password = process.env.DEMO_PASSWORD ?? "";
  if (password.length < 12 || password.length > 128)
    throw new Error("Set a local DEMO_PASSWORD of 12–128 characters.");
  const passwordHash = await hashPassword(password);
  await db.$transaction(async (tx) => {
    for (const role of [Role.consumer, Role.farmer, Role.admin]) {
      const email = role + "@demo.example";
      const existing = await tx.user.findUnique({ where: { email } });
      if (existing && (!existing.isDemo || existing.role !== role))
        throw new Error("Seed address already belongs to a different account.");
      const name = {
        consumer: "Demo Consumer",
        farmer: "Demo Sahyadri Farm",
        admin: "Demo Administrator",
      }[role];
      await tx.user.upsert({
        where: { email },
        create: { name, email, role, passwordHash, isDemo: true },
        update: {},
      });
    }
    const farmer = await tx.user.findUniqueOrThrow({
      where: { email: "farmer@demo.example" },
    });
    await tx.farmerProfile.upsert({
      where: { userId: farmer.id },
      create: {
        userId: farmer.id,
        displayName: farmer.name,
        region: "Maharashtra",
      },
      update: {},
    });
    const examples = [
      {
        name: "Fresh Basmati Rice",
        category: "Grains",
        price: 85,
        unit: "kg",
        quantity: 500,
        description:
          "Premium quality basmati rice, freshly harvested from organic farms in Punjab.",
        images: ["/images/rice.webp"],
        location: "Punjab, India",
        harvestDate: "2024-11-15",
        isOrganic: true,
      },
      {
        name: "Organic Tomatoes",
        category: "Vegetables",
        price: 40,
        unit: "kg",
        quantity: 200,
        description:
          "Fresh, juicy tomatoes grown without pesticides. Perfect for cooking and salads.",
        images: ["/images/tomatoes.webp"],
        location: "Jharkhand, India",
        harvestDate: "2024-12-01",
        isOrganic: true,
      },
      {
        name: "Fresh Banana",
        category: "Fruits",
        price: 80,
        unit: "dozen",
        quantity: 100,
        description:
          "Sweet and succulent Alphonso mangoes, the king of fruits from Maharashtra.",
        images: ["/images/bananas.webp"],
        location: "Maharashtra, India",
        harvestDate: "2024-11-28",
        isOrganic: false,
      },
      {
        name: "Organic Wheat",
        category: "Grains",
        price: 45,
        unit: "kg",
        quantity: 1e3,
        description:
          "High-quality organic wheat flour, stone-ground for maximum nutrition.",
        images: ["/images/wheat.webp"],
        location: "Uttar Pradesh, India",
        harvestDate: "2024-11-20",
        isOrganic: true,
      },
    ];

    for (const [index, item] of examples.entries()) {
      const sku = ["DEMO-RICE", "DEMO-TOMATO", "DEMO-BANANA", "DEMO-WHEAT"][
          index
        ],
        slug = item.category.toLowerCase();
      await tx.category.upsert({
        where: { slug },
        create: { slug, name: item.category },
        update: {},
      });
      const fields = {
        name: item.name,
        description:
          index === 2 ? "Sweet bananas from Maharashtra." : item.description,
        region: item.location.split(",")[0],
        organic: item.isOrganic,
        harvestDate: new Date(item.harvestDate),
        published: true,
      };
      const product = await tx.product.upsert({
        where: { farmerId_sku: { farmerId: farmer.id, sku } },
        create: {
          ...fields,
          farmerId: farmer.id,
          sku,
          unit: item.unit,
          pricePaise: item.price * 100,
          quantity: item.quantity,
          categorySlug: slug,
          isDemo: true,
        },
        update: fields,
      });
      await tx.productImage.upsert({
        where: { productId_position: { productId: product.id, position: 0 } },
        create: {
          productId: product.id,
          position: 0,
          url: item.images[0],
          alt: item.name,
        },
        update: { url: item.images[0], alt: item.name },
      });
    }
  });
  console.log("Demo accounts and four labelled sample listings are ready.");
}
try {
  await seed();
} finally {
  await db.$disconnect();
}
