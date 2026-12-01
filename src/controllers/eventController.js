import { eventService } from "../services/eventService.js";

export async function getEvents(req, res) {
  const events = await eventService.getAll();
  res.status(200).json({ data: events });
}

export async function getEventStats(req, res) {
  const stats = await eventService.getStats();
  res.status(200).json({ data: stats });
}

export async function getEventById(req, res) {
  const event = await eventService.getById(req.params.id);
  res.status(200).json({ data: event });
}

export async function getEventRegistrations(req, res) {
  const registrations = await eventService.getRegistrationsByEventId(req.params.id);
  res.status(200).json({ data: registrations });
}