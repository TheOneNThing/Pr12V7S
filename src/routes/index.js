import { Router } from "express";
import eventRoutes from "./eventRoutes.js";
import registrationRoutes from "./registrationRoutes.js";

const router = Router();

router.use("/events", eventRoutes);
router.use("/registrations", registrationRoutes);

export default router;