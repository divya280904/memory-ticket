import { Router } from "express";

import {
  getCurrentUser,
  updateCurrentUser,
  deleteCurrentUser,
} from "../controllers/userController";

import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.get(
  "/me",
  authenticate,
  getCurrentUser,
);

router.put(
  "/me",
  authenticate,
  updateCurrentUser,
);

router.delete(
  "/me",
  authenticate,
  deleteCurrentUser,
);

export default router;