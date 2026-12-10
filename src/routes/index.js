import { Router } from "express";
import authRoutes from "./authRoutes.js";
import eventRoutes from "./eventRoutes.js";
import registrationRoutes from "./registrationRoutes.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/events", authenticate, eventRoutes);
router.use("/registrations", authenticate, registrationRoutes);

export default router;