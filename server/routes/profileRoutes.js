import { Router } from "express";
import {
  compareProfiles,
  getCachedOnly,
  getProfile,
  health,
} from "../controllers/profileController.js";

const router = Router();

router.get("/health", health);
router.get("/profile/:username/cached", getCachedOnly);
router.get("/profile/:username", getProfile);
router.get("/compare", compareProfiles);

export default router;
