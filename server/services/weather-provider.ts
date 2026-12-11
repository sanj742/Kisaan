import { EnvHttpProxyAgent, fetch } from "undici";
import { ApiError } from "./security.js";

const dispatcher = new EnvHttpProxyAgent();
export function requireWeatherEnabled() {
  if (process.env.WEATHER_ENABLED === "false")
    throw new ApiError(
      503,
      "WEATHER_DISABLED",
      "Weather is disabled for this deployment.",
    );
}
export async function providerJson(url: URL): Promise<unknown> {
  const response = await fetch(url, {
    dispatcher,
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Weather provider request failed.");
  return response.json();
}

export function boundedCache<T>(maxEntries: number, ttl: number) {
  const entries = new Map<string, { expires: number; result: Promise<T> }>();
  return (key: string, load: () => Promise<T>) => {
    const hit = entries.get(key);
    if (hit && hit.expires > Date.now()) return hit.result;
    entries.delete(key);
    if (entries.size >= maxEntries)
      entries.delete(entries.keys().next().value!);
    const result = load().catch((error: unknown) => {
      if (entries.get(key)?.result === result) entries.delete(key);
      throw error;
    });
    entries.set(key, { expires: Date.now() + ttl, result });
    return result;
  };
}
