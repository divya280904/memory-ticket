import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "../config/firebase";

const ticketsCollection = db.collection("tickets");

type TicketTemplate = "classic" | "collage" | "event" | "custom";

const validTemplates: TicketTemplate[] = [
  "classic",
  "collage",
  "event",
  "custom",
];

/* =====================================================
   GET ALL TICKETS
===================================================== */

export const getTickets = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.uid;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const snapshot = await ticketsCollection
      .where("userId", "==", userId)
      .get();

    const tickets = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .sort((a: any, b: any) => {
        const aTime = a.createdAt?.toMillis?.() || 0;
        const bTime = b.createdAt?.toMillis?.() || 0;

        return bTime - aTime;
      });

    res.json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("Get tickets error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch tickets",
    });
  }
};

/* =====================================================
   GET SINGLE TICKET
===================================================== */

export const getTicketById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.uid;
    const id = req.params.id as string;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const doc = await ticketsCollection.doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const ticket = doc.data();

    if (ticket?.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this ticket",
      });
    }

    res.json({
      success: true,
      ticket: {
        id: doc.id,
        ...ticket,
      },
    });
  } catch (error) {
    console.error("Get ticket error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch ticket",
    });
  }
};

/* =====================================================
   CREATE TICKET
===================================================== */

export const createTicket = async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      date,
      time,
      location,
      story,
      category,
      mood,
      image,
      photos,
      template,
      color,
      customTemplate,
      isFavorite,
    } = req.body;

    /* -------------------------
       REQUIRED FIELDS
    ------------------------- */
    const userId = req.user?.uid;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    if (!location?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Location is required",
      });
    }

    /* -------------------------
       TEMPLATE VALIDATION
    ------------------------- */

    const selectedTemplate: TicketTemplate = template || "classic";

    if (!validTemplates.includes(selectedTemplate)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid template. Allowed templates: classic, collage, event, custom",
      });
    }

    /* -------------------------
       PHOTOS
    ------------------------- */

    const ticketPhotos = Array.isArray(photos) ? photos : [];

    /* -------------------------
       CUSTOM TEMPLATE
    ------------------------- */

    if (selectedTemplate === "custom" && !customTemplate) {
      return res.status(400).json({
        success: false,
        message: "customTemplate is required when template is custom",
      });
    }

    /* -------------------------
       CREATE TICKET
    ------------------------- */

    const ticket = {
      userId,

      title: title.trim(),

      date: date || "",

      time: time || "",

      location: location.trim(),

      story: story || "",

      category: category || "Memory",

      mood: mood || "",

      image: image || (ticketPhotos.length > 0 ? ticketPhotos[0] : null),

      photos: ticketPhotos,

      template: selectedTemplate,

      color: color || "#FFFFFF",

      customTemplate: selectedTemplate === "custom" ? customTemplate : null,

      createdAt: FieldValue.serverTimestamp(),

      isFavorite: typeof isFavorite === "boolean" ? isFavorite : false,
    };

    const docRef = await ticketsCollection.add(ticket);

    const createdDoc = await docRef.get();

    res.status(201).json({
      success: true,

      ticket: {
        id: createdDoc.id,
        ...createdDoc.data(),
      },
    });
  } catch (error) {
    console.error("Create ticket error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create ticket",
    });
  }
};

/* =====================================================
   UPDATE TICKET
===================================================== */

export const updateTicket = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.uid;

    const id = req.params.id as string;

    const docRef = ticketsCollection.doc(id);

    const existingDoc = await docRef.get();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    if (!existingDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const existingTicket = existingDoc.data();

    if (existingTicket?.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this ticket",
      });
    }

    const {
      title,
      date,
      time,
      location,
      story,
      category,
      mood,
      image,
      photos,
      template,
      color,
      customTemplate,
      isFavorite,
    } = req.body;

    /* -------------------------
       TEMPLATE VALIDATION
    ------------------------- */

    if (template && !validTemplates.includes(template)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket template",
      });
    }

    /* -------------------------
       BUILD UPDATE
    ------------------------- */

    const updateData: Record<string, unknown> = {};

    if (title !== undefined) {
      updateData.title = title.trim();
    }

    if (date !== undefined) {
      updateData.date = date;
    }

    if (time !== undefined) {
      updateData.time = time;
    }

    if (location !== undefined) {
      updateData.location = location.trim();
    }

    if (story !== undefined) {
      updateData.story = story;
    }

    if (category !== undefined) {
      updateData.category = category;
    }

    if (mood !== undefined) {
      updateData.mood = mood;
    }

    if (image !== undefined) {
      updateData.image = image;
    }

    if (photos !== undefined) {
      updateData.photos = Array.isArray(photos) ? photos : [];
    }

    if (template !== undefined) {
      updateData.template = template;
    }

    if (color !== undefined) {
      updateData.color = color;
    }

    if (customTemplate !== undefined) {
      updateData.customTemplate = customTemplate;
    }

    if (isFavorite !== undefined) {
      updateData.isFavorite = Boolean(isFavorite);
    }

    updateData.updatedAt = FieldValue.serverTimestamp();

    /* -------------------------
       UPDATE FIRESTORE
    ------------------------- */

    await docRef.update(updateData);

    const updatedDoc = await docRef.get();

    res.json({
      success: true,

      ticket: {
        id: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    console.error("Update ticket error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update ticket",
    });
  }
};

