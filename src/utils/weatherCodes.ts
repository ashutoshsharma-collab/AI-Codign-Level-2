export interface WeatherCodeInfo {
  code: number;
  label: string;
  description: string;
  iconName: string; // key corresponding to Lucide icons
  badgeBg: string;
  badgeText: string;
  gradientBg: string; // Card or theme subtle gradient background
  themeAccent: string; // Accent color hex or tailwind class
  severity: "clear" | "mild" | "rainy" | "snowy" | "stormy" | "foggy";
}

export function getWeatherCodeInfo(code: number, isDay: boolean = true): WeatherCodeInfo {
  switch (code) {
    case 0:
      return {
        code,
        label: isDay ? "Clear Sky" : "Clear Night",
        description: isDay ? "Sunny and bright conditions" : "Clear starlit night",
        iconName: isDay ? "Sun" : "Moon",
        badgeBg: isDay ? "bg-amber-500/10 border-amber-500/20" : "bg-indigo-500/10 border-indigo-500/20",
        badgeText: isDay ? "text-amber-600 dark:text-amber-400" : "text-indigo-400",
        gradientBg: isDay
          ? "from-amber-500/15 via-sky-500/10 to-transparent"
          : "from-slate-900 via-indigo-950/40 to-slate-900",
        themeAccent: "amber-500",
        severity: "clear",
      };
    case 1:
      return {
        code,
        label: isDay ? "Mainly Clear" : "Mostly Clear",
        description: "Mostly sunny with a few wispy clouds",
        iconName: isDay ? "CloudSun" : "CloudMoon",
        badgeBg: "bg-sky-500/10 border-sky-500/20",
        badgeText: "text-sky-600 dark:text-sky-400",
        gradientBg: "from-sky-500/15 via-blue-500/10 to-transparent",
        themeAccent: "sky-500",
        severity: "clear",
      };
    case 2:
      return {
        code,
        label: "Partly Cloudy",
        description: "Scattered cloud cover with sunny intervals",
        iconName: isDay ? "CloudSun" : "CloudMoon",
        badgeBg: "bg-sky-500/10 border-sky-500/20",
        badgeText: "text-sky-600 dark:text-sky-400",
        gradientBg: "from-sky-500/15 via-slate-500/10 to-transparent",
        themeAccent: "sky-500",
        severity: "mild",
      };
    case 3:
      return {
        code,
        label: "Overcast",
        description: "Full cloud cover overhead",
        iconName: "Cloud",
        badgeBg: "bg-slate-500/10 border-slate-500/20",
        badgeText: "text-slate-600 dark:text-slate-300",
        gradientBg: "from-slate-600/15 via-slate-700/10 to-transparent",
        themeAccent: "slate-500",
        severity: "mild",
      };
    case 45:
    case 48:
      return {
        code,
        label: code === 45 ? "Foggy" : "Depositing Rime Fog",
        description: "Reduced visibility due to thick ground fog",
        iconName: "CloudFog",
        badgeBg: "bg-zinc-500/10 border-zinc-500/20",
        badgeText: "text-zinc-600 dark:text-zinc-300",
        gradientBg: "from-zinc-500/15 via-slate-500/10 to-transparent",
        themeAccent: "zinc-500",
        severity: "foggy",
      };
    case 51:
    case 53:
    case 55:
      return {
        code,
        label: code === 51 ? "Light Drizzle" : code === 53 ? "Moderate Drizzle" : "Dense Drizzle",
        description: "Fine, continuous light misty precipitation",
        iconName: "CloudDrizzle",
        badgeBg: "bg-teal-500/10 border-teal-500/20",
        badgeText: "text-teal-600 dark:text-teal-400",
        gradientBg: "from-teal-500/15 via-sky-500/10 to-transparent",
        themeAccent: "teal-500",
        severity: "rainy",
      };
    case 56:
    case 57:
      return {
        code,
        label: "Freezing Drizzle",
        description: "Ice hazard drizzle freezing on contact",
        iconName: "CloudSnow",
        badgeBg: "bg-cyan-500/10 border-cyan-500/20",
        badgeText: "text-cyan-600 dark:text-cyan-400",
        gradientBg: "from-cyan-500/15 via-blue-500/10 to-transparent",
        themeAccent: "cyan-500",
        severity: "snowy",
      };
    case 61:
      return {
        code,
        label: "Slight Rain",
        description: "Light steady rainfall",
        iconName: "CloudRain",
        badgeBg: "bg-blue-500/10 border-blue-500/20",
        badgeText: "text-blue-600 dark:text-blue-400",
        gradientBg: "from-blue-500/15 via-sky-500/10 to-transparent",
        themeAccent: "blue-500",
        severity: "rainy",
      };
    case 63:
      return {
        code,
        label: "Moderate Rain",
        description: "Steady rain showers",
        iconName: "CloudRain",
        badgeBg: "bg-blue-600/10 border-blue-600/20",
        badgeText: "text-blue-600 dark:text-blue-400",
        gradientBg: "from-blue-600/20 via-sky-600/10 to-transparent",
        themeAccent: "blue-600",
        severity: "rainy",
      };
    case 65:
      return {
        code,
        label: "Heavy Rain",
        description: "Intense torrential rainfall",
        iconName: "CloudRain",
        badgeBg: "bg-indigo-600/15 border-indigo-600/30",
        badgeText: "text-indigo-600 dark:text-indigo-400",
        gradientBg: "from-indigo-600/25 via-blue-600/15 to-transparent",
        themeAccent: "indigo-600",
        severity: "rainy",
      };
    case 66:
    case 67:
      return {
        code,
        label: "Freezing Rain",
        description: "Rain freezing into icy coating on contact",
        iconName: "CloudSnow",
        badgeBg: "bg-cyan-600/10 border-cyan-600/20",
        badgeText: "text-cyan-600 dark:text-cyan-400",
        gradientBg: "from-cyan-600/20 via-indigo-600/10 to-transparent",
        themeAccent: "cyan-600",
        severity: "snowy",
      };
    case 71:
      return {
        code,
        label: "Slight Snowfall",
        description: "Light snow flakes drifting",
        iconName: "CloudSnow",
        badgeBg: "bg-sky-400/10 border-sky-400/20",
        badgeText: "text-sky-500 dark:text-sky-300",
        gradientBg: "from-sky-300/15 via-blue-400/10 to-transparent",
        themeAccent: "sky-400",
        severity: "snowy",
      };
    case 73:
    case 75:
      return {
        code,
        label: code === 73 ? "Moderate Snow" : "Heavy Snowfall",
        description: "Substantial snow accumulation and cold gusts",
        iconName: "Snowflake",
        badgeBg: "bg-blue-400/15 border-blue-400/30",
        badgeText: "text-blue-500 dark:text-blue-300",
        gradientBg: "from-sky-200/20 via-indigo-300/15 to-transparent",
        themeAccent: "blue-400",
        severity: "snowy",
      };
    case 77:
      return {
        code,
        label: "Snow Grains",
        description: "Tiny icy snow particles",
        iconName: "Snowflake",
        badgeBg: "bg-sky-400/10 border-sky-400/20",
        badgeText: "text-sky-500 dark:text-sky-300",
        gradientBg: "from-sky-300/15 via-blue-400/10 to-transparent",
        themeAccent: "sky-400",
        severity: "snowy",
      };
    case 80:
    case 81:
    case 82:
      return {
        code,
        label: code === 80 ? "Light Showers" : code === 81 ? "Moderate Showers" : "Violent Rain Showers",
        description: "Passing rain showers with intermittent breaks",
        iconName: "CloudRain",
        badgeBg: "bg-blue-500/10 border-blue-500/20",
        badgeText: "text-blue-600 dark:text-blue-400",
        gradientBg: "from-blue-500/15 via-sky-500/10 to-transparent",
        themeAccent: "blue-500",
        severity: "rainy",
      };
    case 85:
    case 86:
      return {
        code,
        label: "Snow Showers",
        description: "Intermittent snow flurries",
        iconName: "CloudSnow",
        badgeBg: "bg-sky-400/15 border-sky-400/20",
        badgeText: "text-sky-500 dark:text-sky-300",
        gradientBg: "from-sky-400/15 via-indigo-400/10 to-transparent",
        themeAccent: "sky-400",
        severity: "snowy",
      };
    case 95:
      return {
        code,
        label: "Thunderstorm",
        description: "Lightning strikes and heavy rain bursts",
        iconName: "CloudLightning",
        badgeBg: "bg-purple-500/15 border-purple-500/30",
        badgeText: "text-purple-600 dark:text-purple-400",
        gradientBg: "from-purple-900/20 via-indigo-900/15 to-transparent",
        themeAccent: "purple-500",
        severity: "stormy",
      };
    case 96:
    case 99:
      return {
        code,
        label: "Thunderstorm & Hail",
        description: "Severe thunderstorm with ice hail particles",
        iconName: "CloudHail",
        badgeBg: "bg-rose-500/15 border-rose-500/30",
        badgeText: "text-rose-600 dark:text-rose-400",
        gradientBg: "from-rose-950/25 via-purple-900/20 to-transparent",
        themeAccent: "rose-500",
        severity: "stormy",
      };
    default:
      return {
        code,
        label: "Unknown Conditions",
        description: "Weather data available",
        iconName: "Cloud",
        badgeBg: "bg-slate-500/10 border-slate-500/20",
        badgeText: "text-slate-600 dark:text-slate-400",
        gradientBg: "from-slate-500/10 to-transparent",
        themeAccent: "slate-500",
        severity: "mild",
      };
  }
}
