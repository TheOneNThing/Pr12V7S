import { registrationRepository } from "../repositories/registrationRepository.js";
import { AppError } from "../utils/AppError.js";

export const registrationService = {
  getAll() {
    return registrationRepository.readAll();
  },

  async getById(id) {
    const registration = await registrationRepository.findById(id);
    if (!registration) {
      throw new AppError(404, `Реєстрацію з id "${id}" не знайдено`);
    }
    return registration;
  },
};