import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

interface ServerlessReq {
  method?: string;
  body?: { phrase?: string } | string;
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes;
  json: (payload: unknown) => void;
}

const GEMINI_MODEL = "gemini-4-hydrogen";

export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is not configured in this deployment's environment variables.",
    });
  }

  try {
    const parsedBody =
      typeof req.body === "string" ? (JSON.parse(req.body) as { phrase?: string }) : req.body || {};
    const phrase = parsedBody.phrase?.trim();

    if (!phrase) {
      return res.status(400).json({ error: "Phrase is required." });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { "User-Agent": "aistudio-build" },
      },
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Translate the English phrase/greeting "${phrase}" into multiple prominent Indian languages for the Bhasha Sangam EBSB initiative.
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
    });

    const cleaned = (response.text || "{}")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return res.status(200).json(JSON.parse(cleaned));
  } catch (error: unknown) {
    console.error("Vercel translate-phrase error:", error);
    return res.status(500).json({ error: "Unable to translate phrase right now. Please try again shortly." });
  }
}
