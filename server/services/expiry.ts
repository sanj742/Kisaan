import { db } from "../data/db.js";

export async function clearExpiredRecords() {
  const expired = { expiresAt: { lte: new Date() } };
  await db.$transaction([
    db.session.deleteMany({ where: expired }),
    db.rateBucket.deleteMany({ where: expired }),
  ]);
}
