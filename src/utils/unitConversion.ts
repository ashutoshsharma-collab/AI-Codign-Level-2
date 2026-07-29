import { TempUnit, WindUnit } from "../types/weather";

export function formatTemp(celsius: number, unit: TempUnit): string {
  if (unit === "F") {
    const fahrenheit = Math.round((celsius * 9) / 5 + 32);
    return `${fahrenheit}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function convertTemp(celsius: number, unit: TempUnit): number {
  if (unit === "F") {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function formatWind(kmh: number, unit: WindUnit): string {
  if (unit === "mph") {
    const mph = Math.round(kmh * 0.621371);
    return `${mph} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function convertWind(kmh: number, unit: WindUnit): number {
  if (unit === "mph") {
    return Math.round(kmh * 0.621371);
  }
  return Math.round(kmh);
}

export function getWindDirection(degrees: number): string {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index] || "N";
}

export function formatPrecipitation(mm: number, isImperial: boolean): string {
  if (isImperial) {
    const inches = (mm * 0.0393701).toFixed(2);
    return `${inches} in`;
  }
  return `${mm.toFixed(1)} mm`;
}

export function formatVisibility(meters: number, isImperial: boolean): string {
  if (isImperial) {
    const miles = (meters / 1609.34).toFixed(1);
    return `${miles} mi`;
  }
  const km = (meters / 1000).toFixed(1);
  return `${km} km`;
}

export function getUVLevel(uv: number): { text: string; color: string; bg: string } {
  if (uv <= 2) return { text: "Low", color: "text-emerald-500", bg: "bg-emerald-500/10" };
  if (uv <= 5) return { text: "Moderate", color: "text-amber-500", bg: "bg-amber-500/10" };
  if (uv <= 7) return { text: "High", color: "text-orange-500", bg: "bg-orange-500/10" };
  if (uv <= 10) return { text: "Very High", color: "text-rose-500", bg: "bg-rose-500/10" };
  return { text: "Extreme", color: "text-purple-500", bg: "bg-purple-500/10" };
}
