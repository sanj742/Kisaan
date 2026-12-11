import { useState, type FormEvent } from "react";
import { MapPin, Search } from "lucide-react";
import { useTranslation } from "../i18n";
import { useResource } from "../useResource";
import { presetCities, type CityMatch, type WeatherCity } from "../useWeather";
import { FetchState, actionClass, fieldClass } from "./States";

export function WeatherLocation({
  city,
  choose,
}: {
  city: WeatherCity;
  choose: (city: WeatherCity) => void;
}) {
  const t = useTranslation();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const matches = useResource<CityMatch[]>(
    query ? "/weather/locations?q=" + encodeURIComponent(query) : null,
  );
  function search(event: FormEvent) {
    event.preventDefault();
    const term = input.trim();
    if (term.length < 2) return;
    if (term === query) matches.reload();
    else setQuery(term);
  }
  function select(next: WeatherCity) {
    choose(next);
    setInput("");
    setQuery("");
  }
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-8 space-y-4">
      <div className="flex items-center gap-4">
        <MapPin aria-hidden="true" className="w-5 h-5 text-gray-500 shrink-0" />
        <select
          aria-label={t("Weather location")}
          value={city.id ? String(city.id) : city.label}
          onChange={(event) => select({ label: event.target.value })}
          className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        >
          {city.id && <option value={city.id}>{city.label}</option>}
          {presetCities.map((name) => (
            <option key={name} value={name}>
              {t(name)}
            </option>
          ))}
        </select>
      </div>
      <form onSubmit={search}>
        <label
          htmlFor="weather-city"
          className="text-sm font-medium text-gray-700"
        >
          {t("Find an Indian city")}
        </label>
        <div className="flex items-end gap-2">
          <input
            id="weather-city"
            type="search"
            value={input}
            minLength={2}
            maxLength={80}
            required
            className={fieldClass + " min-w-0"}
            onChange={(event) => {
              setInput(event.target.value);
              setQuery("");
            }}
          />
          <button
            className={actionClass + " gap-2"}
            disabled={input.trim().length < 2}
          >
            <Search aria-hidden="true" size={16} />
            {t("Search")}
          </button>
        </div>
      </form>
      <FetchState {...matches} />
      {matches.data &&
        (matches.data.length ? (
          <>
            <ul className="divide-y divide-gray-200">
              {matches.data.map((place) => (
                <li key={place.id}>
                  <button
                    onClick={() => select(place)}
                    className="w-full text-left py-2 text-primary-700 underline"
                  >
                    {place.label}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-gray-600">
              <a href="https://www.geonames.org/" className="underline">
                GeoNames
              </a>{" "}
              ·{" "}
              <a href="https://open-meteo.com/" className="underline">
                Open-Meteo
              </a>
            </p>
          </>
        ) : (
          <p role="status" className="text-sm text-gray-600">
            {t("No cities found. Try another spelling.")}
          </p>
        ))}
    </div>
  );
}
