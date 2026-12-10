import { Router } from "express";
import {
  getRegistrations,
  getRegistrationById,
  createRegistration,
  replaceRegistration,
  patchRegistration,
  deleteRegistration,
} from "../controllers/registrationController.js";
import { validate } from "../middlewares/validate.js";
import { idParams } from "../validation/common.js";
import {
  registrationBody,
  registrationPatchBody,
  registrationListQuery,
} from "../validation/registration.js";

const router = Router();

router.get("/", validate({ query: registrationListQuery }), getRegistrations);
router.get("/:id", validate({ params: idParams }), getRegistrationById);
router.post("/", validate({ body: registrationBody }), createRegistration);
router.put(
  "/:id",
  validate({ params: idParams, body: registrationBody }),
  replaceRegistration
);
router.patch(
  "/:id",
  validate({ params: idParams, body: registrationPatchBody }),
  patchRegistration
);
router.delete("/:id", validate({ params: idParams }), deleteRegistration);

export default router;