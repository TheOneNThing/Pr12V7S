import { registrationService } from "../services/registrationService.js";

export async function getRegistrations(req, res) {
  const registrations = await registrationService.getAll();
  res.status(200).json({ data: registrations });
}

export async function getRegistrationById(req, res) {
  const registration = await registrationService.getById(req.params.id);
  res.status(200).json({ data: registration });
}