import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import type { z } from "zod";
import { db, publicFields } from "../data/db.js";
import { sessionLifetime } from "../config.js";
import {
  ApiError,
  digest,
  sessionToken,
  hashPassword,
  checkPassword,
  signupInput,
  loginInput,
} from "./security.js";

const dummyHash = hashPassword(sessionToken());
function sessionData(token: string) {
  return {
    tokenHash: digest(token),
    expiresAt: new Date(Date.now() + sessionLifetime),
  };
}
async function revoke(tx: Prisma.TransactionClient, oldToken?: string) {
  if (oldToken)
    await tx.session.deleteMany({ where: { tokenHash: digest(oldToken) } });
}
async function createAccount(
  input: z.infer<typeof signupInput>,
  isDemo: boolean,
  oldToken?: string,
) {
  const token = sessionToken();
  const passwordHash = await hashPassword(input.password);
  try {
    const account = await db.$transaction(async (tx) => {
      await revoke(tx, oldToken);
      return tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          role: input.role,
          passwordHash,
          isDemo,
          farm:
            input.role === "farmer"
              ? { create: { displayName: input.name } }
              : undefined,
          sessions: { create: sessionData(token) },
        },
        select: publicFields,
      });
    });
    return { account, token };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new ApiError(
        409,
        "ACCOUNT_UNAVAILABLE",
        "An account cannot be created with these details.",
      );
    throw error;
  }
}
export function signUp(input: z.infer<typeof signupInput>, oldToken?: string) {
  return createAccount(input, false, oldToken);
}
export async function startDemoFarmer(oldToken?: string) {
  if (process.env.DEMO_FARMER_ENABLED === "false")
    throw new ApiError(403, "DEMO_DISABLED", "Demo farmer access is disabled.");
  const current = await currentAccount(oldToken);
  if (current) {
    if (current.role === "farmer" && current.isDemo)
      return { account: current, token: null };
    throw new ApiError(
      409,
      "ACCOUNT_ACTIVE",
      "An account is already signed in.",
    );
  }
  const id = randomUUID();
  return createAccount(
    {
      name: "Demo Farm " + id.slice(0, 8),
      email: id + "@prototype.invalid",
      password: sessionToken(),
      role: "farmer",
    },
    true,
    oldToken,
  );
}
export async function signIn(
  input: z.infer<typeof loginInput>,
  oldToken?: string,
) {
  const row = await db.user.findUnique({
    where: { email: input.email },
    select: { ...publicFields, passwordHash: true },
  });
  const valid = await checkPassword(
    row?.passwordHash ?? (await dummyHash),
    input.password,
  );
  if (!row || !valid)
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  const token = sessionToken();
  await db.$transaction(async (tx) => {
    await revoke(tx, oldToken);
    await tx.session.create({
      data: { ...sessionData(token), userId: row.id },
    });
  });
  const { id, email, name, role, isDemo } = row;
  return { account: { id, email, name, role, isDemo }, token };
}
export async function currentAccount(token?: string) {
  if (!token || !/^[a-zA-Z0-9_-]{43}$/.test(token)) return null;
  const session = await db.session.findFirst({
    where: { tokenHash: digest(token), expiresAt: { gt: new Date() } },
    select: { user: { select: publicFields } },
  });
  return session?.user ?? null;
}
export async function signOut(token?: string) {
  if (token)
    await db.session.deleteMany({ where: { tokenHash: digest(token) } });
}
