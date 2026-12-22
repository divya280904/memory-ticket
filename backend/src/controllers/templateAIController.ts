import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import { callOpenRouter, TEMPLATE_SYSTEM_PROMPT } from "../services/templateAIService";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "../config/firebase";
import { validateAITemplate } from "../utils/templateValidator";

const templatesCollection = db.collection("templates");

export const createAITemplate = async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { title, category, mood, story, location, photoCount, style } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    if (story && story.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Story must be less than 2000 characters",
      });
    }

    const prompt = `
Create a memory ticket design for:

Title: ${title}

Category: ${category || "Memory"}

Mood: ${mood || "Neutral"}

Location: ${location || "Not provided"}

Story: ${story || "Not provided"}

Number of photos: ${photoCount ?? 1}

Preferred style:
${style || "modern and aesthetic"}

Create a visually appropriate ticket design.
`;

    const rawResponse = await callOpenRouter(TEMPLATE_SYSTEM_PROMPT, prompt);

    // Remove accidental markdown fences
    let cleanedResponse = rawResponse
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const firstBrace = cleanedResponse.indexOf("{");
    const lastBrace = cleanedResponse.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      console.error("AI did not return JSON:", rawResponse);

      return res.status(500).json({
        success: false,
        message: "AI did not return valid JSON",
      });
    }

    cleanedResponse = cleanedResponse.slice(firstBrace, lastBrace + 1);

    let template;

    try {
      template = JSON.parse(cleanedResponse);
    } catch {
      console.error("Invalid AI JSON:", rawResponse);

      return res.status(500).json({
        success: false,
        message: "AI returned an invalid template",
      });
    }

    if (!validateAITemplate(template)) {
      return res.status(500).json({
        success: false,
        message: "AI generated an invalid template",
      });
    }

    if (!validateAITemplate(template)) {
      return res.status(500).json({
        success: false,
        message: "AI generated an invalid template",
      });
    }

    const templateData = {
      ...template,

      userId: uid,

      type: "ai",

      createdAt: FieldValue.serverTimestamp(),

      updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("templates").add(templateData);

    const savedDoc = await docRef.get();

    return res.status(201).json({
      success: true,

      template: {
        id: savedDoc.id,
        ...savedDoc.data(),
      },
    });
  } catch (error: any) {
    console.error(
      "Generate AI template error:",
      error?.response?.data || error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI template",
    });
  }
};

export const saveAITemplate = async (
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
      name,
      description,
      layout,
      backgroundColor,
      textColor,
      accentColor,
      elements,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Template name is required",
      });
    }

    if (!layout) {
      return res.status(400).json({
        success: false,
        message: "Template layout is required",
      });
    }

    const template = {
      userId: uid,

      name: name.trim(),

      description:
        description?.trim() || "",

      layout,

      backgroundColor:
        backgroundColor || "#FFFFFF",

      textColor:
        textColor || "#111111",

      accentColor:
        accentColor || "#6C63FF",

      elements: {
        showPhoto:
          elements?.showPhoto ?? true,

        showStory:
          elements?.showStory ?? true,

        showLocation:
          elements?.showLocation ?? true,

        showDate:
          elements?.showDate ?? true,

        showBarcode:
          elements?.showBarcode ?? true,
      },

      createdAt:
        FieldValue.serverTimestamp(),
    };

    const docRef =
      await templatesCollection.add(template);

    const createdDoc =
      await docRef.get();

    return res.status(201).json({
      success: true,

      template: {
        id: createdDoc.id,
        ...createdDoc.data(),
      },
    });
  } catch (error) {
    console.error(
      "Save AI template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to save AI template",
    });
  }
};

export const getMyAITemplates = async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const snapshot = await db
      .collection("templates")
      .where("userId", "==", uid)
      .where("type", "==", "ai")
      .get();

    const templates = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.json({
      success: true,
      templates,
    });
  } catch (error) {
    console.error("Get AI templates error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch templates",
    });
  }
};

export const getAITemplateById = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const uid = req.user?.uid;
    const id = req.params.id as string;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const doc =
      await templatesCollection
        .doc(id)
        .get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const data = doc.data();

    // Important: user can only access their own template
    if (data?.userId !== uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.json({
      success: true,

      template: {
        id: doc.id,
        ...data,
      },
    });
  } catch (error) {
    console.error(
      "Get AI template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch AI template",
    });
  }
};

export const deleteAITemplate = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const uid = req.user?.uid;
    const id = req.params.id as string;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const docRef =
      templatesCollection.doc(id);

    const doc =
      await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const data = doc.data();

    if (data?.userId !== uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await docRef.delete();

    return res.json({
      success: true,
      message:
        "AI template deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete AI template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete AI template",
    });
  }
};