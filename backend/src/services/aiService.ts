import "dotenv/config";
import axios from "axios";

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const apiKey = process.env.OPENROUTER_API_KEY;
const model = 'openrouter/free';

if (!apiKey) {
  console.warn(
    "OPENROUTER_API_KEY is not configured",
  );
}

export const generateAIResponse = async (
  systemPrompt: string,
  userPrompt: string,
) => {
  try {
    const response = await axios.post(
      OPENROUTER_URL,
      {
        model,

        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],

        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      },
    );

    return (
      response.data?.choices?.[0]?.message
        ?.content || ""
    );
  } catch (error: any) {
    console.error(
      "OpenRouter error:",
      error?.response?.data ||
        error?.message,
    );

    throw new Error(
      "AI generation failed",
    );
  }
};

export const generateAITitle = async (
  memory: string,
  category?: string,
  mood?: string,
) => {
  const systemPrompt = `
You are a creative assistant for an app called Memory Ticket.

Generate a short, memorable title for a personal memory.

Rules:
- Return ONLY the title.
- Maximum 8 words.
- No quotation marks.
- No hashtags.
- Do not invent events.
- Make it emotional but natural.
`;

  const userPrompt = `
Memory:
${memory}

Category:
${category || "Not provided"}

Mood:
${mood || "Not provided"}

Generate one suitable title.
`;

  return generateAIResponse(
    systemPrompt,
    userPrompt,
  );
};