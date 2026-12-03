import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

interface ServerlessReq {
  method?: string;
  body?: { topic?: string; difficulty?: string } | string;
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
      typeof req.body === "string" ? (JSON.parse(req.body) as { topic?: string; difficulty?: string }) : req.body || {};
    const topic = parsedBody.topic || "General Indian Culture & State Pairings";
    const difficulty = parsedBody.difficulty || "Medium";

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { "User-Agent": "aistudio-build" },
      },
    });

    const response = await ai.models.generateContent({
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
    });

    const cleaned = (response.text || "{}")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const quizData = JSON.parse(cleaned) as { quizTitle?: string; questions?: unknown[] };
    if (!Array.isArray(quizData.questions) || quizData.questions.length === 0) {
      return res.status(502).json({ error: "Quiz generator returned an incomplete payload. Please retry." });
    }
    return res.status(200).json(quizData);
  } catch (error: unknown) {
    console.error("Vercel generate-quiz error:", error);
    return res.status(500).json({ error: "Unable to generate AI quiz right now. Please try again shortly." });
  }
}
