import React, { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { CurrentWeatherCard } from "./components/CurrentWeatherCard";
import { HourlyForecastSection } from "./components/HourlyForecastSection";
import { DailyForecastList } from "./components/DailyForecastList";
import { PlanningRecommendationsSection } from "./components/PlanningRecommendationsSection";
import { AtmosphericGauges } from "./components/AtmosphericGauges";
import { ErrorDisplay } from "./components/ErrorDisplay";
import { CityLocation, PlanningRecommendations, TempUnit, WeatherData, WindUnit } from "./types/weather";
import { fetchWeatherForLocation, fetchAiRecommendations } from "./services/weatherApi";
import { generateRuleBasedRecommendations } from "./utils/ruleBasedRecommendations";
import { getWeatherCodeInfo } from "./utils/weatherCodes";
import { Sparkles, Heart, Compass, MapPin, RefreshCw, CloudSun } from "lucide-react";

const DEFAULT_CITY: CityLocation = {
  id: "tokyo",
  name: "Tokyo",
  country: "Japan",
  country_code: "JP",
  latitude: 35.6762,
  longitude: 139.6503,
  timezone: "Asia/Tokyo",
};

const FAVORITES_STORAGE_KEY = "weather_intelligence_favorites";
const LAST_CITY_STORAGE_KEY = "weather_intelligence_last_city";

export default function App() {
  const [currentCity, setCurrentCity] = useState<CityLocation>(() => {
    try {
      const saved = localStorage.getItem(LAST_CITY_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return DEFAULT_CITY;
  });

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [tempUnit, setTempUnit] = useState<TempUnit>("C");
  const [windUnit, setWindUnit] = useState<WindUnit>("kmh");

  const [recommendations, setRecommendations] = useState<PlanningRecommendations | null>(null);

  const [favorites, setFavorites] = useState<CityLocation[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return [];
  });

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (e) {
      // ignore
    }
  }, [favorites]);

  const loadWeather = useCallback(async (location: CityLocation) => {
    setIsLoading(true);
    setError(null);
    setCurrentCity(location);

    try {
      // Save last city
      localStorage.setItem(LAST_CITY_STORAGE_KEY, JSON.stringify(location));

      const data = await fetchWeatherForLocation(location);
      setWeather(data);

      // Instant Rule-Based Recommendations
      const instantRecs = generateRuleBasedRecommendations(data.current, location.name);
      setRecommendations(instantRecs);

      setIsLoading(false);

      // Background AI Recommendation Enhancement
      const conditionInfo = getWeatherCodeInfo(data.current.weather_code, data.current.is_day === 1);
      fetchAiRecommendations(data, conditionInfo.label).then((aiRecs) => {
        if (aiRecs) {
          setRecommendations(aiRecs);
        }
      });

    } catch (err: any) {
      console.error("Failed to load weather:", err);
      setError(err?.message || `Failed to fetch weather for "${location.name}". Please try another city.`);
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadWeather(currentCity);
  }, []);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gpsLocation: CityLocation = {
          id: `gps-${pos.coords.latitude.toFixed(2)}-${pos.coords.longitude.toFixed(2)}`,
          name: "My Location",
          country: "GPS Coordinates",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timezone: "auto",
        };
        loadWeather(gpsLocation);
      },
      (err) => {
        console.warn("Geolocation denied/failed:", err);
        setError("Unable to retrieve your current location. Please check browser permissions or search by city name.");
        setIsLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const toggleUnits = () => {
    if (tempUnit === "C") {
      setTempUnit("F");
      setWindUnit("mph");
    } else {
      setTempUnit("C");
      setWindUnit("kmh");
    }
  };

  const toggleFavorite = (city: CityLocation) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.name === city.name && f.country === city.country);
      if (exists) {
        return prev.filter((f) => !(f.name === city.name && f.country === city.country));
      } else {
        return [...prev, city];
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-sky-500 selection:text-white">
      {/* Header */}
      <Header
        onSelectCity={loadWeather}
        onUseCurrentLocation={handleUseCurrentLocation}
        tempUnit={tempUnit}
        windUnit={windUnit}
        onToggleUnits={toggleUnits}
        isLoading={isLoading}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        currentCity={currentCity}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Loading Spinner Skeleton */}
        {isLoading && (
          <div className="py-20 text-center space-y-4">
            <div className="w-12 h-12 border-3 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-300 animate-pulse">
              Fetching real-time weather metrics & atmospheric forecast for {currentCity.name}...
            </p>
          </div>
        )}

        {/* Error Screen */}
        {!isLoading && error && (
          <ErrorDisplay
            message={error}
            onRetry={() => loadWeather(currentCity)}
            onSelectCity={loadWeather}
          />
        )}

        {/* Main Weather Intelligence View */}
        {!isLoading && !error && weather && (
          <>
            {/* 1. Hero Current Weather Card */}
            <CurrentWeatherCard
              weather={weather}
              tempUnit={tempUnit}
              windUnit={windUnit}
            />

            {/* 2. Planning Recommendations Section */}
            {recommendations && (
              <PlanningRecommendationsSection
                weather={weather}
                recommendations={recommendations}
                onUpdateRecommendations={(newRecs) => setRecommendations(newRecs)}
              />
            )}

            {/* 3. Hourly Forecast Chart & Interactive Slider */}
            <HourlyForecastSection
              hourly={weather.hourly}
              tempUnit={tempUnit}
              windUnit={windUnit}
            />

            {/* 4. 7-Day Forecast Cards */}
            <DailyForecastList
              daily={weather.daily}
              tempUnit={tempUnit}
              windUnit={windUnit}
            />

            {/* 5. Detailed Atmospheric Gauges */}
            <AtmosphericGauges
              weather={weather}
              tempUnit={tempUnit}
              windUnit={windUnit}
            />
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-sky-400" />
            <span>Weather Intelligence • Powered by Open-Meteo & Gemini AI</span>
          </div>
          <p>© {new Date().getFullYear()} All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
