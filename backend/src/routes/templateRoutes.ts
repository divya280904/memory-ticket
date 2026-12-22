import { Router } from "express";

import {
  getTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
} from "../controllers/templateController";

import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.get(
  "/",
  authenticate,
  getTemplates,
);

router.get(
  "/:id",
  authenticate,
  getTemplateById,
);

router.post(
  "/",
  authenticate,
  createTemplate,
);

router.put(
  "/:id",
  authenticate,
  updateTemplate,
);

router.delete(
  "/:id",
  authenticate,
  deleteTemplate,
);

export default router;