/* =====================================================
   DELETE TICKET
===================================================== */

export const deleteTicket = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.uid;

    const id = req.params.id as string;

    const docRef = ticketsCollection.doc(id);

    const existingDoc = await docRef.get();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    if (!existingDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const existingTicket = existingDoc.data();

    if (existingTicket?.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this ticket",
      });
    }

    await docRef.delete();

    res.json({
      success: true,
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    console.error("Delete ticket error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete ticket",
    });
  }
};

/* =====================================================
   TOGGLE FAVORITE
   PATCH /api/tickets/:id/favorite
===================================================== */

export const toggleFavorite = async (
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

    const docRef = ticketsCollection.doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const ticket = doc.data();

    if (ticket?.userId !== uid) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this ticket",
      });
    }

    const newFavorite = !Boolean(ticket.isFavorite);

    await docRef.update({
      isFavorite: newFavorite,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const updatedDoc = await docRef.get();

    return res.json({
      success: true,
      isFavorite: newFavorite,
      ticket: {
        id: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    console.error("Toggle favorite error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update favorite",
    });
  }
};

/* =====================================================
   GET FAVORITE TICKETS
   GET /api/tickets/favorites
===================================================== */

export const getFavoriteTickets = async (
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

    const snapshot = await ticketsCollection
      .where("userId", "==", uid)
      .where("isFavorite", "==", true)
      .get();

    const tickets = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .sort((a: any, b: any) => {
        const aTime = a.createdAt?.toMillis?.() || 0;
        const bTime = b.createdAt?.toMillis?.() || 0;

        return bTime - aTime;
      });

    return res.json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error(
      "Get favorite tickets error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch favorite tickets",
    });
  }
};

/* =====================================================
   SEARCH / FILTER TICKETS
   GET /api/tickets/search
===================================================== */

export const searchTickets = async (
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
      q,
      category,
      mood,
      favorite,
      template,
    } = req.query;

    const snapshot = await ticketsCollection
      .where("userId", "==", uid)
      .get();

    let tickets = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as any[];

    /* SEARCH */

    if (q && typeof q === "string") {
      const search = q.trim().toLowerCase();

      tickets = tickets.filter((ticket) => {
        return (
          ticket.title
            ?.toLowerCase()
            .includes(search) ||
          ticket.location
            ?.toLowerCase()
            .includes(search) ||
          ticket.story
            ?.toLowerCase()
            .includes(search) ||
          ticket.category
            ?.toLowerCase()
            .includes(search) ||
          ticket.mood
            ?.toLowerCase()
            .includes(search)
        );
      });
    }

    /* CATEGORY */

    if (
      category &&
      typeof category === "string"
    ) {
      tickets = tickets.filter(
        (ticket) =>
          ticket.category === category,
      );
    }

    /* MOOD */

    if (
      mood &&
      typeof mood === "string"
    ) {
      tickets = tickets.filter(
        (ticket) =>
          ticket.mood === mood,
      );
    }

    /* FAVORITE */

    if (favorite === "true") {
      tickets = tickets.filter(
        (ticket) =>
          ticket.isFavorite === true,
      );
    }

    /* TEMPLATE */

    if (
      template &&
      typeof template === "string"
    ) {
      tickets = tickets.filter(
        (ticket) =>
          ticket.template === template,
      );
    }

    /* SORT */

    tickets.sort((a, b) => {
      const aTime =
        a.createdAt?.toMillis?.() || 0;

      const bTime =
        b.createdAt?.toMillis?.() || 0;

      return bTime - aTime;
    });

    return res.json({
      success: true,
      tickets,
      count: tickets.length,
    });
  } catch (error) {
    console.error(
      "Search tickets error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to search tickets",
    });
  }
};
