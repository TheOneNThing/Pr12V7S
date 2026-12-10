import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import { validate } from "../middlewares/validate.js";
import { authenticate } from "../middlewares/authenticate.js";
import { registerBody, loginBody } from "../validation/auth.js";

const router = Router();

router.post("/register", validate({ body: registerBody }), register);
router.post("/login", validate({ body: loginBody }), login);
router.get("/me", authenticate, me);

export default router;