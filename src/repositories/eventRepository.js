import mongoose from "mongoose";
import { Event } from "../models/Event.js";

const isValidId = (id) => mongoose.isObjectIdOrHexString(id);

export const eventRepository = {
  async readAll() {
    return Event.find().sort({ createdAt: -1 });
  },

  async findById(id) {
    if (!isValidId(id)) return null;
    return Event.findById(id);
  },

  async create(data) {
    return Event.create(data);
  },

  async update(id, changes) {
    if (!isValidId(id)) return null;
    return Event.findByIdAndUpdate(id, changes, {
      returnDocument: "after",
      runValidators: true,
    });
  },

  async remove(id) {
    if (!isValidId(id)) return false;
    const deleted = await Event.findByIdAndDelete(id);
    return deleted !== null;
  },

  async countByStatus() {
    return Event.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, status: "$_id", count: 1 } },
    ]);
  },
};