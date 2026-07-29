import React from "react";
import { motion } from "motion/react";
import {
  Sun,
  Wind,
  Droplets,
  Gauge,
  Eye,
  Sunrise,
  Sunset,
  Cloud,
  Compass,
} from "lucide-react";
import { TempUnit, WeatherData, WindUnit } from "../types/weather";
import {
  formatTemp,
  formatVisibility,
  formatWind,
  getUVLevel,
  getWindDirection,
} from "../utils/unitConversion";

interface AtmosphericGaugesProps {
  weather: WeatherData;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

export const AtmosphericGauges: React.FC<AtmosphericGaugesProps> = ({
  weather,
  tempUnit,
  windUnit,
}) => {
  const { current, daily, hourly } = weather;

  const uv = current.uv_index ?? 0;
  const uvLevel = getUVLevel(uv);
  const uvPct = Math.min(100, (uv / 12) * 100);

  const windDirName = getWindDirection(current.wind_direction_10m);
  const visMeters = hourly.visibility && hourly.visibility[0] ? hourly.visibility[0] : 10000;

  const sunriseStr = daily.sunrise[0]
    ? new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "6:00 AM";
  const sunsetStr = daily.sunset[0]
    ? new Date(daily.sunset[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "7:00 PM";

  // Calculate approximate solar arc position
  const now = new Date();
  const sunriseDate = daily.sunrise[0] ? new Date(daily.sunrise[0]) : null;
  const sunsetDate = daily.sunset[0] ? new Date(daily.sunset[0]) : null;

  let solarPct = 50;
  if (sunriseDate && sunsetDate) {
    const totalDaylightMs = sunsetDate.getTime() - sunriseDate.getTime();
    const elapsedMs = now.getTime() - sunriseDate.getTime();
    if (elapsedMs < 0) solarPct = 0;
    else if (elapsedMs > totalDaylightMs) solarPct = 100;
    else solarPct = Math.round((elapsedMs / totalDaylightMs) * 100);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {/* 1. UV Index Gauge */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">UV Index</span>
          </div>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${uvLevel.bg} ${uvLevel.color}`}>
            {uvLevel.text}
          </span>
        </div>

        <div className="my-3">
          <div className="text-3xl font-extrabold text-white">{uv} <span className="text-sm font-normal text-slate-400">/ 12</span></div>
          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 rounded-full transition-all duration-500"
              style={{ width: `${uvPct}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {uv <= 2 ? "No protection required." : uv <= 7 ? "Wear sunglasses and sunscreen." : "Avoid midday sun; wear hat and SPF 50."}
        </p>
      </div>

      {/* 2. Wind Compass & Speed */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Wind Status</span>
          </div>
          <span className="text-xs font-semibold text-slate-400">{windDirName} ({current.wind_direction_10m}°)</span>
        </div>

        <div className="my-3 flex items-center justify-between">
          <div>
            <div className="text-3xl font-extrabold text-white">{formatWind(current.wind_speed_10m, windUnit)}</div>
            <div className="text-xs text-slate-400 mt-0.5">Gusts up to {formatWind(current.wind_gusts_10m, windUnit)}</div>
          </div>

          {/* Compass Icon */}
          <div className="relative w-12 h-12 rounded-full border border-slate-700 bg-slate-800 flex items-center justify-center">
            <Compass
              className="w-8 h-8 text-sky-400 transition-transform duration-500"
              style={{ transform: `rotate(${current.wind_direction_10m}deg)` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {current.wind_speed_10m < 15 ? "Gentle breeze." : current.wind_speed_10m < 35 ? "Moderate wind speeds." : "Strong gale gusts!"}
        </p>
      </div>

      {/* 3. Humidity & Dew Point */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Humidity & Dew</span>
          </div>
        </div>

        <div className="my-3">
          <div className="text-3xl font-extrabold text-white">{current.relative_humidity_2m}%</div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${current.relative_humidity_2m}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400">
          The dew point is {formatTemp(hourly.dew_point_2m && hourly.dew_point_2m[0] ? hourly.dew_point_2m[0] : current.temperature_2m - 4, tempUnit)} right now.
        </p>
      </div>

      {/* 4. Pressure & Cloud Cover */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Pressure & Cloud</span>
          </div>
        </div>

        <div className="my-2 grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Surface Pressure</span>
            <span className="text-xl font-bold text-white">{Math.round(current.surface_pressure)} hPa</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Cloud Coverage</span>
            <span className="text-xl font-bold text-white">{current.cloud_cover}%</span>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {current.surface_pressure > 1013 ? "High barometric pressure (stable weather)." : "Lower barometric pressure."}
        </p>
      </div>

      {/* 5. Visibility */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-teal-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Visibility</span>
          </div>
        </div>

        <div className="my-3">
          <div className="text-3xl font-extrabold text-white">
            {formatVisibility(visMeters, windUnit === "mph")}
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {visMeters >= 10000 ? "Clear sight lines and long visibility." : visMeters >= 4000 ? "Moderate atmospheric haze." : "Poor foggy visibility."}
        </p>
      </div>

      {/* 6. Sunrise & Sunset Cycle Arc */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sunrise className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Sunrise & Sunset</span>
          </div>
        </div>

        <div className="my-2">
          <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
            <span className="flex items-center gap-1"><Sunrise className="w-3.5 h-3.5 text-amber-400" /> {sunriseStr}</span>
            <span className="flex items-center gap-1"><Sunset className="w-3.5 h-3.5 text-orange-400" /> {sunsetStr}</span>
          </div>

          <div className="relative w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-sky-400 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${solarPct}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400 text-center">
          {solarPct <= 0 ? "Before sunrise" : solarPct >= 100 ? "After sunset" : `${solarPct}% of daylight elapsed`}
        </p>
      </div>
    </motion.div>
  );
};
