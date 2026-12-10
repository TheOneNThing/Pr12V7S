import { eventRepository } from "../repositories/eventRepository.js";
import { registrationRepository } from "../repositories/registrationRepository.js";
import { AppError } from "../utils/AppError.js";
import { buildMeta } from "../utils/query.js";

const EVENT_PUT_DEFAULTS = {
  isOnline: false,
  status: "planned",
  tags: [],
};

export const eventService = {
  async list(query) {
    const { page, limit, sort, status, owner, search } = query;
    const { items, total } = await eventRepository.findMany({
      page,
      limit,
      sort,
      status,
      owner,
      search,
    });
    return { items, meta: buildMeta(total, page, limit) };
  },

  async getById(id) {
    const ev = await eventRepository.findById(id);
    if (!ev) {
      throw AppError.notFound(`Подію з id "${id}" не знайдено`);
    }
    return ev;
  },

  async stats() {
    return eventRepository.getStatsByStatus();
  },

  async create(actor, body) {
    return eventRepository.create({
      ...body,
      ownerId: actor.id,
    });
  },

  async replace(id, body) {
    const payload = {
      ...EVENT_PUT_DEFAULTS,
      ...body,
    };
    const updated = await eventRepository.updateById(id, payload);
    if (!updated) {
      throw AppError.notFound(`Подію з id "${id}" не знайдено`);
    }
    return updated;
  },

  async patch(id, body) {
    const updated = await eventRepository.updateById(id, body);
    if (!updated) {
      throw AppError.notFound(`Подію з id "${id}" не знайдено`);
    }
    return updated;
  },

  async remove(id) {
    const exists = await eventRepository.findById(id);
    if (!exists) {
      throw AppError.notFound(`Подію з id "${id}" не знайдено`);
    }

    const regCount = await registrationRepository.countByEventId(id);
    if (regCount > 0) {
      throw AppError.conflict(
        `Подію не видалено: на неї є реєстрації (${regCount})`
      );
    }

    await eventRepository.removeById(id);
  },
};