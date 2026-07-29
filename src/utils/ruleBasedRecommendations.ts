import { ActivityRecommendation, CurrentWeather, PlanningRecommendations } from "../types/weather";
import { getWeatherCodeInfo } from "./weatherCodes";

export function generateRuleBasedRecommendations(
  current: CurrentWeather,
  cityName: string
): PlanningRecommendations {
  const info = getWeatherCodeInfo(current.weather_code, current.is_day === 1);
  const temp = current.temperature_2m;
  const wind = current.wind_speed_10m;
  const precip = current.precipitation;
  const humidity = current.relative_humidity_2m;
  const uv = current.uv_index ?? (current.is_day === 1 ? Math.min(10, Math.max(1, Math.round(temp / 3))) : 0);

  // 1. Outfit recommendations
  const outfit: string[] = [];
  if (temp < 0) {
    outfit.push("Heavy winter coat or parka", "Thermal base layers", "Insulated gloves & beanie", "Warm woolen socks & boots");
  } else if (temp < 10) {
    outfit.push("Warm coat or fleece jacket", "Layered sweater", "Scarf & light gloves", "Long trousers");
  } else if (temp < 20) {
    outfit.push("Light jacket or trench coat", "Long-sleeve shirt or hoodie", "Comfortable denim or chinos");
  } else if (temp < 30) {
    outfit.push("Breathable cotton T-shirt", "Light shorts or linen pants", "Sunglasses & cap");
  } else {
    outfit.push("Ultra-light breathable clothing", "Broad-spectrum sunscreen", "UV 400 Sunglasses", "Sun hat & hydration bottle");
  }

  if (precip > 0.2 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(current.weather_code)) {
    outfit.push("Waterproof rain jacket or sturdy umbrella");
  }

  if (wind > 30) {
    outfit.push("Windbreaker or snug-fitting outer jacket");
  }

  // 2. Activity Suitability
  const activities: ActivityRecommendation[] = [];

  // Activity A: Outdoor Running
  if (precip > 1.0 || [95, 96, 99].includes(current.weather_code)) {
    activities.push({
      name: "Outdoor Running & Jogging",
      rating: "Not Recommended",
      reason: "Active precipitation or thunderstorm hazards. Opt for indoor treadmill workouts.",
    });
  } else if (temp > 32 || temp < -2 || wind > 35) {
    activities.push({
      name: "Outdoor Running & Jogging",
      rating: "Caution",
      reason: temp > 32 ? "High temperature heat strain risk; run early morning or late evening." : "Cold temperature or high wind chill.",
    });
  } else {
    activities.push({
      name: "Outdoor Running & Jogging",
      rating: "Ideal",
      reason: `Favorable air temp (${Math.round(temp)}°C) and manageable wind conditions.`,
    });
  }

  // Activity B: Cycling & Biking
  if (wind > 35 || precip > 2.0 || [95, 96, 99, 45, 48].includes(current.weather_code)) {
    activities.push({
      name: "Cycling & Biking",
      rating: "Not Recommended",
      reason: wind > 35 ? "Dangerous crosswind gusts on open roads." : "Slippery wet asphalt and low visibility.",
    });
  } else if (wind > 20 || precip > 0.2) {
    activities.push({
      name: "Cycling & Biking",
      rating: "Caution",
      reason: "Mild headwind or damp road surfaces. Use reflective gear.",
    });
  } else {
    activities.push({
      name: "Cycling & Biking",
      rating: "Ideal",
      reason: "Smooth road conditions with gentle breeze.",
    });
  }

  // Activity C: Patio & Outdoor Dining
  if (precip > 0.1 || temp < 12 || temp > 35 || wind > 28) {
    activities.push({
      name: "Patio & Outdoor Dining",
      rating: precip > 0.1 ? "Not Recommended" : "Caution",
      reason: precip > 0.1 ? "Rain expected. Choose cozy indoor seating." : "Cool breeze or extreme heat.",
    });
  } else {
    activities.push({
      name: "Patio & Outdoor Dining",
      rating: "Ideal",
      reason: "Pleasant ambiance, mild breeze, and enjoyable outdoor temperature.",
    });
  }

  // Activity D: Stargazing / Night Activity OR Sightseeing
  if (current.is_day === 0) {
    if (current.cloud_cover > 60 || precip > 0) {
      activities.push({
        name: "Night Stargazing",
        rating: "Not Recommended",
        reason: "Heavy cloud layer or precipitation blocking clear astronomical views.",
      });
    } else {
      activities.push({
        name: "Night Stargazing",
        rating: "Ideal",
        reason: "Low cloud coverage offering clear night skies.",
      });
    }
  } else {
    if (precip > 1.5 || [95, 96, 99].includes(current.weather_code)) {
      activities.push({
        name: "City Walking & Sightseeing",
        rating: "Caution",
        reason: "Bring rain gear and visit covered museums or indoor landmarks.",
      });
    } else {
      activities.push({
        name: "City Walking & Sightseeing",
        rating: "Ideal",
        reason: "Great day for walking tours, photography, and exploring local spots.",
      });
    }
  }

  // 3. Travel Tip
  let travelTip = "Road conditions are standard. Normal driving precautions apply.";
  if (current.weather_code === 45 || current.weather_code === 48) {
    travelTip = "Thick fog hazard! Use low-beam fog lights, increase following distance, and reduce speed.";
  } else if ([95, 96, 99].includes(current.weather_code)) {
    travelTip = "Severe storm potential. Avoid highway travel if possible during peak lightning and downpours.";
  } else if (precip > 1.0) {
    travelTip = "Wet road surfaces increase braking distance. Watch for hydroplaning in low areas.";
  } else if (wind > 40) {
    travelTip = "Strong crosswinds present on high bridges and open highways. Maintain firm grip on steering wheel.";
  } else if (temp <= 0) {
    travelTip = "Sub-freezing pavement risk! Watch out for black ice on overpasses and shaded turns.";
  }

  // 4. Health Advice
  let healthAdvice = "Comfortable outdoor air quality and thermal index.";
  if (uv >= 6) {
    healthAdvice = `UV Index is high (${uv}). Apply SPF 30+ sunscreen every 2 hours and wear UV-protective sunglasses.`;
  } else if (temp >= 32) {
    healthAdvice = "Heat stress warning! Stay hydrated with electrolyte fluids and take breaks in shaded or air-conditioned areas.";
  } else if (temp <= 2) {
    healthAdvice = "Cold air strain. Cover exposed skin to protect against frostbite and dry skin irritation.";
  } else if (humidity > 85) {
    healthAdvice = "High relative humidity may make temperatures feel warmer or stifling. Drink plenty of water.";
  }

  const summary = `Currently in ${cityName}, conditions are ${info.label.toLowerCase()} with a temperature of ${Math.round(temp)}°C (feels like ${Math.round(current.apparent_temperature)}°C). Wind speed is ${Math.round(wind)} km/h with ${humidity}% humidity.`;

  return {
    summary,
    outfit,
    activities,
    travelTip,
    healthAdvice,
    isAiGenerated: false,
  };
}
