import React, { useState } from "react";
import { motion } from "motion/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Clock, Thermometer, Droplets, Wind, Sun, CloudRain } from "lucide-react";
import { HourlyForecast, TempUnit, WindUnit } from "../types/weather";
import { convertTemp, convertWind } from "../utils/unitConversion";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface HourlyForecastSectionProps {
  hourly: HourlyForecast;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

type MetricTab = "temp" | "rain" | "wind" | "uv";

export const HourlyForecastSection: React.FC<HourlyForecastSectionProps> = ({
  hourly,
  tempUnit,
  windUnit,
}) => {
  const [activeTab, setActiveTab] = useState<MetricTab>("temp");

  // Format first 24 hours starting from current time or first index
  const nowHour = new Date().getHours();
  // Find current hour index in hourly.time
  let startIndex = 0;
  if (hourly.time && hourly.time.length > 0) {
    const idx = hourly.time.findIndex((t) => new Date(t).getHours() === nowHour);
    if (idx !== -1) startIndex = idx;
  }

  const hoursToDisplay = 24;
  const slicedIndices = Array.from({ length: hoursToDisplay }, (_, i) => (startIndex + i) % hourly.time.length);

  const chartData = slicedIndices.map((idx) => {
    const timeStr = hourly.time[idx];
    const dateObj = new Date(timeStr);
    const hourLabel = dateObj.toLocaleTimeString([], { hour: "numeric", hour12: true });

    const rawTemp = hourly.temperature_2m[idx] ?? 0;
    const tempVal = convertTemp(rawTemp, tempUnit);

    const rawWind = hourly.wind_speed_10m[idx] ?? 0;
    const windVal = convertWind(rawWind, windUnit);

    const rainProb = hourly.precipitation_probability[idx] ?? 0;
    const uvVal = hourly.uv_index[idx] ?? 0;
    const code = hourly.weather_code[idx] ?? 0;

    return {
      time: hourLabel,
      temp: tempVal,
      rain: rainProb,
      wind: windVal,
      uv: uvVal,
      code,
      isoTime: timeStr,
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-xl shadow-xl"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Hourly Forecast</h3>
            <p className="text-xs text-slate-400">Next 24 hours weather trend</p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 text-xs font-medium">
          <button
            onClick={() => setActiveTab("temp")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === "temp" ? "bg-sky-500 text-white font-semibold shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temp (°{tempUnit})</span>
          </button>

          <button
            onClick={() => setActiveTab("rain")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === "rain" ? "bg-blue-500 text-white font-semibold shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Precip (%)</span>
          </button>

          <button
            onClick={() => setActiveTab("wind")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === "wind" ? "bg-teal-500 text-white font-semibold shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind ({windUnit})</span>
          </button>

          <button
            onClick={() => setActiveTab("uv")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === "uv" ? "bg-amber-500 text-white font-semibold shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>UV Index</span>
          </button>
        </div>
      </div>

      {/* Recharts Area / Bar Visualization */}
      <div className="h-48 w-full my-4">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === "rain" ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} tickLine={false} unit="%" />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-800/95 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs text-slate-100">
                        <div className="font-bold text-sky-300">{d.time}</div>
                        <div className="text-blue-400 font-medium">Precipitation: {d.rain}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="rain" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="uvGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-800/95 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs text-slate-100 space-y-1">
                        <div className="font-bold text-sky-300">{d.time}</div>
                        {activeTab === "temp" && <div className="text-amber-400 font-semibold">Temp: {d.temp}°{tempUnit}</div>}
                        {activeTab === "wind" && <div className="text-teal-400 font-semibold">Wind: {d.wind} {windUnit}</div>}
                        {activeTab === "uv" && <div className="text-amber-500 font-semibold">UV Index: {d.uv}</div>}
                        <div className="text-slate-400 text-[10px]">Precip Prob: {d.rain}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              {activeTab === "temp" && (
                <Area type="monotone" dataKey="temp" stroke="#38bdf8" strokeWidth={2.5} fillOpacity={1} fill="url(#tempGradient)" />
              )}
              {activeTab === "wind" && (
                <Area type="monotone" dataKey="wind" stroke="#14b8a6" strokeWidth={2.5} fillOpacity={1} fill="url(#windGradient)" />
              )}
              {activeTab === "uv" && (
                <Area type="monotone" dataKey="uv" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#uvGradient)" />
              )}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Horizontal Hourly Cards Scroll */}
      <div className="flex gap-3 overflow-x-auto pb-2 pt-2 scrollbar-thin scrollbar-thumb-slate-700">
        {chartData.map((item, idx) => {
          const info = getWeatherCodeInfo(item.code, true);
          return (
            <div
              key={idx}
              className="flex-shrink-0 w-20 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-2xl p-3 text-center transition flex flex-col items-center justify-between"
            >
              <span className="text-[11px] font-medium text-slate-400">{item.time}</span>

              <div className="my-2">
                <span className="text-sm font-extrabold text-white block">{item.temp}°</span>
              </div>

              <div className="flex items-center gap-1 text-[10px] text-sky-400 font-medium">
                <CloudRain className="w-3 h-3 text-blue-400" />
                <span>{item.rain}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
