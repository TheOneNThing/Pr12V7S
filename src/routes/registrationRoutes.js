import { Router } from "express";
import {
  getRegistrations,
  getRegistrationById,
} from "../controllers/registrationController.js";

const router = Router();

router.get("/", getRegistrations);
router.get("/:id", getRegistrationById);

export default router;