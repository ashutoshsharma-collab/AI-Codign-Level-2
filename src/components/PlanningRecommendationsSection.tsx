import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Sparkles,
  Shirt,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Car,
  ShieldCheck,
  RefreshCw,
  Compass,
  Lightbulb,
} from "lucide-react";
import { PlanningRecommendations, WeatherData } from "../types/weather";
import { fetchAiRecommendations } from "../services/weatherApi";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface PlanningRecommendationsSectionProps {
  weather: WeatherData;
  recommendations: PlanningRecommendations;
  onUpdateRecommendations: (newRecs: PlanningRecommendations) => void;
}

export const PlanningRecommendationsSection: React.FC<PlanningRecommendationsSectionProps> = ({
  weather,
  recommendations,
  onUpdateRecommendations,
}) => {
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleGenerateAi = async () => {
    setIsGeneratingAi(true);
    setAiError(null);

    const conditionInfo = getWeatherCodeInfo(weather.current.weather_code, weather.current.is_day === 1);
    const aiResult = await fetchAiRecommendations(weather, conditionInfo.label);

    if (aiResult) {
      onUpdateRecommendations(aiResult);
    } else {
      setAiError("Could not fetch Gemini AI insights. Showing rule-based recommendations.");
    }
    setIsGeneratingAi(false);
  };

  const getRatingBadge = (rating: "Ideal" | "Caution" | "Not Recommended") => {
    switch (rating) {
      case "Ideal":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ideal
          </span>
        );
      case "Caution":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Caution
          </span>
        );
      case "Not Recommended":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Not Recommended
          </span>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 backdrop-blur-xl shadow-xl relative overflow-hidden"
    >
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & AI Gemini Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-tight">Planning Recommendations</h3>
              {recommendations.isAiGenerated && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  AI Gemini Enhanced
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Outfits, outdoor activity suitabilities & safety tips</p>
          </div>
        </div>

        {/* AI Briefing Button */}
        <button
          onClick={handleGenerateAi}
          disabled={isGeneratingAi}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white text-xs font-semibold shadow-lg shadow-purple-500/25 flex items-center gap-2 transition disabled:opacity-60"
        >
          <Sparkles className={`w-4 h-4 ${isGeneratingAi ? "animate-spin" : ""}`} />
          <span>{isGeneratingAi ? "Generating AI Insights..." : "Generate AI Gemini Briefing"}</span>
        </button>
      </div>

      {aiError && (
        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {aiError}
        </div>
      )}

      {/* Summary Banner */}
      <div className="mb-6 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-200 leading-relaxed font-normal">
          {recommendations.summary}
        </p>
      </div>

      {/* Main Grid: Outfit & Activities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        {/* Outfit Recommendations */}
        <div className="bg-slate-800/40 rounded-2xl p-5 border border-slate-700/60">
          <div className="flex items-center gap-2 mb-3">
            <Shirt className="w-4 h-4 text-sky-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">What to Wear / Carry</h4>
          </div>

          <div className="flex flex-wrap gap-2">
            {recommendations.outfit.map((item, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Travel & Health Tips */}
        <div className="space-y-3">
          {/* Commute Tip */}
          <div className="bg-slate-800/40 rounded-2xl p-4 border border-slate-700/60 flex items-start gap-3">
            <Car className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Commute & Road Advice</h5>
              <p className="text-xs text-slate-300 mt-1 leading-normal">{recommendations.travelTip}</p>
            </div>
          </div>

          {/* Health Advice */}
          <div className="bg-slate-800/40 rounded-2xl p-4 border border-slate-700/60 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Health & Protection</h5>
              <p className="text-xs text-slate-300 mt-1 leading-normal">{recommendations.healthAdvice}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Activity Suitability Grid */}
      <div>
        <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-purple-400" />
          Outdoor Activity Suitabilities
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {recommendations.activities.map((act, idx) => (
            <div
              key={idx}
              className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 rounded-2xl p-4 transition"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-white">{act.name}</span>
                {getRatingBadge(act.rating)}
              </div>
              <p className="text-xs text-slate-400 leading-normal">{act.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
