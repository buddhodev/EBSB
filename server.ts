import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const GEMINI_MODEL = "gemini-4-hydrogen";
const GEMINI_TTS_MODEL = "gemini-3.8-flash-lite-tts";

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedAi;
}

// speechMetadata and speechConfig require v1beta (SDK 3.0+ defaults to v1).
function getTtsAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedTtsAi;
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient =
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED");
      if (!isTransient || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

function parseJsonPayload(raw: string | undefined): Record<string, unknown> {
  const cleaned = (raw || "{}")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function formatApiError(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error || "");
  if (raw.includes("GEMINI_API_KEY is not configured")) {
    return "The AI service is not configured on this server yet.";
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return "The Gemini API key could not be authenticated. Please check your key in Settings > Secrets.";
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return "The AI service is temporarily rate-limited. Please wait a moment and try again.";
  }
  if (raw.includes("503") || raw.includes("UNAVAILABLE")) {
    return "The AI model is experiencing temporary high demand. Please retry in a few seconds.";
  }
  return fallback;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "IITI EBSB Web Portal" });
});

// AI Cultural Guide Endpoint
app.post("/api/ai/ask-cultural-guide", async (req, res) => {
  try {
    const { question, stateContext } = req.body;
    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ error: "Question is required." });
    }

    const ai = getAiClient();
    const systemInstruction = `You are the official AI Cultural Guide for Ek Bharat Shreshtha Bharat (EBSB) Cell at IIT Indore (IITI).
Your role is to educate, engage, and foster national integration by sharing authentic, respectful, and engaging knowledge about Indian culture, traditions, folk arts, music, dance, architecture, Indian Knowledge Systems (IKS), Bhāratīya-Vijñāna-Kośa scientific heritage, history, and state pairings—especially Madhya Pradesh (home state of IIT Indore) and its paired states Manipur and Nagaland.

Provide concise, well-formatted, friendly, informative answers using clear bullet points and headings. Keep tone inspiring, warm, and academic.`;

    const prompt = `Context: ${stateContext || "General EBSB National Integration & Paired States (MP, Manipur, Nagaland)"}
Question: ${question.trim()}`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    res.json({ answer: response.text || "No response generated." });
  } catch (error: unknown) {
    console.error("Error in ask-cultural-guide:", error);
    res.status(500).json({ error: formatApiError(error, "Failed to process cultural query.") });
  }
});

// Dynamic Cultural Quiz Generator Endpoint
app.post("/api/ai/generate-quiz", async (req, res) => {
  try {
    const { topic = "General Indian Culture & State Pairings", difficulty = "Medium" } = req.body || {};
    const ai = getAiClient();

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Generate a 5-question multiple-choice trivia quiz about Ek Bharat Shreshtha Bharat (EBSB), Indian culture, languages, Indian Knowledge Systems (IKS), festivals, food, and heritage (especially focusing on Madhya Pradesh, Manipur, Nagaland, and pan-Indian cultural & scientific heritage).
Topic: ${topic}
Difficulty: ${difficulty}
Ensure each question has exactly 4 distinct options, correctIndex between 0 and 3, a concise explanation, and sequential id 1..5.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              quizTitle: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.INTEGER },
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    funFact: { type: Type.STRING },
                  },
                  required: ["id", "question", "options", "correctIndex", "explanation"],
                },
              },
            },
            required: ["quizTitle", "questions"],
          },
        },
      })
    );

    const quizData = parseJsonPayload(response.text);
    if (!Array.isArray(quizData.questions) || quizData.questions.length === 0) {
      return res.status(502).json({ error: "Quiz generator returned an incomplete payload. Please retry." });
    }
    res.json(quizData);
  } catch (error: unknown) {
    console.error("Error generating quiz:", error);
    res.status(500).json({ error: formatApiError(error, "Failed to generate dynamic quiz.") });
  }
});

