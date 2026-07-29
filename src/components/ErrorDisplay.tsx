import React from "react";
import { AlertCircle, Search, RefreshCw, MapPin, Compass } from "lucide-react";
import { CityLocation } from "../types/weather";

interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
  onSelectCity?: (city: CityLocation) => void;
}

const FALLBACK_CITIES: CityLocation[] = [
  { id: "tokyo", name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
  { id: "london", name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278, timezone: "Europe/London" },
  { id: "newyork", name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
];

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, onRetry, onSelectCity }) => {
  return (
    <div className="max-w-xl mx-auto my-12 p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl text-center backdrop-blur-xl">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-8 h-8" />
      </div>

      <h3 className="text-xl font-bold text-white mb-2">City Not Found or Connection Error</h3>
      
      <p className="text-sm text-slate-300 mb-6 leading-relaxed">
        {message || "We couldn't retrieve weather data for the requested city. Please verify spelling or try another search."}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold shadow-lg shadow-sky-500/20 flex items-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
        )}
      </div>

      {/* Suggested Popular Cities */}
      {onSelectCity && (
        <div className="pt-6 border-t border-slate-800/80">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-sky-400" /> Or pick a popular destination:
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {FALLBACK_CITIES.map((city) => (
              <button
                key={city.id}
                onClick={() => onSelectCity(city)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-sky-400" />
                {city.name}, {city.country}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
