import { useCallback, useEffect, useState } from "react";
import { useResource } from "./useResource";
import type { Forecast } from "./types";

export const presetCities = [
  "Delhi, India",
  "Mumbai, Maharashtra",
  "Bangalore, Karnataka",
  "Chennai, Tamil Nadu",
  "Kolkata, West Bengal",
  "Pune, Maharashtra",
];
export type WeatherCity = { label: string; id?: number };
export type CityMatch = { label: string; id: number };
const preference = "kisaan.weather-city";
function selectedCity(): WeatherCity {
  try {
    const saved = JSON.parse(localStorage.getItem(preference) ?? "null");
    if (
      saved &&
      typeof saved.label === "string" &&
      saved.label.length <= 240 &&
      ((Number.isSafeInteger(saved.id) && saved.id > 0) ||
        (saved.id === undefined && presetCities.includes(saved.label)))
    )
      return saved;
  } catch {
    /* Browser storage may be unavailable. */
  }
  return { label: presetCities[0] };
}
export function useWeather() {
  const [city, setCity] = useState(selectedCity);
  const resource = useResource<Forecast>(
    city.id
      ? "/weather?place=" + city.id
      : "/weather?city=" + encodeURIComponent(city.label),
  );
  const { reload } = resource;
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") reload();
    };
    const timer = window.setInterval(refresh, 10 * 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reload]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === preference || event.key === null)
        setCity(selectedCity());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const choose = useCallback((next: WeatherCity) => {
    try {
      localStorage.setItem(preference, JSON.stringify(next));
    } catch {
      /* Keep in memory for this visit. */
    }
    setCity(next);
  }, []);
  return { city, choose, resource };
}
export function weatherTime(time: string) {
  return (
    new Date(time).toLocaleString(document.documentElement.lang, {
      timeZone: "Asia/Kolkata",
    }) + " IST"
  );
}
