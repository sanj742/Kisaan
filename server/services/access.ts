import type { Request, RequestHandler } from "express";
import type { Role } from "@prisma/client";
import { parseCookie } from "cookie";
import { sessionCookie } from "../config.js";
import type { Account } from "../data/db.js";
import { currentAccount } from "./accounts.js";
import { ApiError } from "./security.js";
export function readToken(req: Request) {
  return parseCookie(req.headers.cookie ?? "")[sessionCookie];
}
export function requireAccount(...roles: Role[]): RequestHandler {
  return async (req, res, next) => {
    const user = await currentAccount(readToken(req));
    if (!user)
      throw new ApiError(
        401,
        "SIGN_IN_REQUIRED",
        "Please sign in to continue.",
      );
    if (roles.length && !roles.includes(user.role))
      throw new ApiError(
        403,
        "FORBIDDEN",
        "This account cannot access that resource.",
      );
    res.locals.account = user;
    next();
  };
}
export function actor(locals: Record<string, unknown>): Account {
  return locals.account as Account;
}
