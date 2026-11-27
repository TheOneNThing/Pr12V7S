import { Router } from "express";
import {
  getEvents,
  getEventById,
  getEventRegistrations,
} from "../controllers/eventController.js";

const router = Router();

router.get("/", getEvents);
router.get("/:id", getEventById);
router.get("/:id/registrations", getEventRegistrations);

export default router;