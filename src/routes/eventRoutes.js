import { Router } from "express";
import {
  getEvents,
  getEventStats,
  getEventById,
  getEventRegistrations,
} from "../controllers/eventController.js";

const router = Router();

router.get("/", getEvents);
router.get("/stats", getEventStats);
router.get("/:id", getEventById);
router.get("/:id/registrations", getEventRegistrations);

export default router;