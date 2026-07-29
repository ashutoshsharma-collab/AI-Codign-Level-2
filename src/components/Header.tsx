import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Compass, Sparkles, Heart, Clock, X, ChevronRight, Thermometer, Wind } from "lucide-react";
import { CityLocation, TempUnit, WindUnit } from "../types/weather";
import { searchCities } from "../services/weatherApi";

interface HeaderProps {
  onSelectCity: (location: CityLocation) => void;
  onUseCurrentLocation: () => void;
  tempUnit: TempUnit;
  windUnit: WindUnit;
  onToggleUnits: () => void;
  isLoading: boolean;
  favorites: CityLocation[];
  onToggleFavorite: (city: CityLocation) => void;
  currentCity?: CityLocation;
}

const POPULAR_CITIES: CityLocation[] = [
  { id: "tokyo", name: "Tokyo", country: "Japan", country_code: "JP", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
  { id: "london", name: "London", country: "United Kingdom", country_code: "GB", latitude: 51.5074, longitude: -0.1278, timezone: "Europe/London" },
  { id: "newyork", name: "New York", country: "United States", country_code: "US", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
  { id: "paris", name: "Paris", country: "France", country_code: "FR", latitude: 48.8566, longitude: 2.3522, timezone: "Europe/Paris" },
  { id: "sydney", name: "Sydney", country: "Australia", country_code: "AU", latitude: -33.8688, longitude: 151.2093, timezone: "Australia/Sydney" },
  { id: "cairo", name: "Cairo", country: "Egypt", country_code: "EG", latitude: 30.0444, longitude: 31.2357, timezone: "Africa/Cairo" },
];

export const Header: React.FC<HeaderProps> = ({
  onSelectCity,
  onUseCurrentLocation,
  tempUnit,
  windUnit,
  onToggleUnits,
  isLoading,
  favorites,
  onToggleFavorite,
  currentCity,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<CityLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      setSearchError(null);
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    const timer = setTimeout(async () => {
      try {
        const results = await searchCities(trimmed);
        setSuggestions(results);
        if (results.length === 0) {
          setSearchError(`No cities found matching "${trimmed}"`);
        }
      } catch (err) {
        setSearchError("Failed to fetch city suggestions");
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSelect = (city: CityLocation) => {
    onSelectCity(city);
    setSearchTerm("");
    setShowDropdown(false);
  };

  const isCurrentFavorite = currentCity && favorites.some((f) => f.name === currentCity.name && f.country === currentCity.country);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-sky-400 to-blue-600 p-0.5 shadow-lg shadow-sky-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-sky-400" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  Weather Intelligence
                  <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                    Pro
                  </span>
                </h1>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Live metrics, 7-day forecast & AI planning
                </p>
              </div>
            </div>

            {/* Mobile Controls Right */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={onToggleUnits}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
                title="Toggle temperature unit"
              >
                °{tempUnit}
              </button>
            </div>
          </div>

          {/* Search Bar Container */}
          <div ref={searchRef} className="relative flex-1 max-w-xl">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search city by name (e.g. Tokyo, London, Berlin)..."
                className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition shadow-inner"
              />
              
              {/* Clear / Spinner */}
              <div className="absolute right-3 flex items-center gap-1.5">
                {isSearching ? (
                  <div className="w-4 h-4 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                ) : searchTerm ? (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSuggestions([]);
                    }}
                    className="p-1 hover:text-white text-slate-400 rounded-full"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}

                {/* GPS Location Button */}
                <button
                  onClick={onUseCurrentLocation}
                  disabled={isLoading}
                  title="Use current GPS location"
                  className="p-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 hover:text-sky-300 transition text-xs flex items-center gap-1 font-medium border border-sky-500/30"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">My Location</span>
                </button>
              </div>
            </div>

            {/* Suggestions Dropdown */}
            {showDropdown && (searchTerm.length >= 2 || favorites.length > 0) && (
              <div className="absolute left-0 right-0 top-full mt-2 rounded-xl bg-slate-800/95 border border-slate-700/80 shadow-2xl backdrop-blur-lg overflow-hidden z-50 divide-y divide-slate-700/50 max-h-96 overflow-y-auto">
                {/* Search Results */}
                {suggestions.length > 0 && (
                  <div className="p-2">
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Search Results
                    </div>
                    {suggestions.map((city) => (
                      <button
                        key={city.id}
                        onClick={() => handleSelect(city)}
                        className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-700/70 transition flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3">
                          <MapPin className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                          <div>
                            <div className="text-sm font-medium text-slate-200 group-hover:text-white">
                              {city.name}
                              {city.admin1 && <span className="text-slate-400 text-xs font-normal">, {city.admin1}</span>}
                            </div>
                            <div className="text-xs text-slate-400">
                              {city.country} {city.population ? `• Pop: ${(city.population / 1000).toFixed(0)}k` : ""}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Error message */}
                {searchError && suggestions.length === 0 && (
                  <div className="p-4 text-center text-sm text-rose-400 bg-rose-500/10">
                    {searchError}
                  </div>
                )}

                {/* Saved Favorites */}
                {favorites.length > 0 && (
                  <div className="p-2">
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-3 h-3 fill-amber-400" /> Saved Favorites
                    </div>
                    {favorites.map((fav) => (
                      <button
                        key={fav.id || fav.name}
                        onClick={() => handleSelect(fav)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-700/70 transition flex items-center justify-between"
                      >
                        <span className="text-sm text-slate-200">{fav.name}, {fav.country}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Right Actions: Favorites & Unit Toggles */}
          <div className="hidden md:flex items-center gap-3">
            {/* Favorite current city button */}
            {currentCity && (
              <button
                onClick={() => onToggleFavorite(currentCity)}
                className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border ${
                  isCurrentFavorite
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isCurrentFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
                <span>{isCurrentFavorite ? "Saved" : "Save City"}</span>
              </button>
            )}

            {/* Unit Switcher */}
            <div className="flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700 text-xs font-medium text-slate-300">
              <button
                onClick={onToggleUnits}
                className={`px-2.5 py-1 rounded-lg transition ${
                  tempUnit === "C" ? "bg-sky-500 text-white font-bold shadow" : "hover:text-white"
                }`}
              >
                °C, km/h
              </button>
              <button
                onClick={onToggleUnits}
                className={`px-2.5 py-1 rounded-lg transition ${
                  tempUnit === "F" ? "bg-sky-500 text-white font-bold shadow" : "hover:text-white"
                }`}
              >
                °F, mph
              </button>
            </div>
          </div>

        </div>

        {/* Quick Popular Cities Chips */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-slate-400 font-medium whitespace-nowrap flex items-center gap-1">
            <Compass className="w-3 h-3 text-sky-400" /> Popular:
          </span>
          {POPULAR_CITIES.map((city) => (
            <button
              key={city.id}
              onClick={() => onSelectCity(city)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition border ${
                currentCity?.name === city.name
                  ? "bg-sky-500/20 text-sky-300 border-sky-500/40 font-semibold"
                  : "bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 border-slate-700/60"
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>

      </div>
    </header>
  );
};
