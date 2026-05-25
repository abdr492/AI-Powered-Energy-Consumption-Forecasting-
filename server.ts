import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client with a telemetry user-agent header
let aiClient: GoogleGenAI | null = null;
let isKeyInvalidated = false;

function getAiClient(): GoogleGenAI | null {
  if (isKeyInvalidated) {
    return null;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Return null to fall back to smart simulated responses if the user hasn't provided a real key
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST Endpoint: Analyze Smart Grid and Sensor data for actionable recommendations
app.post("/api/forecast/analyze", async (req, res) => {
  const { mode, sensors, history, weather, targetBudget } = req.body;
  const ai = getAiClient();

  if (!ai) {
    // Return high-quality, smart mock analytics if Gemini API Key is not set or placeholder
    const generatedRecommendations = getSimulatedAnalysis(mode, sensors, weather, targetBudget);
    return res.json({
      success: true,
      simulated: true,
      ...generatedRecommendations,
    });
  }

  try {
    const prompt = `
      You are an expert energy systems AI algorithm analyzing live telemetry for a ${mode === "commercial" ? "multi-story commercial smart office building" : "smart residential home grid"}.
      
      CURRENT TELEMETRY STATS:
      - Sensors: ${JSON.stringify(sensors)}
      - Projected Weather Patterns: ${JSON.stringify(weather)}
      - User's Target Budget: $${targetBudget}

      Analyze the current status and forecast, and return a structured JSON response predicting future demand trends, highlighting anomalies, and identifying actionable suggestions for cost reduction. Focus on shifting loads to off-peak slots, thermal optimizations, and renewable resources (solar/battery storage if available).

      Format your response strictly adhering to this JSON structure:
      {
        "forecastSummary": "Short high-level executive summary of energy demand forecasting.",
        "anomalies": [
          { "roomOrDevice": "Lobby / HVAC", "issue": "Spike in lighting power under bright daylight", "severity": "Medium", "remedy": "Enable daylight harvesting dimmer locks." }
        ],
        "suggestions": [
          { "title": "Shift Peak Server Activity", "description": "Reschedule database backup/CI builds to off-peak slots (3pm to utilization of local active solar).", "costSaving": 45.5, "impact": "High" }
        ],
        "projectedSavings": 125.40,
        "efficiencyRating": 82
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["forecastSummary", "anomalies", "suggestions", "projectedSavings", "efficiencyRating"],
          properties: {
            forecastSummary: { type: Type.STRING },
            anomalies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["roomOrDevice", "issue", "severity", "remedy"],
                properties: {
                  roomOrDevice: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  remedy: { type: Type.STRING }
                }
              }
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["title", "description", "costSaving", "impact"],
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  costSaving: { type: Type.NUMBER },
                  impact: { type: Type.STRING }
                }
              }
            },
            projectedSavings: { type: Type.NUMBER },
            efficiencyRating: { type: Type.NUMBER }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({
      success: true,
      simulated: false,
      ...parsedData,
    });
  } catch (error: any) {
    const errorMsg = error?.message || "";
    const isLeakedOrAuthError = errorMsg.includes("leaked") || errorMsg.includes("403") || errorMsg.includes("PERMISSION_DENIED");
    
    if (isLeakedOrAuthError) {
      isKeyInvalidated = true;
      console.warn("Detected invalid/leaked or permission denied API Key. Auto-switching server to smart sandbox simulation.");
    } else {
      console.error("Gemini Analyze Error:", error);
    }
    
    // Fallback gracefully instead of crashing
    res.json({
      success: true,
      simulated: true,
      keyError: isLeakedOrAuthError ? "leaked_or_invalid" : undefined,
      error: error.message,
      ...getSimulatedAnalysis(mode, sensors, weather, targetBudget),
    });
  }
});

// REST Endpoint: Energy Copilot Chat
app.post("/api/forecast/chat", async (req, res) => {
  const { messages, stateContext } = req.body;
  const ai = getAiClient();

  // Create a proper system instruction describing the building or home state context
  const systemInstruction = `
    You are an AI-powered smart building thermal advisor and home energy copilot. 
    You help residential owners and commercial facility managers minimize utility bills, adjust demand forecasts, address anomalies, and understand peak grid alerts.
    The user can switch between:
    - Smart Commercial Building Mode (a futuristic multi-story office building with digital twin thermal heat map, server room, and HVAC forecasts)
    - Smart Residential Home Mode (with smart meter graphs, smart kitchen, thermostat, EV charger, budget constraints)
    
    The current active state context is:
    ${JSON.stringify(stateContext, null, 2)}
    
    Answer clearly, professionally, and always offer actionable tips in markdown format. Keep answers concise, direct, and centered on saving power/curtailing utility bills.
  `;

  if (!ai) {
    // If API key is not present, we can respond with simulated smart replies that reference actual telemetry
    const lastMessage = messages[messages.length - 1]?.content || "";
    const simulatedText = getSimulatedCopilotReply(lastMessage, stateContext);
    return res.json({
      success: true,
      simulated: true,
      reply: simulatedText,
    });
  }

  try {
    // Format messages for @google/genai SDK
    // The chats API is convenient, or we can use regular generateContent with conversational history
    const contents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    res.json({
      success: true,
      simulated: false,
      reply: response.text || "I was unable to analyze that. Let's look at the current power curves.",
    });
  } catch (error: any) {
    const errorMsg = error?.message || "";
    const isLeakedOrAuthError = errorMsg.includes("leaked") || errorMsg.includes("403") || errorMsg.includes("PERMISSION_DENIED");
    
    if (isLeakedOrAuthError) {
      isKeyInvalidated = true;
      console.warn("Chat endpoint encountered leaked or permission-denied API Key. Auto-switching server to smart sandbox simulation.");
    } else {
      console.error("Gemini Chat Error:", error);
    }

    res.json({
      success: true,
      simulated: true,
      keyError: isLeakedOrAuthError ? "leaked_or_invalid" : undefined,
      reply: `[Simulated Copilot Mode - Connection Error: Key restricted]\n\nBased on your active telemetry: ${getSimulatedCopilotReply(messages[messages.length - 1]?.content || "", stateContext)}`,
    });
  }
});

// Smart simulation heuristics for offline fallback or placeholder developers keys
function getSimulatedAnalysis(mode: string, sensors: any[], weather: string, targetBudget: number) {
  if (mode === "commercial") {
    return {
      forecastSummary: "HVAC cooling is projected to surge by 23% in the next 3 hours due to outside warm drafts (temp peaking at 31°C). High solar irradiance yields full battery backup.",
      anomalies: [
        {
          roomOrDevice: "Level 2: Server Room",
          issue: "Air inlet thermistor reading 24.5°C (target is max 22°C) under peaking active load.",
          severity: "High",
          remedy: "Initialize auxiliary ventilation baffles and direct 15% backup coolant capacity immediately."
        },
        {
          roomOrDevice: "Level 1: Conference East",
          issue: "Occupancy detection reporting empty status, but smart lighting overhead is maintaining 90% lumen rate.",
          severity: "Low",
          remedy: "Engage automated 5-minute inactivity motion dimmers."
        }
      ],
      suggestions: [
        {
          title: "Pre-Cool Server Infrastructure",
          description: "Activate auxiliary server cooling at 1:30 PM using solar battery surplus, avoiding high utility pricing at peak solar drop-off times.",
          costSaving: 78.50,
          impact: "High"
        },
        {
          title: "HVAC Thermal Cooldown Cycle",
          description: "Allow workspace thermostat to drift 1.5°F higher from 3:00 to 5:00 PM. High concrete building envelope thermal mass keeps workspace temperature comfortable.",
          costSaving: 112.00,
          impact: "Medium"
        },
        {
          title: "Optimize Daylight Intensity dimmer locks",
          description: "Reduce peripheral high bay fixtures by 20% along the glass facade to exploit maximum sunshine lux levels.",
          costSaving: 32.20,
          impact: "Low"
        }
      ],
      projectedSavings: 222.70,
      efficiencyRating: 84
    };
  } else {
    return {
      forecastSummary: "Peak household draw forecast occurs between 6 PM - 9 PM due to cooking and climate settings. EV battery pre-charging complete and solar reserve stands at 45%.",
      anomalies: [
        {
          roomOrDevice: "Kitchen Range",
          issue: "Sub-meter detects standby heating core remains active during non-occupancy times.",
          severity: "Medium",
          remedy: "Engage smart smart outlet deep-sleep automation."
        },
        {
          roomOrDevice: "EV Smart Charger",
          issue: "Charger schedule set during standard grid rate instead of overnight super off-peak rate.",
          severity: "High",
          remedy: "Delay high amperage cycle until 1:00 AM."
        }
      ],
      suggestions: [
        {
          title: "Shift Heavy Dishwashing",
          description: "Reschedule deep load washer and tumble dryer starting times to the super-off-peak window (midnight to 6:00 AM).",
          costSaving: 24.80,
          impact: "High"
        },
        {
          title: "Pre-Cooling Protocol",
          description: "Lower the smart thermostat to 71°F before 4:00 PM. Lock compressor units out of grid-surge rates during the 5:30 PM - 8:00 PM peak periods.",
          costSaving: 19.50,
          impact: "Medium"
        }
      ],
      projectedSavings: 44.30,
      efficiencyRating: 78
    };
  }
}

function getSimulatedCopilotReply(question: string, context: any): string {
  const q = question.toLowerCase();
  const isOffice = context.mode === "commercial";
  
  if (q.includes("hvac") || q.includes("cool") || q.includes("temperature")) {
    return `### HVAC Forecasting Analysis

We project an expansion in ventilation power demand over the next 4 hours.
- **Office Zone Heat Mapping**: Level 1 East is showing elevated temperatures due to occupancy clusters.
- **Action Plan**:
  1. Turn on **dynamic ventilation shedding** in low occupancy hubs.
  2. Implement an immediate **thermostat setback limit** of 73°F (22.5°C) to prevent system cycling.
  3. Pre-cool the server rooms using local solar array storage to buffer potential grid surge rates.`;
  }
  
  if (q.includes("solar") || q.includes("battery") || q.includes("charge") || q.includes("ev")) {
    return `### Energy Reserve & Storage Insights

Your current local accumulator configuration is active:
- **Solar Generation**: Producing at **78% nominal efficiency** under current weather conditions.
- **Action Plan**:
  1. Pre-charge your auxiliary batteries before the high-tide peak.
  2. For residential EV chargers, we suggest locking down rates after midnight to save approximately $1.20 per charge cycle.
  3. Divert excess solar capacity to thermal hot water buffers instead of exporting feedback directly during cheap feed-in tariffs.`;
  }

  if (q.includes("anomaly") || q.includes("spike") || q.includes("alerts")) {
    return `### Telemetry Anomaly Diagnostics

Active anomalies detected:
1. **Unusual Idle Draw**: Continuous 1.2 kW power drain in the kitchen utility block during midnight. Suggests a phantom circuit load.
2. **Daylight Oversaturation**: Facility perimeter sensors detect active lighting fixtures while solar lux is fully saturated. 
3. **Remedy**: Trigger "Idle Draw Kill" automation immediately, saving up to $15 monthly.`;
  }

  return `### AI Energy Advisor Response

Hello! I have analyzed your **${isOffice ? "Smart Office Digital Twin" : "Home Residential Smart Grid"}** logs.

Here are key optimization tasks you can review today:
- **Predicted Weather Influence**: Peak heat load requires smart scheduling.
- **Off-Peak Leverage**: Try targeting heavy power draws (Server compiling, dishwashers, battery storage loops) between 2:00 PM and 4:00 PM when solar rates peak.
- **IoT Sensors Status**: Fully synced. We are monitoring live telemetry streams across all zones.

*Ask me about thermal anomalies, battery management, or climate predictions to fine-tune your forecast patterns.*`;
}


// Setup Vite proxy in Development OR standard folder delivery in Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with full HMR and dev server proxying as Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Started Dev server with Vite Middleware proxy.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production files from dist directory.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Energy Forecasting Dev Server running at http://localhost:${PORT}`);
  });
}

startServer();
