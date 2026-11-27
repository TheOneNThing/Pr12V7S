import { eventRepository } from "../repositories/eventRepository.js";
import { registrationRepository } from "../repositories/registrationRepository.js";
import { AppError } from "../utils/AppError.js";

export const eventService = {
  getAll() {
    return eventRepository.readAll();
  },

  async getById(id) {
    const event = await eventRepository.findById(id);
    if (!event) {
      throw new AppError(404, `Подію з id "${id}" не знайдено`);
    }
    return event;
  },

  async getRegistrationsByEventId(eventId) {
    const event = await eventRepository.findById(eventId);
    if (!event) {
      throw new AppError(404, `Подію з id "${eventId}" не знайдено`);
    }
    const registrations = await registrationRepository.readAll();
    return registrations.filter((reg) => reg.eventId === eventId);
  },
};