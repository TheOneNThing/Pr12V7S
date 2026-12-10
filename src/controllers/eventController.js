import { eventService } from "../services/eventService.js";
import { registrationService } from "../services/registrationService.js";

export async function getEvents(req, res) {
  const result = await eventService.list(req.validated.query);
  res.status(200).json({ data: result.items, meta: result.meta });
}

export async function getEventStats(_req, res) {
  const stats = await eventService.stats();
  res.status(200).json({ data: stats });
}

export async function getEventById(req, res) {
  const ev = await eventService.getById(req.validated.params.id);
  res.status(200).json({ data: ev });
}

export async function getEventRegistrations(req, res) {
  const { id } = req.validated.params;
  const result = await registrationService.listByEvent(req.user, id, req.validated.query);
  res.status(200).json({ data: result.items, meta: result.meta });
}

export async function createEvent(req, res) {
  const ev = await eventService.create(req.user, req.validated.body);
  res.status(201).location(`${req.baseUrl}/${ev.id}`).json({ data: ev });
}

export async function replaceEvent(req, res) {
  const { id } = req.validated.params;
  const ev = await eventService.replace(id, req.validated.body);
  res.status(200).json({ data: ev });
}

export async function patchEvent(req, res) {
  const { id } = req.validated.params;
  const ev = await eventService.patch(id, req.validated.body);
  res.status(200).json({ data: ev });
}

export async function deleteEvent(req, res) {
  const { id } = req.validated.params;
  await eventService.remove(id);
  res.status(204).end();
}