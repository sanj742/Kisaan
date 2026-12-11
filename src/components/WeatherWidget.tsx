import { WeatherIcon } from "./WeatherIcon";
import { useTranslation } from "../i18n";
import { useWeather, weatherTime } from "../useWeather";
import { FetchState } from "./States";
import { CloudRain, Droplets, Thermometer, Wind } from "lucide-react";
const WeatherWidget = () => {
  const t = useTranslation();

  const { resource } = useWeather();
  if (!resource.data) return <FetchState {...resource} />;
  const { current, location, observedAt } = resource.data;
  return (
    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-lg">{t(location)}</h3>
          <p className="text-blue-100 text-sm">{t("Current Weather")}</p>
        </div>
        <WeatherIcon condition={current.condition} />
      </div>
      <p className="text-xs text-blue-100 mb-2">
        <a href="https://open-meteo.com/">{t("Open-Meteo")}</a> ·{" "}
        {weatherTime(observedAt)}
      </p>
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-1">
          <Thermometer className="w-5 h-5" />
          <span className="text-3xl font-bold">
            {t(current.temperature)}
            {t("°C")}
          </span>
        </div>
        <p className="text-blue-100">{t(current.condition)}</p>
      </div>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div className="flex items-center space-x-2">
          <Droplets className="w-4 h-4" />
          <div>
            <p className="text-blue-100">{t("Humidity")}</p>
            <p className="font-medium">{t(current.humidity)}%</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Wind className="w-4 h-4" />
          <div>
            <p className="text-blue-100">{t("Wind")}</p>
            <p className="font-medium">
              {t(current.windSpeed)}
              {t(" km/h")}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <CloudRain className="w-4 h-4" />
          <div>
            <p className="text-blue-100">{t("Rainfall")}</p>
            <p className="font-medium">
              {t(current.rainfall)}
              {t(" mm")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default WeatherWidget;
