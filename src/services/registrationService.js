import { config } from "../config/index.js";
import { eventRepository } from "../repositories/eventRepository.js";
import { registrationRepository } from "../repositories/registrationRepository.js";
import { AppError } from "../utils/AppError.js";
import { isAdmin } from "../utils/access.js";
import { buildMeta } from "../utils/query.js";

const REG_PUT_DEFAULTS = {
  ticketsCount: 1,
  status: "pending",
  ticketCode: null,
};

function assertOwnsRegistration(actor, registration) {
  if (isAdmin(actor)) return;
  const owner = registration.userId?.toString();
  if (!owner || owner !== String(actor.id)) {
    throw AppError.forbidden("Доступ до чужої реєстрації заборонено");
  }
}

async function assertEventExists(eventId) {
  const ev = await eventRepository.findById(eventId);
  if (!ev) {
    throw AppError.badRequest("Подію (eventId) не знайдено");
  }
  return ev;
}

async function assertTicketsLimit(targetUserId, nextTicketsCount, excludeRegistrationId = null) {
  let currentTotal = await registrationRepository.sumTicketsByUserId(targetUserId);
  if (excludeRegistrationId) {
    const prev = await registrationRepository.findById(excludeRegistrationId);
    if (prev && String(prev.userId) === String(targetUserId)) {
      currentTotal = Math.max(0, currentTotal - (Number(prev.ticketsCount) || 1));
    }
  }

  if (currentTotal + nextTicketsCount > config.maxTicketsPerUser) {
    throw AppError.badRequest(
      `Перевищено ліміт квитків на користувача (${config.maxTicketsPerUser})`
    );
  }
}

export const registrationService = {
  async list(actor, query) {
    const { page, limit, sort, status, eventId, search } = query;
    const effectiveUserId = isAdmin(actor) ? undefined : actor.id;

    const { items, total } = await registrationRepository.findMany({
      page,
      limit,
      sort,
      status,
      eventId,
      userId: effectiveUserId,
      search,
    });

    return { items, meta: buildMeta(total, page, limit) };
  },

  async listByEvent(actor, eventId, query) {
    const ev = await eventRepository.findById(eventId);
    if (!ev) {
      throw AppError.notFound(`Подію з id "${eventId}" не знайдено`);
    }

    const { page, limit, sort, status, search } = query;
    const effectiveUserId = isAdmin(actor) ? undefined : actor.id;

    const { items, total } = await registrationRepository.findMany({
      page,
      limit,
      sort,
      status,
      eventId,
      userId: effectiveUserId,
      search,
    });

    return { items, meta: buildMeta(total, page, limit) };
  },

  async getById(actor, id) {
    const reg = await registrationRepository.findById(id);
    if (!reg) {
      throw AppError.notFound(`Реєстрацію з id "${id}" не знайдено`);
    }
    assertOwnsRegistration(actor, reg);
    return reg;
  },

  async create(actor, body) {
    await assertEventExists(body.eventId);

    if (!isAdmin(actor) && body.userId && String(body.userId) !== String(actor.id)) {
      throw AppError.forbidden("Створювати реєстрацію можна лише для себе");
    }

    const targetUserId = isAdmin(actor) && body.userId ? body.userId : actor.id;
    const ticketsCount = body.ticketsCount ?? REG_PUT_DEFAULTS.ticketsCount;

    await assertTicketsLimit(targetUserId, ticketsCount);

    return registrationRepository.create({
      ...body,
      ticketsCount,
      userId: targetUserId,
    });
  },

  async replace(actor, id, body) {
    const existing = await registrationRepository.findById(id);
    if (!existing) {
      throw AppError.notFound(`Реєстрацію з id "${id}" не знайдено`);
    }
    assertOwnsRegistration(actor, existing);

    await assertEventExists(body.eventId);

    if (!isAdmin(actor) && body.userId && String(body.userId) !== String(actor.id)) {
      throw AppError.forbidden("Вказувати іншого користувача заборонено");
    }

    const targetUserId = isAdmin(actor) && body.userId ? body.userId : existing.userId.toString();
    const payload = {
      ...REG_PUT_DEFAULTS,
      ...body,
      userId: targetUserId,
    };

    await assertTicketsLimit(targetUserId, payload.ticketsCount, existing.id);

    const updated = await registrationRepository.updateById(id, payload);
    if (!updated) {
      throw AppError.notFound(`Реєстрацію з id "${id}" не знайдено`);
    }
    return updated;
  },

  async patch(actor, id, body) {
    const existing = await registrationRepository.findById(id);
    if (!existing) {
      throw AppError.notFound(`Реєстрацію з id "${id}" не знайдено`);
    }
    assertOwnsRegistration(actor, existing);

    if (body.eventId !== undefined) {
      await assertEventExists(body.eventId);
    }

    if (!isAdmin(actor) && body.userId !== undefined && String(body.userId) !== String(actor.id)) {
      throw AppError.forbidden("Змінювати власника реєстрації заборонено");
    }

    const targetUserId = body.userId ?? existing.userId.toString();
    const nextTickets = body.ticketsCount ?? existing.ticketsCount;
    await assertTicketsLimit(targetUserId, nextTickets, existing.id);

    const updated = await registrationRepository.updateById(id, body);
    if (!updated) {
      throw AppError.notFound(`Реєстрацію з id "${id}" не знайдено`);
    }
    return updated;
  },

  async remove(actor, id) {
    const existing = await registrationRepository.findById(id);
    if (!existing) {
      throw AppError.notFound(`Реєстрацію з id "${id}" не знайдено`);
    }
    assertOwnsRegistration(actor, existing);

    await registrationRepository.removeById(id);
  },
};