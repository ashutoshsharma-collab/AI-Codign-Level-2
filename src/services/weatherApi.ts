import { CityLocation, PlanningRecommendations, WeatherData } from "../types/weather";

const GEOCODING_BASE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE_URL = "https://api.open-meteo.com/v1/forecast";

export async function searchCities(query: string): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  try {
    const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=8&language=en&format=json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Geocoding failed with status: ${response.status}`);
    }

    const data = await response.json();
    if (!data.results || !Array.isArray(data.results) || data.results.length === 0) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id || `${item.latitude}-${item.longitude}`,
      name: item.name,
      country: item.country || "",
      admin1: item.admin1 || "",
      country_code: item.country_code || "",
      latitude: item.latitude,
      longitude: item.longitude,
      elevation: item.elevation,
      timezone: item.timezone || "auto",
      population: item.population,
    }));
  } catch (error) {
    console.error("Error searching cities:", error);
    throw error;
  }
}

export async function fetchWeatherForLocation(location: CityLocation): Promise<WeatherData> {
  const { latitude, longitude } = location;

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
    hourly: "temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,surface_pressure,cloud_cover,visibility,wind_speed_10m,uv_index",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant",
    timezone: "auto",
  });

  try {
    const response = await fetch(`${FORECAST_BASE_URL}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Weather Forecast API error (Status ${response.status})`);
    }

    const data = await response.json();

    if (!data.current || !data.hourly || !data.daily) {
      throw new Error("Invalid weather data format received from Open-Meteo");
    }

    // Extract current UV index if present or calculate from current hour
    let currentUv = 0;
    if (data.hourly && data.hourly.uv_index && Array.isArray(data.hourly.uv_index)) {
      const currentHourIndex = new Date().getHours();
      currentUv = data.hourly.uv_index[currentHourIndex] ?? data.hourly.uv_index[0] ?? 0;
    }

    return {
      location: {
        ...location,
        timezone: data.timezone || location.timezone || "UTC",
      },
      current: {
        ...data.current,
        uv_index: currentUv,
      },
      hourly: data.hourly,
      daily: data.daily,
      timezone: data.timezone || "UTC",
      elevation: data.elevation || 0,
      fetchedAt: Date.now(),
    };
  } catch (error) {
    console.error("Error fetching weather data:", error);
    throw error;
  }
}

export async function fetchAiRecommendations(
  weather: WeatherData,
  conditionText: string
): Promise<PlanningRecommendations | null> {
  try {
    const res = await fetch("/api/ai-recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: weather.location.name,
        country: weather.location.country,
        tempC: Math.round(weather.current.temperature_2m),
        condition: conditionText,
        windKph: Math.round(weather.current.wind_speed_10m),
        humidity: weather.current.relative_humidity_2m,
        uvIndex: weather.current.uv_index ?? 0,
        isDay: weather.current.is_day === 1,
        forecastSummary: `High ${Math.round(weather.daily.temperature_2m_max[0])}°C / Low ${Math.round(weather.daily.temperature_2m_min[0])}°C, Precip prob ${weather.daily.precipitation_probability_max[0]}%`,
      }),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    if (data.success && data.recommendations) {
      return {
        ...data.recommendations,
        isAiGenerated: true,
      };
    }
    return null;
  } catch (err) {
    console.warn("Could not fetch AI recommendations from server:", err);
    return null;
  }
}
