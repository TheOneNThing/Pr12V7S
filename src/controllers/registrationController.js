import { registrationService } from "../services/registrationService.js";

export async function getRegistrations(req, res) {
  const result = await registrationService.list(req.user, req.validated.query);
  res.status(200).json({ data: result.items, meta: result.meta });
}

export async function getRegistrationById(req, res) {
  const { id } = req.validated.params;
  const reg = await registrationService.getById(req.user, id);
  res.status(200).json({ data: reg });
}

export async function createRegistration(req, res) {
  const reg = await registrationService.create(req.user, req.validated.body);
  res.status(201).location(`${req.baseUrl}/${reg.id}`).json({ data: reg });
}

export async function replaceRegistration(req, res) {
  const { id } = req.validated.params;
  const reg = await registrationService.replace(req.user, id, req.validated.body);
  res.status(200).json({ data: reg });
}

export async function patchRegistration(req, res) {
  const { id } = req.validated.params;
  const reg = await registrationService.patch(req.user, id, req.validated.body);
  res.status(200).json({ data: reg });
}

export async function deleteRegistration(req, res) {
  const { id } = req.validated.params;
  await registrationService.remove(req.user, id);
  res.status(204).end();
}