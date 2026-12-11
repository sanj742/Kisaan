import { WeatherIcon } from "../components/WeatherIcon";
import { useTranslation } from "../i18n";
import { useWeather, weatherTime } from "../useWeather";
import { WeatherLocation } from "../components/WeatherLocation";
import {
  AlertTriangle,
  Calendar,
  CloudRain,
  Droplets,
  Thermometer,
  TrendingUp,
  Wind,
} from "lucide-react";
import { FetchState } from "../components/States";
const Weather = () => {
  const t = useTranslation();

  const { city, choose, resource } = useWeather();
  const weather = resource.data;
  const recommendations = [
    {
      crop: "Wheat",
      status: "Field tip",
      recommendation: "Check soil moisture before sowing wheat.",
      color: "success",
    },
    {
      crop: "Rice",
      status: "Caution",
      recommendation:
        "Monitor water levels. Review the forecast before scheduling irrigation.",
      color: "warning",
    },
    {
      crop: "Tomatoes",
      status: "Good",
      recommendation: "Ensure proper drainage when rain is expected.",
      color: "success",
    },
    {
      crop: "Cotton",
      status: "Monitor",
      recommendation:
        "Watch for pest activity due to humidity levels. Consider preventive measures.",
      color: "warning",
    },
  ];
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("Weather Dashboard")}
          </h1>
          <p className="text-gray-600">
            {t("Local weather forecasts and general crop guidance")}
          </p>
        </div>
        <WeatherLocation city={city} choose={choose} />
        <FetchState {...resource} />
        {weather && (
          <>
            <p className="text-sm text-gray-600 mb-4">
              <a href="https://open-meteo.com/" className="underline">
                {t("Open-Meteo")}
              </a>{" "}
              · {weatherTime(weather.observedAt)}
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-8 mb-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">
                        {t(weather.location)}
                      </h2>
                      <p className="text-blue-100">{t("Current Weather")}</p>
                    </div>
                    <WeatherIcon
                      condition={weather.current.condition}
                      size="w-16 h-16"
                    />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <Thermometer className="w-8 h-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-3xl font-bold">
                        {t(weather.current.temperature)}
                        {t("°C")}
                      </p>
                      <p className="text-blue-100 text-sm">
                        {t("Temperature")}
                      </p>
                    </div>
                    <div className="text-center">
                      <Droplets className="w-8 h-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-3xl font-bold">
                        {t(weather.current.humidity)}%
                      </p>
                      <p className="text-blue-100 text-sm">{t("Humidity")}</p>
                    </div>
                    <div className="text-center">
                      <Wind className="w-8 h-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-3xl font-bold">
                        {t(weather.current.windSpeed)}
                      </p>
                      <p className="text-blue-100 text-sm">
                        {t("Wind (km/h)")}
                      </p>
                    </div>
                    <div className="text-center">
                      <CloudRain className="w-8 h-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-3xl font-bold">
                        {t(weather.current.rainfall)}
                      </p>
                      <p className="text-blue-100 text-sm">
                        {t("Rainfall (mm)")}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                  <div className="flex items-center space-x-2 mb-6">
                    <Calendar className="w-5 h-5 text-gray-500" />
                    <h2 className="text-xl font-semibold text-gray-900">
                      {t("7-Day Forecast")}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                    {weather.forecast.map((day, index) => (
                      <div
                        key={index}
                        className="text-center p-4 rounded-lg hover:bg-gray-50"
                      >
                        <p className="text-sm font-medium text-gray-600 mb-2">
                          {new Date(day.date).toLocaleDateString(
                            document.documentElement.lang,
                            {
                              weekday: "short",
                              timeZone: "Asia/Kolkata",
                            },
                          )}
                        </p>
                        <div className="mb-2 flex justify-center">
                          <WeatherIcon
                            condition={day.condition}
                            size="w-6 h-6"
                          />
                        </div>
                        <p className="text-lg font-bold text-gray-900">
                          {t(day.high)}°
                        </p>
                        <p className="text-sm text-gray-500">{t(day.low)}°</p>
                        <p className="text-xs text-blue-600 mt-1">
                          {t(day.precipitation)}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <TrendingUp className="w-5 h-5 text-gray-500" />
                    <h2 className="text-xl font-semibold text-gray-900">
                      {t("Crop Recommendations")}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendations.map((recommendation, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {t(recommendation.crop)}
                          </h3>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${recommendation.color === "success" ? "bg-success-100 text-success-700" : recommendation.color === "warning" ? "bg-warning-100 text-warning-700" : "bg-error-100 text-error-700"}`}
                          >
                            {t(recommendation.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {t(recommendation.recommendation)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-8">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      {t("Weather Alerts")}
                    </h2>
                  </div>
                  <div className="space-y-3">
                    {!weather.alerts.length && (
                      <p>{t("No local forecast alerts.")}</p>
                    )}
                    {weather.alerts.map((alert, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border-l-4 ${alert.severity === "high" ? "border-error-500 bg-error-50" : alert.severity === "medium" ? "border-warning-500 bg-warning-50" : "border-success-500 bg-success-50"}`}
                      >
                        <div className="flex items-start space-x-2">
                          <AlertTriangle
                            className={`w-4 h-4 mt-0.5 ${alert.severity === "high" ? "text-error-500" : alert.severity === "medium" ? "text-warning-500" : "text-success-500"}`}
                          />
                          <div>
                            <p
                              className={`text-sm font-medium ${alert.severity === "high" ? "text-error-700" : alert.severity === "medium" ? "text-warning-700" : "text-success-700"}`}
                            >
                              {t(
                                alert.type === "weather"
                                  ? "Weather Alert"
                                  : "Crop Advisory",
                              )}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {t(alert.message)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    {t("This Month's Summary")}
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {t("Average Temperature")}
                      </span>
                      <span className="font-medium text-gray-900">
                        {weather.summary.temperature}
                        {t("°C")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {t("Total Rainfall")}
                      </span>
                      <span className="font-medium text-gray-900">
                        {t(weather.summary.rainfall.toFixed(1))}
                        {t(" mm")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {t("Sunny Days")}
                      </span>
                      <span className="font-medium text-gray-900">
                        {weather.summary.sunny}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {t("Rainy Days")}
                      </span>
                      <span className="font-medium text-gray-900">
                        {weather.summary.rainy}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    {t("Weather Tips")}
                  </h2>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">
                        {t("Irrigation Tip")}
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        {t(
                          "Check the forecast and soil moisture before irrigating.",
                        )}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-sm font-medium text-green-900">
                        {t("Harvest Reminder")}
                      </p>
                      <p className="text-xs text-green-700 mt-1">
                        {t(
                          "Consider the rain forecast before harvesting mature crops.",
                        )}
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <p className="text-sm font-medium text-yellow-900">
                        {t("Pest Control")}
                      </p>
                      <p className="text-xs text-yellow-700 mt-1">
                        {t(
                          "High humidity may increase pest activity. Monitor closely.",
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default Weather;
