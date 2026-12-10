import { Router } from "express";
import {
  getEvents,
  getEventStats,
  getEventById,
  getEventRegistrations,
  createEvent,
  replaceEvent,
  patchEvent,
  deleteEvent,
} from "../controllers/eventController.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { idParams } from "../validation/common.js";
import { eventBody, eventPatchBody, eventListQuery } from "../validation/event.js";
import { registrationListQuery } from "../validation/registration.js";

const router = Router();

router.get("/", validate({ query: eventListQuery }), getEvents);
router.get("/stats", authorize("admin"), getEventStats);
router.get("/:id", validate({ params: idParams }), getEventById);
router.get(
  "/:id/registrations",
  validate({ params: idParams, query: registrationListQuery }),
  getEventRegistrations
);
router.post("/", authorize("admin"), validate({ body: eventBody }), createEvent);
router.put(
  "/:id",
  authorize("admin"),
  validate({ params: idParams, body: eventBody }),
  replaceEvent
);
router.patch(
  "/:id",
  authorize("admin"),
  validate({ params: idParams, body: eventPatchBody }),
  patchEvent
);
router.delete("/:id", authorize("admin"), validate({ params: idParams }), deleteEvent);

export default router;