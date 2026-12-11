import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export function createClient(connection: string) {
  const url = new URL(connection);
  const schema = url.searchParams.get("schema") ?? "public";
  if (!/^[a-z_][a-z0-9_]*$/.test(schema))
    throw new Error("Use a lowercase PostgreSQL schema name.");
  url.searchParams.delete("schema");
  return new PrismaClient({
    adapter: new PrismaPg(
      {
        connectionString: url.toString(),
        ...(process.env.VERCEL === "1"
          ? { max: 2, idleTimeoutMillis: 10000 }
          : {}),
        options: "-c search_path=" + schema,
      },
      { schema },
    ),
  });
}
