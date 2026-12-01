import mongoose from "mongoose";
import { Registration } from "../models/Registration.js";

const EVENT_FIELDS = "title eventDate status isOnline";
const isValidId = (id) => mongoose.isObjectIdOrHexString(id);

export const registrationRepository = {
  async readAll() {
    return Registration.find()
      .populate("eventId", EVENT_FIELDS)
      .sort({ createdAt: -1 });
  },

  async findById(id) {
    if (!isValidId(id)) return null;
    return Registration.findById(id).populate("eventId", EVENT_FIELDS);
  },

  async findByEventId(eventId) {
    if (!isValidId(eventId)) return [];
    return Registration.find({ eventId })
      .populate("eventId", EVENT_FIELDS)
      .sort({ createdAt: -1 });
  },

  async create(data) {
    return Registration.create(data);
  },

  async update(id, changes) {
    if (!isValidId(id)) return null;
    return Registration.findByIdAndUpdate(id, changes, {
      returnDocument: "after",
      runValidators: true,
    });
  },

  async remove(id) {
    if (!isValidId(id)) return false;
    const deleted = await Registration.findByIdAndDelete(id);
    return deleted !== null;
  },
};