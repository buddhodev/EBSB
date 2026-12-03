import { GoogleGenAI } from "@google/genai";

const GEMINI_TTS_MODEL = "gemini-3.8-flash-lite-tts";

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

let cachedTtsAi: GoogleGenAI | null = null;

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

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { text, dialect = "default" } = body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Text is required for speech synthesis." });
    }

    const cleanedText = text.trim().slice(0, 600);
    const profile = TTS_PROFILES[String(dialect)] || TTS_PROFILES.default;
    const ttsAi = getTtsAiClient();

    const response = await ttsAi.models.generateContent({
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
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: "Speech engine did not return audio data." });
    }

    return res.status(200).json({
      audioBase64: base64Audio,
      mimeType: "audio/wav",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error || "");
    console.error("Vercel speak error:", error);
    return res.status(500).json({
      error: msg.includes("GEMINI_API_KEY")
        ? "Audio synthesis requires GEMINI_API_KEY in server settings."
        : "Failed to generate audio pronunciation.",
    });
  }
}
