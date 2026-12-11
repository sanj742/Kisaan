import { z } from "zod";
import { ApiError } from "./security.js";
import {
  boundedCache,
  providerJson,
  requireWeatherEnabled,
} from "./weather-provider.js";

const placeSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  country_code: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  admin1: z.string().optional(),
  admin2: z.string().optional(),
  feature_code: z.string().optional(),
});
type Place = z.infer<typeof placeSchema>;
const isIndianCity = (p: Place) =>
  p.country_code === "IN" && !!p.feature_code?.startsWith("PPL");
function label(p: Place) {
  return [...new Set([p.name, p.admin2, p.admin1].filter(Boolean))].join(", ");
}
const searchCache = boundedCache<{ id: number; label: string }[]>(
  128,
  15 * 60_000,
);
const placeCache = boundedCache<Place>(256, 24 * 60 * 60_000);
const unavailable = () =>
  new ApiError(
    503,
    "LOCATION_SEARCH_UNAVAILABLE",
    "City lookup is temporarily unavailable. Please retry.",
  );
export async function searchCities(query: string) {
  requireWeatherEnabled();
  return searchCache(query.toLowerCase(), async () => {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.search = new URLSearchParams({
      name: query,
      countryCode: "IN",
      count: "12",
      language: "en",
      format: "json",
    }).toString();
    try {
      const { results } = z
        .object({ results: z.array(placeSchema).default([]) })
        .parse(await providerJson(url));
      return Promise.all(
        results
          .filter(isIndianCity)
          .slice(0, 8)
          .map(async (p) => {
            await placeCache(String(p.id), async () => p);
            return { id: p.id, label: label(p) };
          }),
      );
    } catch {
      throw unavailable();
    }
  });
}
export async function resolveCity(id: number) {
  const p = await placeCache(String(id), async () => {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/get");
    url.searchParams.set("id", String(id));
    let data: unknown;
    try {
      data = await providerJson(url);
    } catch {
      throw unavailable();
    }
    const result = placeSchema.safeParse(data);
    if (!result.success || !isIndianCity(result.data) || result.data.id !== id)
      throw new ApiError(
        404,
        "CITY_NOT_FOUND",
        "Choose an Indian city from the search results.",
      );
    return result.data;
  });
  return { name: label(p), latitude: p.latitude, longitude: p.longitude };
}
