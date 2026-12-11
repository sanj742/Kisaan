import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "../i18n";
const icons: Record<string, [LucideIcon, string]> = {
  Sunny: [Sun, "text-yellow-500"],
  "Clear night": [Moon, "text-blue-200"],
  Cloudy: [Cloud, "text-gray-500"],
  "Partly Cloudy": [Cloud, "text-gray-500"],
  Fog: [CloudFog, "text-gray-500"],
  Drizzle: [CloudDrizzle, "text-blue-500"],
  Rain: [CloudRain, "text-blue-500"],
  Snow: [CloudSnow, "text-blue-200"],
  Thunderstorm: [CloudLightning, "text-yellow-500"],
};
export function WeatherIcon({
  condition,
  size = "w-8 h-8",
}: {
  condition: string;
  size?: string;
}) {
  const t = useTranslation();
  const [Icon, color] = icons[condition] ?? icons.Cloudy;
  return (
    <Icon role="img" aria-label={t(condition)} className={size + " " + color} />
  );
}
