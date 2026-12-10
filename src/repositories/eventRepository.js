import { Event } from "../models/Event.js";
import { escapeRegex } from "../utils/query.js";

export const eventRepository = {
  async findMany({ page, limit, sort, status, owner, search }) {
    const filter = {};
    if (status) filter.status = status;
    if (owner) filter.ownerId = owner;
    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: "i" };
    }

    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortDir = sort.startsWith("-") ? -1 : 1;
    const sortObj = { [sortField]: sortDir, _id: 1 };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Event.find(filter).sort(sortObj).skip(skip).limit(limit),
      Event.countDocuments(filter),
    ]);

    return { items, total };
  },

  findById(id) {
    return Event.findById(id);
  },

  create(data) {
    return Event.create(data);
  },

  updateById(id, changes) {
    return Event.findByIdAndUpdate(id, changes, {
      returnDocument: "after",
      runValidators: true,
    });
  },

  async removeById(id) {
    const deleted = await Event.findByIdAndDelete(id);
    return deleted !== null;
  },

  getStatsByStatus() {
    return Event.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $project: { _id: 0, status: "$_id", count: 1 } },
    ]);
  },
};