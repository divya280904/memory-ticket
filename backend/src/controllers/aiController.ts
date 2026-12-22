import { Request, Response } from "express";
import { generateAIResponse, generateAITitle } from "../services/aiService";
import { AuthRequest } from "../middleware/authMiddleware";
import { callOpenRouter, MEMORY_ENHANCEMENT_SYSTEM_PROMPT } from "../services/templateAIService";

export const generateMemoryStory = async (req: Request, res: Response) => {
  try {
    const { title, location, date, mood, category, details } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Memory title is required",
      });
    }

    const systemPrompt = `
You are the AI writing assistant
for a mobile app called Memory Ticket.

Your job is to transform a user's
simple memory details into a beautiful,
short and emotional memory story.

Rules:
- Write 2-4 sentences.
- Keep it personal and natural.
- Do not invent major events.
- Do not use hashtags.
- Do not use emojis unless appropriate.
- Keep the story suitable for a memory ticket.
`;

    const userPrompt = `
Create a memory story using:

Title: ${title}
Location: ${location || "Unknown"}
Date: ${date || "Unknown"}
Mood: ${mood || "Unknown"}
Category: ${category || "Memory"}

Additional details:
${details || "No additional details provided."}
`;

    const story = await generateAIResponse(systemPrompt, userPrompt);

    return res.json({
      success: true,
      story: story.trim(),
    });
  } catch (error) {
    console.error("Generate memory story error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate memory story",
    });
  }
};

export const suggestTitle = async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { memory, category, mood } = req.body;

    if (!memory?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Memory text is required",
      });
    }

    if (typeof memory !== "string" || memory.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Memory is required",
      });
    }

    if (memory.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Memory must be less than 2000 characters",
      });
    }

    const title = await generateAITitle(memory.trim(), category, mood);

    return res.json({
      success: true,
      title: title.trim(),
    });
  } catch (error) {
    console.error("AI title suggestion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate title",
    });
  }
};

export const enhanceMemory = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const {
      story,
      mood,
      style,
    } = req.body;

    if (!story?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Memory text is required",
      });
    }

    if (story.length > 2000) {
      return res.status(400).json({
        success: false,
        message:
          "Memory text must be less than 2000 characters",
      });
    }

    const prompt = `
Rewrite the following personal memory into
a beautiful short memory suitable for a
memory ticket.

Original memory:
${story}

Mood:
${mood || "natural"}

Writing style:
${style || "emotional and warm"}

Rules:
- Preserve the original meaning.
- Do not invent events, people or places.
- Do not make it overly dramatic.
- Keep it between 30 and 80 words.
- Return ONLY the rewritten memory.
`;

    const enhanced =
      await callOpenRouter(MEMORY_ENHANCEMENT_SYSTEM_PROMPT, prompt);

    return res.json({
      success: true,
      original: story,
      enhanced: enhanced
        .replace(/```/g, "")
        .trim(),
    });
  } catch (error: any) {
    console.error(
      "Enhance memory error:",
      error?.response?.data || error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to enhance memory",
    });
  }
};