import { Response } from "express";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "../config/firebase";
import { AuthRequest } from "../middleware/authMiddleware";

const templatesCollection = db.collection("templates");

type TemplateType = "custom" | "ai";

const validTypes: TemplateType[] = [
  "custom",
  "ai",
];

/* =====================================================
   GET USER TEMPLATES
   GET /api/templates
===================================================== */

export const getTemplates = async (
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

    const snapshot = await templatesCollection
      .where("userId", "==", uid)
      .get();

    const templates = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .sort((a: any, b: any) => {
        const aTime =
          a.createdAt?.toMillis?.() || 0;

        const bTime =
          b.createdAt?.toMillis?.() || 0;

        return bTime - aTime;
      });

    return res.json({
      success: true,
      templates,
    });
  } catch (error) {
    console.error(
      "Get templates error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch templates",
    });
  }
};

/* =====================================================
   GET TEMPLATE BY ID
   GET /api/templates/:id
===================================================== */

export const getTemplateById = async (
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

    const doc = await templatesCollection
      .doc(id)
      .get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const template = doc.data();

    if (template?.userId !== uid) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this template",
      });
    }

    return res.json({
      success: true,
      template: {
        id: doc.id,
        ...template,
      },
    });
  } catch (error) {
    console.error(
      "Get template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch template",
    });
  }
};

/* =====================================================
   CREATE TEMPLATE
   POST /api/templates
===================================================== */

export const createTemplate = async (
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
      type,
      layout,
      backgroundColor,
      textColor,
      accentColor,
      font,
      elements,
    } = req.body;

    /* -------------------------
       VALIDATION
    ------------------------- */

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Template name is required",
      });
    }

    const selectedType: TemplateType =
      type || "custom";

    if (!validTypes.includes(selectedType)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid template type. Allowed: custom, ai",
      });
    }

    if (
      elements !== undefined &&
      !Array.isArray(elements)
    ) {
      return res.status(400).json({
        success: false,
        message: "Elements must be an array",
      });
    }

    /* -------------------------
       CREATE
    ------------------------- */

    const template = {
      userId: uid,

      name: name.trim(),

      type: selectedType,

      layout: layout || "classic",

      backgroundColor:
        backgroundColor || "#FFFFFF",

      textColor:
        textColor || "#111111",

      accentColor:
        accentColor || "#6C63FF",

      font: font || "System",

      elements: Array.isArray(elements)
        ? elements
        : [],

      createdAt:
        FieldValue.serverTimestamp(),

      updatedAt:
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
      "Create template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create template",
    });
  }
};

/* =====================================================
   UPDATE TEMPLATE
   PUT /api/templates/:id
===================================================== */

export const updateTemplate = async (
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

    const existingDoc =
      await docRef.get();

    if (!existingDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const existingTemplate =
      existingDoc.data();

    if (existingTemplate?.userId !== uid) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this template",
      });
    }

    const {
      name,
      layout,
      backgroundColor,
      textColor,
      accentColor,
      font,
      elements,
    } = req.body;

    const updateData: Record<
      string,
      unknown
    > = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Template name cannot be empty",
        });
      }

      updateData.name = name.trim();
    }

    if (layout !== undefined) {
      updateData.layout = layout;
    }

    if (backgroundColor !== undefined) {
      updateData.backgroundColor =
        backgroundColor;
    }

    if (textColor !== undefined) {
      updateData.textColor =
        textColor;
    }

    if (accentColor !== undefined) {
      updateData.accentColor =
        accentColor;
    }

    if (font !== undefined) {
      updateData.font = font;
    }

    if (elements !== undefined) {
      if (!Array.isArray(elements)) {
        return res.status(400).json({
          success: false,
          message:
            "Elements must be an array",
        });
      }

      updateData.elements = elements;
    }

    if (
      Object.keys(updateData).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "No fields provided for update",
      });
    }

    updateData.updatedAt =
      FieldValue.serverTimestamp();

    await docRef.update(updateData);

    const updatedDoc =
      await docRef.get();

    return res.json({
      success: true,
      template: {
        id: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    console.error(
      "Update template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update template",
    });
  }
};

/* =====================================================
   DELETE TEMPLATE
   DELETE /api/templates/:id
===================================================== */

export const deleteTemplate = async (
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

    const existingDoc =
      await docRef.get();

    if (!existingDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const template =
      existingDoc.data();

    if (template?.userId !== uid) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this template",
      });
    }

    await docRef.delete();

    return res.json({
      success: true,
      message:
        "Template deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete template error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete template",
    });
  }
};