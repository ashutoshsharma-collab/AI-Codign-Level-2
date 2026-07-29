import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  Wind,
  Sun,
  Sunrise,
  Sunset,
  CloudRain,
  Snowflake,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { DailyForecast, TempUnit, WindUnit } from "../types/weather";
import { convertTemp, convertWind, formatPrecipitation } from "../utils/unitConversion";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface DailyForecastListProps {
  daily: DailyForecast;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

export const DailyForecastList: React.FC<DailyForecastListProps> = ({ daily, tempUnit, windUnit }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0); // expand today by default

  const daysCount = daily.time.length; // usually 7 days

  // Compute absolute min & max temperatures across the whole week for range bar rendering
  const allMax = daily.temperature_2m_max.map((t) => convertTemp(t, tempUnit));
  const allMin = daily.temperature_2m_min.map((t) => convertTemp(t, tempUnit));
  const minOfWeek = Math.min(...allMin);
  const maxOfWeek = Math.max(...allMax);
  const weekRange = Math.max(1, maxOfWeek - minOfWeek);

  const toggleExpand = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-xl shadow-xl"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">7-Day Weather Forecast</h3>
            <p className="text-xs text-slate-400">Daily high/low, condition & precipitation probability</p>
          </div>
        </div>
      </div>

      {/* Daily Cards List */}
      <div className="space-y-3">
        {daily.time.slice(0, 7).map((timeStr, idx) => {
          const dateObj = new Date(timeStr);
          const isToday = idx === 0;
          const dayName = isToday
            ? "Today"
            : dateObj.toLocaleDateString("en-US", { weekday: "short" });
          const formattedDate = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });

          const code = daily.weather_code[idx] ?? 0;
          const info = getWeatherCodeInfo(code, true);

          const maxT = convertTemp(daily.temperature_2m_max[idx], tempUnit);
          const minT = convertTemp(daily.temperature_2m_min[idx], tempUnit);

          const precipProb = daily.precipitation_probability_max[idx] ?? 0;
          const precipSum = daily.precipitation_sum[idx] ?? 0;

          const sunriseTime = daily.sunrise[idx]
            ? new Date(daily.sunrise[idx]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "N/A";
          const sunsetTime = daily.sunset[idx]
            ? new Date(daily.sunset[idx]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "N/A";

          const windMax = convertWind(daily.wind_speed_10m_max[idx] ?? 0, windUnit);
          const uvMax = daily.uv_index_max[idx] ?? 0;

          // Bar math percentages
          const barLeftPct = Math.max(0, Math.min(100, ((minT - minOfWeek) / weekRange) * 100));
          const barRightPct = Math.max(0, Math.min(100, ((maxT - minOfWeek) / weekRange) * 100));
          const barWidthPct = Math.max(8, barRightPct - barLeftPct);

          const isExpanded = expandedIndex === idx;

          return (
            <div
              key={timeStr}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isExpanded
                  ? "bg-slate-800/90 border-sky-500/40 shadow-lg"
                  : "bg-slate-800/40 hover:bg-slate-800/70 border-slate-700/60"
              }`}
            >
              {/* Summary Bar */}
              <button
                onClick={() => toggleExpand(idx)}
                className="w-full p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left focus:outline-none"
              >
                {/* Left: Day & Date */}
                <div className="flex items-center gap-4 min-w-[140px]">
                  <div>
                    <span className={`text-sm font-bold block ${isToday ? "text-sky-400" : "text-white"}`}>
                      {dayName}
                    </span>
                    <span className="text-xs text-slate-400">{formattedDate}</span>
                  </div>
                </div>

                {/* Center-Left: Weather Condition & Icon */}
                <div className="flex items-center gap-3 min-w-[180px]">
                  <div className={`p-1.5 rounded-xl border ${info.badgeBg}`}>
                    <span className="text-xs">{info.label}</span>
                  </div>
                  {precipProb > 10 && (
                    <span className="text-xs font-semibold text-sky-400 flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-blue-400" /> {precipProb}%
                    </span>
                  )}
                </div>

                {/* Center-Right: Temperature Bar Visual */}
                <div className="flex items-center gap-3 flex-1 max-w-xs px-2">
                  <span className="text-xs font-medium text-slate-400 w-8 text-right">{minT}°</span>
                  <div className="relative flex-1 h-2 rounded-full bg-slate-700/80 overflow-hidden">
                    <div
                      className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                      style={{
                        left: `${barLeftPct}%`,
                        width: `${barWidthPct}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-white w-8">{maxT}°</span>
                </div>

                {/* Right: Expand Chevron */}
                <div className="text-slate-400 hover:text-white transition">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* Collapsible Details */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="border-t border-slate-700/60 bg-slate-900/60 p-4"
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      
                      <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50">
                        <span className="text-slate-400 block mb-1 flex items-center gap-1">
                          <Sunrise className="w-3.5 h-3.5 text-amber-400" /> Sunrise / Sunset
                        </span>
                        <span className="font-semibold text-slate-200">
                          {sunriseTime} • {sunsetTime}
                        </span>
                      </div>

                      <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50">
                        <span className="text-slate-400 block mb-1 flex items-center gap-1">
                          <Wind className="w-3.5 h-3.5 text-teal-400" /> Max Wind Speed
                        </span>
                        <span className="font-semibold text-slate-200">
                          {windMax} {windUnit}
                        </span>
                      </div>

                      <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50">
                        <span className="text-slate-400 block mb-1 flex items-center gap-1">
                          <Sun className="w-3.5 h-3.5 text-amber-400" /> Max UV Index
                        </span>
                        <span className="font-semibold text-slate-200">
                          {uvMax} / 12
                        </span>
                      </div>

                      <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50">
                        <span className="text-slate-400 block mb-1 flex items-center gap-1">
                          <CloudRain className="w-3.5 h-3.5 text-blue-400" /> Precip Total
                        </span>
                        <span className="font-semibold text-slate-200">
                          {precipSum} mm ({precipProb}% max chance)
                        </span>
                      </div>

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
