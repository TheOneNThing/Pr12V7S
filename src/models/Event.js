import mongoose from "mongoose";
import { EVENT_STATUSES } from "../constants/event.js";

const jsonOptions = {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
};

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    capacity: { type: Number, required: true, min: 1 },
    isOnline: { type: Boolean, default: false },
    status: { type: String, enum: EVENT_STATUSES, default: "planned" },
    tags: { type: [String], default: [] },
    eventDate: { type: Date, required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, toJSON: jsonOptions, toObject: jsonOptions }
);

export const Event = mongoose.model("Event", eventSchema);