import {
  boundedCache,
  providerJson,
  requireWeatherEnabled,
} from "./weather-provider.js";
import { resolveCity } from "./weather-locations.js";
import { z } from "zod";
import { ApiError } from "./security.js";
export const cities: Record<string, [number, number]> = {
  "Delhi, India": [28.61, 77.21],
  "Mumbai, Maharashtra": [19.08, 72.88],
  "Bangalore, Karnataka": [12.97, 77.59],
  "Chennai, Tamil Nadu": [13.08, 80.27],
  "Kolkata, West Bengal": [22.57, 88.36],
  "Pune, Maharashtra": [18.52, 73.86],
};

const numbers = z.array(z.number()).min(7).max(38);
const schema = z.object({
  current: z.object({
    time: z.string(),
    is_day: z.union([z.literal(0), z.literal(1)]),
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    wind_speed_10m: z.number(),
    weather_code: z.number(),
  }),
  daily: z.object({
    time: z.array(z.iso.date()).min(7).max(38),
    temperature_2m_max: numbers,
    temperature_2m_min: numbers,
    weather_code: numbers,
    precipitation_probability_max: numbers,
    precipitation_sum: numbers,
  }),
});
function condition(code: number) {
  if (code === 0) return "Sunny";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain";
  if (code <= 86) return "Snow";
  return "Thunderstorm";
}
async function download(location: string, lat: number, lon: number) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "Asia/Kolkata",
    current:
      "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code,is_day",
    daily:
      "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,precipitation_sum",
    forecast_days: "7",
    past_days: String(
      Number(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "numeric",
        }).format(new Date()),
      ) - 1,
    ),
  });
  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.search = params.toString();
    const { current: c, daily: d } = schema.parse(await providerJson(url));
    const today = c.time.slice(0, 10);
    const days = d.time.map((date, i) => ({
      date,
      high: d.temperature_2m_max[i],
      low: d.temperature_2m_min[i],
      condition: condition(d.weather_code[i]),
      precipitation: d.precipitation_probability_max[i],
      rain: d.precipitation_sum[i],
    }));
    const forecast = days.filter((day) => day.date >= today).slice(0, 7),
      month = days.filter(
        (day) => day.date.startsWith(today.slice(0, 7)) && day.date <= today,
      );
    if (forecast.length !== 7 || !month.length) throw new Error();
    const summary = {
      temperature: Math.round(
        month.reduce((n, d) => n + (d.high + d.low) / 2, 0) / month.length,
      ),
      rainfall: month.reduce((n, d) => n + d.rain, 0),
      sunny: month.filter((d) => d.condition === "Sunny").length,
      rainy: month.filter((d) => d.rain > 0).length,
    };
    const alerts = [];
    if (forecast[0].precipitation >= 60)
      alerts.push({
        type: "weather",
        severity: "medium",
        message: "Rain is likely today. Consider covering harvested produce.",
      });
    if (c.temperature_2m >= 35)
      alerts.push({
        type: "weather",
        severity: "high",
        message: "High temperature. Plan field work for cooler hours.",
      });
    return {
      location,
      observedAt: c.time + "+05:30",
      source: "Open-Meteo",
      current: {
        temperature: c.temperature_2m,
        humidity: c.relative_humidity_2m,
        rainfall: c.precipitation,
        windSpeed: c.wind_speed_10m,
        condition:
          c.weather_code === 0 && c.is_day === 0
            ? "Clear night"
            : condition(c.weather_code),
      },
      forecast,
      alerts,
      summary,
    };
  } catch {
    throw new ApiError(
      503,
      "WEATHER_UNAVAILABLE",
      "Weather data is temporarily unavailable. Please retry.",
    );
  }
}
const cachedForecast = boundedCache<Awaited<ReturnType<typeof download>>>(
  128,
  10 * 60_000,
);
export async function weatherFor(location: string | number) {
  requireWeatherEnabled();
  if (typeof location === "number") {
    const place = await resolveCity(location);
    return cachedForecast("id:" + location, () =>
      download(place.name, place.latitude, place.longitude),
    );
  }
  if (!Object.hasOwn(cities, location))
    throw new ApiError(422, "UNKNOWN_CITY", "Choose a supported city.");
  const [latitude, longitude] = cities[location];
  return cachedForecast(location, () =>
    download(location, latitude, longitude),
  );
}
