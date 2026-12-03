import { GoogleGenAI, ThinkingLevel } from "@google/genai";

interface ServerlessReq {
  method?: string;
  body?: { question?: string; stateContext?: string } | string;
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
      typeof req.body === "string"
        ? (JSON.parse(req.body) as { question?: string; stateContext?: string })
        : req.body || {};
    const question = parsedBody.question?.trim();
    const stateContext = parsedBody.stateContext;

    if (!question) {
      return res.status(400).json({ error: "Question is required." });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { "User-Agent": "aistudio-build" },
      },
    });

    const systemInstruction = `You are the official AI Cultural Guide for Ek Bharat Shreshtha Bharat (EBSB) Cell at IIT Indore (IITI).
Your role is to educate, engage, and foster national integration by sharing authentic, respectful, and engaging knowledge about Indian culture, traditions, folk arts, music, dance, architecture, Indian Knowledge Systems (IKS), Bhāratīya-Vijñāna-Kośa scientific heritage, history, and state pairings—especially Madhya Pradesh (home state of IIT Indore) and its paired states Manipur and Nagaland.

Provide concise, well-formatted, friendly, informative answers using clear bullet points and headings. Keep tone inspiring, warm, and academic.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Context: ${stateContext || "General EBSB National Integration & Paired States (MP, Manipur, Nagaland)"}\nQuestion: ${question}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    return res.status(200).json({ answer: response.text || "No response generated." });
  } catch (error: unknown) {
    console.error("Vercel ask-cultural-guide error:", error);
    return res.status(500).json({ error: "Unable to process cultural query right now. Please try again shortly." });
  }
}
