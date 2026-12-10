import { Registration } from "../models/Registration.js";
import { escapeRegex } from "../utils/query.js";

export const registrationRepository = {
  async findMany({ page, limit, sort, status, eventId, userId, search }) {
    const filter = {};
    if (status) filter.status = status;
    if (eventId) filter.eventId = eventId;
    if (userId) filter.userId = userId;
    if (search) {
      const rx = { $regex: escapeRegex(search), $options: "i" };
      filter.$or = [{ participantName: rx }, { participantEmail: rx }, { ticketCode: rx }];
    }

    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortDir = sort.startsWith("-") ? -1 : 1;
    const sortObj = { [sortField]: sortDir, _id: 1 };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Registration.find(filter)
        .populate("eventId", "title eventDate status")
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Registration.countDocuments(filter),
    ]);

    return { items, total };
  },

  findById(id) {
    return Registration.findById(id).populate("eventId", "title eventDate status");
  },

  create(data) {
    return Registration.create(data);
  },

  updateById(id, changes) {
    return Registration.findByIdAndUpdate(id, changes, {
      returnDocument: "after",
      runValidators: true,
    }).populate("eventId", "title eventDate status");
  },

  async removeById(id) {
    const deleted = await Registration.findByIdAndDelete(id);
    return deleted !== null;
  },

  countByEventId(eventId) {
    return Registration.countDocuments({ eventId });
  },

  async sumTicketsByUserId(userId) {
    const rows = await Registration.find({ userId }).select("ticketsCount");
    return rows.reduce((sum, item) => sum + (Number(item.ticketsCount) || 1), 0);
  },
};