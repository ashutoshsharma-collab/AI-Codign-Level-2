import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// AI Weather Recommendations Endpoint
app.post("/api/ai-recommendations", async (req, res) => {
  try {
    const { city, country, tempC, condition, windKph, humidity, uvIndex, isDay, forecastSummary } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key not configured",
        fallbackAvailable: true,
      });
    }

    const prompt = `You are an expert meteorological advisor and lifestyle planner.
Analyze the following weather for ${city}${country ? `, ${country}` : ""}:
- Temperature: ${tempC}°C
- Condition: ${condition}
- Wind Speed: ${windKph} km/h
- Humidity: ${humidity}%
- UV Index: ${uvIndex}
- Day/Night: ${isDay ? "Daytime" : "Nighttime"}
- Upcoming Trend: ${forecastSummary || "N/A"}

Provide practical planning recommendations in valid JSON format with the following structure:
{
  "summary": "Short 2-sentence summary briefing",
  "outfit": ["Item 1", "Item 2", "Item 3", "Item 4"],
  "activities": [
    { "name": "Outdoor Running", "rating": "Ideal" | "Caution" | "Not Recommended", "reason": "Short reason" },
    { "name": "Cycling / Biking", "rating": "Ideal" | "Caution" | "Not Recommended", "reason": "Short reason" },
    { "name": "Patio / Outdoor Dining", "rating": "Ideal" | "Caution" | "Not Recommended", "reason": "Short reason" },
    { "name": "Sightseeing / Walking", "rating": "Ideal" | "Caution" | "Not Recommended", "reason": "Short reason" }
  ],
  "travelTip": "Concise commuting or road tip",
  "healthAdvice": "Hydration, UV or air quality protection tip"
}

Respond ONLY with raw valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini model");
    }

    const parsed = JSON.parse(text);
    return res.json({ success: true, recommendations: parsed });
  } catch (err: any) {
    console.error("Gemini AI API Error:", err?.message || err);
    return res.status(500).json({
      error: "Failed to generate AI recommendations",
      details: err?.message || String(err),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
