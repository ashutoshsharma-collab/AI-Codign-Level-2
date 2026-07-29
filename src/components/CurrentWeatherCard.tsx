import React from "react";
import { motion } from "motion/react";
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Snowflake,
  Wind,
  Droplets,
  Gauge,
  Eye,
  SunMedium,
  Umbrella,
  ArrowUp,
  ArrowDown,
  Clock,
  Compass,
  Zap,
} from "lucide-react";
import { TempUnit, WeatherData, WindUnit } from "../types/weather";
import { formatTemp, formatWind, getUVLevel, getWindDirection } from "../utils/unitConversion";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface CurrentWeatherCardProps {
  weather: WeatherData;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({ weather, tempUnit, windUnit }) => {
  const { location, current, daily, fetchedAt } = weather;
  const isDay = current.is_day === 1;
  const info = getWeatherCodeInfo(current.weather_code, isDay);

  const maxTemp = daily.temperature_2m_max[0];
  const minTemp = daily.temperature_2m_min[0];
  const windDir = getWindDirection(current.wind_direction_10m);
  const uvInfo = getUVLevel(current.uv_index ?? 0);

  // Render weather icon dynamically based on iconName
  const renderWeatherIcon = (iconName: string, className = "w-16 h-16") => {
    switch (iconName) {
      case "Sun":
        return <Sun className={`${className} text-amber-400 animate-spin-slow`} />;
      case "Moon":
        return <Moon className={`${className} text-indigo-300`} />;
      case "CloudSun":
        return <CloudSun className={`${className} text-amber-300`} />;
      case "CloudMoon":
        return <CloudMoon className={`${className} text-indigo-300`} />;
      case "Cloud":
        return <Cloud className={`${className} text-slate-300`} />;
      case "CloudDrizzle":
        return <CloudDrizzle className={`${className} text-teal-300`} />;
      case "CloudRain":
        return <CloudRain className={`${className} text-blue-400`} />;
      case "CloudSnow":
      case "Snowflake":
        return <CloudSnow className={`${className} text-sky-300`} />;
      case "CloudLightning":
        return <CloudLightning className={`${className} text-purple-400 animate-pulse`} />;
      case "CloudFog":
        return <CloudFog className={`${className} text-zinc-300`} />;
      default:
        return <Cloud className={`${className} text-sky-300`} />;
    }
  };

  const formattedTime = new Date(fetchedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative overflow-hidden rounded-3xl border border-slate-700/60 shadow-2xl bg-gradient-to-br ${info.gradientBg} p-6 sm:p-8 backdrop-blur-xl`}
    >
      {/* Background Decorative Circles */}
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Top Header Row: Location, Country Flag/Name, Updated Time */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-semibold tracking-wider text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-500/20">
                Current Weather
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Updated {formattedTime}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1 tracking-tight">
              {location.name}
              {location.country && (
                <span className="text-lg sm:text-2xl font-medium text-slate-300 ml-2">
                  , {location.country}
                </span>
              )}
            </h2>
            {location.admin1 && (
              <p className="text-xs text-slate-400 mt-0.5">{location.admin1} Region • {weather.timezone}</p>
            )}
          </div>

          {/* Condition Badge */}
          <div className={`px-3.5 py-1.5 rounded-full border ${info.badgeBg} ${info.badgeText} text-xs font-semibold flex items-center gap-2 shadow-sm`}>
            {renderWeatherIcon(info.iconName, "w-4 h-4")}
            <span>{info.label}</span>
          </div>
        </div>

        {/* Main Temperature & Condition Visual Hero */}
        <div className="my-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          {/* Main Big Temp */}
          <div className="flex items-center gap-6">
            <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-700/50 backdrop-blur-md shadow-inner">
              {renderWeatherIcon(info.iconName, "w-20 h-20 sm:w-24 sm:h-24")}
            </div>

            <div>
              <div className="text-6xl sm:text-7xl font-black text-white tracking-tighter flex items-start">
                {formatTemp(current.temperature_2m, tempUnit)}
              </div>
              
              <div className="flex items-center gap-3 text-sm text-slate-300 font-medium mt-1">
                <span>Feels like <strong className="text-white">{formatTemp(current.apparent_temperature, tempUnit)}</strong></span>
                <span className="text-slate-600">•</span>
                <span className="flex items-center text-emerald-400">
                  <ArrowUp className="w-3.5 h-3.5 mr-0.5" />
                  {formatTemp(maxTemp, tempUnit)}
                </span>
                <span className="flex items-center text-sky-400">
                  <ArrowDown className="w-3.5 h-3.5 mr-0.5" />
                  {formatTemp(minTemp, tempUnit)}
                </span>
              </div>
            </div>
          </div>

          {/* Condition Description & Quick Highlights */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 sm:p-5 backdrop-blur-md space-y-3">
            <p className="text-sm text-slate-200 leading-relaxed font-normal">
              {info.description}. Precip chance today is{" "}
              <strong className="text-sky-300">{daily.precipitation_probability_max[0]}%</strong>.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div className="flex items-center gap-2 text-slate-300">
                <Wind className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Wind</span>
                  <span className="font-semibold text-white">{formatWind(current.wind_speed_10m, windUnit)} {windDir}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <Droplets className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Humidity</span>
                  <span className="font-semibold text-white">{current.relative_humidity_2m}%</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <SunMedium className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">UV Index</span>
                  <span className={`font-semibold ${uvInfo.color}`}>{current.uv_index ?? 0} ({uvInfo.text})</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <Gauge className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Pressure</span>
                  <span className="font-semibold text-white">{Math.round(current.surface_pressure)} hPa</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80">
          <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/60 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Precipitation</span>
            <span className="text-sm font-bold text-white mt-0.5 block">{current.precipitation} mm</span>
          </div>

          <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/60 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Cloud Cover</span>
            <span className="text-sm font-bold text-white mt-0.5 block">{current.cloud_cover}%</span>
          </div>

          <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/60 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Wind Gusts</span>
            <span className="text-sm font-bold text-white mt-0.5 block">{formatWind(current.wind_gusts_10m, windUnit)}</span>
          </div>

          <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/60 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Day/Night Phase</span>
            <span className="text-sm font-bold text-amber-300 mt-0.5 block flex items-center justify-center gap-1">
              {isDay ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-300" />}
              {isDay ? "Daytime" : "Nighttime"}
            </span>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
