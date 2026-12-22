import { Router } from "express";

import {
  enhanceMemory,
  generateMemoryStory,
  suggestTitle,
} from "../controllers/aiController";

import {
  createAITemplate,
  deleteAITemplate,
  getAITemplateById,
  getMyAITemplates,
  saveAITemplate,
} from "../controllers/templateAIController";

import { authenticate } from "../middleware/authMiddleware";
import { aiRateLimiter } from "../middleware/aiRateLimiter";

const router = Router();

router.post(
  "/generate-story",
  authenticate,
  aiRateLimiter,
  generateMemoryStory,
);

router.post(
  "/suggest-title",
  authenticate,
  aiRateLimiter,
  suggestTitle,
);

router.post(
  "/generate-template",
  authenticate,
  aiRateLimiter,
  createAITemplate,
);

router.post(
  "/enhance-memory",
  authenticate,
  enhanceMemory,
);

router.post(
  "/templates",
  authenticate,
  saveAITemplate,
);

router.get(
  "/templates",
  authenticate,
  getMyAITemplates,
);

router.get(
  "/templates/:id",
  authenticate,
  getAITemplateById,
);

router.delete(
  "/templates/:id",
  authenticate,
  deleteAITemplate,
);

export default router;