import "dotenv/config";
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { createClient } from "../server/data/client.js";
import {
  hashPassword,
  checkPassword,
  signupInput,
  digest,
} from "../server/services/security.js";

test("passwords use salted Argon2id and public signup accepts only customer roles", async () => {
  const password = "a sufficiently long test phrase";
  const a = await hashPassword(password),
    b = await hashPassword(password);
  assert.match(a, /^\$argon2id\$/);
  assert.notEqual(a, b);
  assert.equal(await checkPassword(a, password), true);
  assert.equal(await checkPassword(a, "wrong"), false);
  assert.equal(
    signupInput.safeParse({
      name: "Farmer",
      email: "a@example.test",
      password,
      role: "admin",
    }).success,
    false,
  );
});
test("account API on a fresh migrated PostgreSQL schema", async (t) => {
  const original = process.env.DATABASE_URL;
  assert.ok(original, "Set DATABASE_URL to a development PostgreSQL database.");
  const schema = "test_" + randomUUID().replaceAll("-", "");
  const testUrl = new URL(original);
  testUrl.searchParams.set("schema", schema);
  process.env.DATABASE_URL = testUrl.toString();
  process.env.APP_ORIGIN = "https://kisaan.example.test";
  const management = createClient(original);
  t.after(async () => {
    try {
      await management.$executeRawUnsafe(
        'DROP SCHEMA IF EXISTS "' + schema + '" CASCADE',
      );
    } finally {
      await management.$disconnect();
    }
  });
  execFileSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    { env: process.env, stdio: "pipe" },
  );
  const { app } = await import("../server/app.js");
  const { db } = await import("../server/data/db.js");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  t.after(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    await db.$disconnect();
  });
  const url = "http://127.0.0.1:" + address.port + "/api/v1";
  async function request(
    path: string,
    method = "GET",
    body?: unknown,
    cookie = "",
    origin = process.env.APP_ORIGIN!,
  ) {
    return fetch(url + path, {
      method,
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }
  const password = "demonstration test passphrase";
  const farmer = {
    name: "Test Farm",
    email: "FARM@EXAMPLE.TEST",
    role: "farmer",
    password,
  };
  const buyer = {
    name: "Test Buyer",
    email: "buyer@example.test",
    role: "consumer",
    password,
  };
  let farmerCookie = "",
    buyerCookie = "";
  const session = (r: Response) => r.headers.get("set-cookie")!.split(";")[0];
  await t.test("authentication, origin and validation errors", async () => {
    assert.equal((await request("/me")).status, 401);
    assert.equal(
      (
        await request(
          "/auth/signup",
          "POST",
          farmer,
          "",
          "https://other.example",
        )
      ).status,
      403,
    );
    const invalid = await request("/auth/signup", "POST", {
      ...farmer,
      role: "admin",
    });
    assert.equal(invalid.status, 422);
    assert.ok((await invalid.json()).error.requestId);
  });
  await t.test(
    "concurrent registration is unique and creates a farm and secure session",
    async () => {
      const results = await Promise.all([
        request("/auth/signup", "POST", farmer),
        request("/auth/signup", "POST", farmer),
      ]);
      assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
      const result = results.find((r) => r.status === 201)!;
      farmerCookie = session(result);
      const cookie = result.headers.get("set-cookie")!;
      for (const part of [
        "__Host-kisaan_session=",
        "HttpOnly",
        "Secure",
        "Path=/",
        "SameSite=Lax",
      ])
        assert.ok(cookie.includes(part));
      const { data } = await result.json();
      assert.equal(data.email, "farm@example.test");
      assert.equal(data.passwordHash, undefined);
      assert.equal(data.isDemo, false);
      assert.equal(await db.farmerProfile.count(), 1);
      assert.equal(
        (await db.session.findFirstOrThrow()).tokenHash,
        digest(farmerCookie.split("=")[1]),
      );
    },
  );
  await t.test(
    "resource ownership and three distinct server roles",
    async () => {
      const res = await request("/auth/signup", "POST", buyer);
      assert.equal(res.status, 201);
      buyerCookie = session(res);
      assert.equal(
        (await request("/consumer/summary", "GET", undefined, buyerCookie))
          .status,
        200,
      );
      assert.equal(
        (await request("/farmer/farm", "GET", undefined, buyerCookie)).status,
        403,
      );
      assert.equal(
        (await request("/farmer/farm", "GET", undefined, farmerCookie)).status,
        200,
      );
      assert.equal(
        (await request("/consumer/summary", "GET", undefined, farmerCookie))
          .status,
        403,
      );
      assert.equal(
        (await request("/admin/summary", "GET", undefined, farmerCookie))
          .status,
        403,
      );
      assert.equal(
        (
          await request(
            "/me",
            "PATCH",
            { name: "New name", role: "admin" },
            buyerCookie,
          )
        ).status,
        422,
      );
      const edit = await request(
        "/me",
        "PATCH",
        { name: "Changed Farm" },
        farmerCookie,
      );
      assert.equal(edit.status, 200);
      assert.equal(
        (
          await (
            await request("/farmer/farm", "GET", undefined, farmerCookie)
          ).json()
        ).data.displayName,
        "Changed Farm",
      );
      assert.equal(
        (await (await request("/me", "GET", undefined, buyerCookie)).json())
          .data.name,
        buyer.name,
      );
      await db.user.create({
        data: {
          name: "Test Administrator",
          email: "admin@example.test",
          role: "admin",
          passwordHash: await hashPassword(password),
        },
      });
      const admin = await request("/auth/login", "POST", {
        email: "admin@example.test",
        password,
      });
      assert.equal(
        (await request("/admin/summary", "GET", undefined, session(admin)))
          .status,
        200,
      );
    },
  );
  await t.test(
    "competing checkouts, replay, stock revisions, order privacy and verified reviews",
    async () => {
      const otherBuyer = session(
        await request("/auth/signup", "POST", {
          ...buyer,
          email: "second-buyer@example.test",
        }),
      );
      const otherFarmer = session(
        await request("/auth/signup", "POST", {
          ...farmer,
          email: "second-farmer@example.test",
        }),
      );
      const listing = {
        name: "Spinach",
        description: "Fresh bunch ready for collection.",
        price: 24.5,
        quantity: 1,
        category: "Vegetables",
        region: "Punjab",
        unit: "kg",
        organic: true,
        harvestDate: "2026-12-03",
        published: true,
      };
      const create = await request(
        "/farmer/products",
        "POST",
        listing,
        farmerCookie,
      );
      assert.equal(create.status, 201);
      const { data: p } = await create.json();
      const items = [{ id: p.id, quantity: 1, pricePaise: 2450 }];
      assert.equal(
        (
          await request(
            "/farmer/products/" + p.id,
            "PUT",
            { ...listing, revision: 0 },
            otherFarmer,
          )
        ).status,
        404,
      );
      assert.equal(
        (await request("/farmer/products", "POST", listing, buyerCookie))
          .status,
        403,
      );
      assert.equal(
        (
          await request(
            "/products/" + p.id + "/review",
            "PUT",
            { stars: 5, body: "Before collection" },
            buyerCookie,
          )
        ).status,
        409,
      );
      const photoPath = url + "/farmer/products/" + p.id + "/photo";
      const upload = (cookie: string, bytes: Uint8Array) =>
        fetch(photoPath, {
          method: "PUT",
          headers: {
            Origin: process.env.APP_ORIGIN!,
            Cookie: cookie,
            "Content-Type": "image/png",
          },
          body: Buffer.from(bytes),
        });
      assert.equal((await upload(otherFarmer, Buffer.from("bad"))).status, 404);
      assert.equal(
        (await upload(farmerCookie, Buffer.from("bad"))).status,
        422,
      );
      const { default: sharp } = await import("sharp");
      const image = await sharp({
        create: { width: 2, height: 2, channels: 3, background: "green" },
      })
        .png()
        .toBuffer();
      assert.equal((await upload(farmerCookie, image)).status, 200);
      const pic = await request("/products/" + p.id + "/photo");
      assert.equal(pic.headers.get("content-type"), "image/webp");
      assert.equal(
        Buffer.from(await pic.arrayBuffer()).toString("ascii", 8, 12),
        "WEBP",
      );
      const cookies = [buyerCookie, otherBuyer];
      for (const cookie of cookies) {
        const body = { key: randomUUID(), items: [{ id: p.id, quantity: 1 }] };
        for (let i = 0; i < 2; i++)
          assert.equal(
            (await request("/cart/import", "POST", body, cookie)).status,
            200,
          );
      }
      assert.equal(
        (
          await request(
            "/orders",
            "POST",
            { key: randomUUID(), items: [{ ...items[0], pricePaise: 1 }] },
            buyerCookie,
          )
        ).status,
        409,
      );
      const keys = cookies.map(() => randomUUID());
      const orders = await Promise.all(
        cookies.map((cookie, i) =>
          request("/orders", "POST", { key: keys[i], items }, cookie),
        ),
      );
      assert.deepEqual(orders.map((o) => o.status).sort(), [201, 409]);
      const winner = orders.findIndex((o) => o.status === 201),
        buyerSession = cookies[winner];
      const order = (await orders[winner].json()).data[0];
      assert.equal(order.totalPaise, 2450);
      assert.equal(order.isDemo, false);
      const replay = await request(
        "/orders",
        "POST",
        { key: keys[winner], items },
        buyerSession,
      );
      assert.equal((await replay.json()).data[0].id, order.id);
      assert.equal(await db.order.count(), 1);
      assert.equal(
        Number(
          (await db.product.findUniqueOrThrow({ where: { id: p.id } }))
            .quantity,
        ),
        0,
      );
      assert.equal(
        (
          await request(
            "/farmer/products/" + p.id,
            "PUT",
            { ...listing, revision: 0 },
            farmerCookie,
          )
        ).status,
        409,
      );
      const thread = "/orders/" + order.id + "/messages";
      assert.equal(
        (
          await request(
            thread,
            "POST",
            { body: "Collection at noon" },
            buyerSession,
          )
        ).status,
        201,
      );
      assert.equal(
        (await request(thread, "GET", undefined, cookies[1 - winner])).status,
        404,
      );
      assert.equal(
        (await request(thread, "GET", undefined, farmerCookie)).status,
        200,
      );
      assert.equal(
        (
          await request(
            "/orders/" + order.id + "/fulfil",
            "POST",
            undefined,
            otherFarmer,
          )
        ).status,
        404,
      );
      assert.equal(
        (
          await request(
            "/orders/" + order.id + "/fulfil",
            "POST",
            undefined,
            farmerCookie,
          )
        ).status,
        200,
      );
      assert.equal(
        (
          await request(
            "/products/" + p.id + "/review",
            "PUT",
            { stars: 4, body: "Good spinach" },
            buyerSession,
          )
        ).status,
        200,
      );
      assert.equal(
        (await (await request("/products/" + p.id)).json()).data.rating,
        4,
      );
    },
  );
  await t.test(
    "public sitemaps use the configured host and exclude private routes and demo product URLs",
    async () => {
      const base = url.replace("/api/v1", "");
      const robots = await fetch(base + "/robots.txt");
      assert.equal(robots.status, 200);
      assert.match(
        await robots.text(),
        /Sitemap: https:\/\/kisaan.example.test\/sitemap.xml/,
      );
      const index = await fetch(base + "/sitemap.xml");
      assert.match(await index.text(), /sitemaps\/1.xml/);
      const product = await db.product.findFirstOrThrow();
      const item = "/product/" + product.id;
      let map = await (await fetch(base + "/sitemaps/1.xml")).text();
      assert.ok(
        map.includes(item) &&
          map.includes("/marketplace") &&
          !map.includes("/profile"),
      );
      await db.product.update({
        where: { id: product.id },
        data: { isDemo: true },
      });
      map = await (await fetch(base + "/sitemaps/1.xml")).text();
      assert.ok(!map.includes(item));
      assert.equal(
        (await fetch(base + "/profile")).headers.get("x-robots-tag"),
        "noindex",
      );
    },
  );
  await t.test(
    "guest practice farms own their published products and preserve signed-in roles",
    async () => {
      assert.equal(
        (await (await request("/prototype")).json()).data.demoFarmer,
        true,
      );
      assert.equal(
        (await request("/auth/demo-farmer", "POST", {}, buyerCookie)).status,
        409,
      );
      assert.equal(
        (await request("/auth/demo-farmer", "POST", {}, farmerCookie)).status,
        409,
      );
      const start = await request("/auth/demo-farmer", "POST", {});
      assert.equal(start.status, 201);
      const owner = session(start);
      const account = (await start.json()).data;
      assert.equal(account.role, "farmer");
      assert.equal(account.isDemo, true);
      const repeat = await request("/auth/demo-farmer", "POST", {}, owner);
      assert.equal(repeat.status, 200);
      assert.equal((await repeat.json()).data.id, account.id);
      const fields = {
        name: "Practice millet",
        description: "A practice listing for millet.",
        price: 35,
        quantity: 10,
        category: "Grains",
        region: "Jaipur",
        unit: "kg",
        organic: false,
        harvestDate: "2026-12-01",
        published: true,
      };
      const creation = await request("/farmer/products", "POST", fields, owner);
      assert.equal(creation.status, 201);
      const product = (await creation.json()).data;
      const visit = await request("/products/" + product.id);
      assert.deepEqual(
        [(await visit.json()).data.isDemo, visit.status],
        [true, 200],
      );
      const second = session(await request("/auth/demo-farmer", "POST", {}));
      assert.equal(
        (
          await request(
            "/farmer/products/" + product.id,
            "PUT",
            { ...fields, revision: product.revision },
            second,
          )
        ).status,
        404,
      );
      assert.equal(
        (
          await request(
            "/farmer/products/" + product.id,
            "PUT",
            { ...fields, published: false, revision: product.revision },
            owner,
          )
        ).status,
        200,
      );
      assert.equal((await request("/products/" + product.id)).status, 404);
      process.env.DEMO_FARMER_ENABLED = "false";
      try {
        assert.equal(
          (await (await request("/prototype")).json()).data.demoFarmer,
          false,
        );
        assert.equal(
          (await request("/auth/demo-farmer", "POST", {})).status,
          403,
        );
      } finally {
        delete process.env.DEMO_FARMER_ENABLED;
      }
    },
  );
  await t.test(
    "city search validates input and reports disabled weather on both weather routes",
    async () => {
      assert.equal((await request("/weather/locations?q=x")).status, 422);
      assert.equal((await request("/weather?place=-2")).status, 422);
      process.env.WEATHER_ENABLED = "false";
      try {
        for (const path of [
          "/weather/locations?q=Jaipur",
          "/weather?place=1269515",
          "/weather",
        ]) {
          const result = await request(path);
          assert.equal(result.status, 503);
          assert.equal((await result.json()).error.code, "WEATHER_DISABLED");
        }
      } finally {
        delete process.env.WEATHER_ENABLED;
      }
    },
  );
  await t.test(
    "login rotates the session, logout revokes it and expired sessions fail",
    async () => {
      assert.equal(
        (
          await request("/auth/login", "POST", {
            email: buyer.email,
            password: "wrong",
          })
        ).status,
        401,
      );
      const login = await request(
        "/auth/login",
        "POST",
        { email: buyer.email, password },
        buyerCookie,
      );
      assert.equal(login.status, 200);
      const fresh = session(login);
      assert.notEqual(fresh, buyerCookie);
      assert.equal(
        (await request("/me", "GET", undefined, buyerCookie)).status,
        401,
      );
      assert.equal(
        (await request("/auth/logout", "POST", undefined, fresh)).status,
        204,
      );
      assert.equal((await request("/me", "GET", undefined, fresh)).status, 401);
      await db.session.update({
        where: { tokenHash: digest(farmerCookie.split("=")[1]) },
        data: { expiresAt: new Date(0) },
      });
      assert.equal(
        (await request("/me", "GET", undefined, farmerCookie)).status,
        401,
      );
    },
  );
  await t.test(
    "unknown API resources return JSON and repeated auth requests are throttled",
    async () => {
      const unknown = await request("/absent");
      assert.equal(unknown.status, 404);
      assert.equal((await unknown.json()).error.code, "NOT_FOUND");
      let response = await request("/auth/login", "POST", {});
      for (let i = 0; i < 21 && response.status !== 429; i++)
        response = await request("/auth/login", "POST", {});
      assert.equal(response.status, 429);
      assert.ok(Number(response.headers.get("retry-after")) > 0);
    },
  );
});
