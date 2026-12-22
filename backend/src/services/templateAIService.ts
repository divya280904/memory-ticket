import axios from "axios";
import "dotenv/config";

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const MODEL = "openrouter/free";

export const TEMPLATE_SYSTEM_PROMPT = `
You are an AI designer for a Memory Ticket mobile app.

Return ONLY valid JSON.
Do NOT use markdown.
Do NOT use code fences.
Do NOT return explanations.
Do NOT return JSX or React Native code.

Return exactly this structure:

{
  "name": "string",
  "description": "short 5-10 word description",
  "layout": "classic",
  "backgroundColor": "#FFFFFF",
  "textColor": "#111111",
  "accentColor": "#6C63FF",
  "elements": {
    "showPhoto": true,
    "showStory": true,
    "showLocation": true,
    "showDate": true,
    "showBarcode": true
  }
}

Rules:
- layout MUST be "classic", "collage", or "event"
- colors MUST be valid 6-digit HEX colors
- element values MUST be boolean
- do not add extra properties
- return exactly ONE JSON object
`;

export const MEMORY_ENHANCEMENT_SYSTEM_PROMPT = `
You are an AI writing assistant for a Memory Ticket app.

Rewrite the user's memory into a beautiful,
natural and personal memory.

Rules:
- Preserve the original meaning.
- Never invent people, places or events.
- Keep important details from the original.
- Do not make it overly dramatic.
- Keep the result between 30 and 80 words.
- Return ONLY the rewritten memory.
- Do NOT use markdown.
- Do NOT add explanations.
`;

export const callOpenRouter = async (
  systemPrompt: string,
  userPrompt: string,
) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is not configured",
    );
  }

  const response = await axios.post(
    OPENROUTER_URL,
    {
      model: MODEL,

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

      max_tokens: 1000,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5000",
        "X-Title": "Memory Ticket",
      },
    },
  );

  const content =
    response.data?.choices?.[0]?.message?.content;

  console.log(
    "AI finish reason:",
    response.data?.choices?.[0]?.finish_reason,
  );

  if (!content) {
    throw new Error(
      "AI returned an empty response",
    );
  }

  return content;
};