// Bhasha Sangam Translation & Pronunciation Endpoint
app.post("/api/ai/translate-phrase", async (req, res) => {
  try {
    const { phrase } = req.body || {};
    if (!phrase || typeof phrase !== "string" || !phrase.trim()) {
      return res.status(400).json({ error: "Phrase is required." });
    }

    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Translate the English phrase/greeting "${phrase.trim()}" into multiple prominent Indian languages for the Bhasha Sangam EBSB initiative.
Include Hindi (Devanagari), Sanskrit (Devanagari), Manipuri/Meiteilon (Bengali script or Meitei Mayek transliteration), Nagamese / Ao, Marathi, Tamil, Bengali, and Malvi (MP regional dialect).
For each language, provide native script, Latin transliteration, and cultural usage context.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              originalPhrase: { type: Type.STRING },
              translations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    language: { type: Type.STRING },
                    region: { type: Type.STRING },
                    nativeText: { type: Type.STRING },
                    transliteration: { type: Type.STRING },
                    culturalNote: { type: Type.STRING },
                  },
                  required: ["language", "nativeText", "transliteration"],
                },
              },
            },
            required: ["originalPhrase", "translations"],
          },
        },
      })
    );

    const result = parseJsonPayload(response.text);
    res.json(result);
  } catch (error: unknown) {
    console.error("Error translating phrase:", error);
    res.status(500).json({ error: formatApiError(error, "Failed to translate phrase.") });
  }
});

// Authentic Sanskrit Shloka & Regional Dialect Speech Synthesis (Gemini 3.8 TTS)
const TTS_PROFILES: Record<string, { voiceName: string; style: string }> = {
  "sanskrit-shloka": {
    voiceName: "Charon",
    style:
      "Dignified, reverent traditional Indian Sanskrit scholar reciting a classical Vedic shloka slowly with clear Devanagari articulation, accurate visarga and anusvara, and calm rhythmic cadence",
  },
  sanskrit: {
    voiceName: "Kore",
    style:
      "Clear, warm Indian Sanskrit teacher pronouncing classical Devanagari conversational phrases naturally with authentic Indian phonetics and measured pace",
  },
  hindi: {
    voiceName: "Kore",
    style: "Clear, warm native Indian Hindi speaker with natural everyday conversational cadence",
  },
  malvi: {
    voiceName: "Kore",
    style: "Warm native Malwa (Indore, Madhya Pradesh) speaker speaking Malvi dialect naturally and clearly",
  },
  manipuri: {
    voiceName: "Zephyr",
    style: "Respectful, clear speaker from Manipur pronouncing Meiteilon (Manipuri) phrases gently and accurately",
  },
  nagamese: {
    voiceName: "Puck",
    style: "Friendly, clear speaker from Nagaland pronouncing Nagamese and Ao Naga greetings naturally",
  },
  default: {
    voiceName: "Kore",
    style: "Clear, warm Indian speaker pronouncing the phrase slowly and accurately for language learners",
  },
};

app.post("/api/ai/speak", async (req, res) => {
  try {
    const { text, dialect = "default" } = req.body || {};
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Text is required for speech synthesis." });
    }

    const cleanedText = text.trim().slice(0, 600);
    const profile = TTS_PROFILES[String(dialect)] || TTS_PROFILES.default;
    const ttsAi = getTtsAiClient();

    const response = await withRetry(() =>
      ttsAi.models.generateContent({
        model: GEMINI_TTS_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanedText,
                speechMetadata: {
                  style: profile.style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: profile.voiceName },
            },
          },
        },
      })
    );

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: "Speech engine did not return audio data." });
    }

    res.json({
      audioBase64: base64Audio,
      mimeType: "audio/wav",
    });
  } catch (error: unknown) {
    console.error("Error generating dialect speech:", error);
    res.status(500).json({ error: formatApiError(error, "Failed to generate audio pronunciation.") });
  }
});

// Vite Middleware & Static Server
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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
