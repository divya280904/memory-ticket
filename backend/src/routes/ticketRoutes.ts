import { Router } from "express";

import {
  createTicket,
  deleteTicket,
  getTicketById,
  getTickets,
  updateTicket,
  toggleFavorite,
  getFavoriteTickets,
  searchTickets,
} from "../controllers/ticketController";

import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.get("/", authenticate, getTickets);

router.get(
  "/favorites",
  authenticate,
  getFavoriteTickets,
);

router.get(
  "/search",
  authenticate,
  searchTickets,
);

router.get("/:id", authenticate, getTicketById);

router.post("/", authenticate, createTicket);

router.put("/:id", authenticate, updateTicket);

router.patch(
  "/:id/favorite",
  authenticate,
  toggleFavorite,
);

router.delete("/:id", authenticate, deleteTicket);

export default router;