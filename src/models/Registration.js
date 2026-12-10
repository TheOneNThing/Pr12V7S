import mongoose from "mongoose";
import { REGISTRATION_STATUSES } from "../constants/registration.js";

const jsonOptions = {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
};

const registrationSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    participantName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    participantEmail: { type: String, required: true, trim: true, lowercase: true },
    ticketsCount: { type: Number, required: true, min: 1, max: 10, default: 1 },
    status: { type: String, enum: REGISTRATION_STATUSES, default: "pending" },
    ticketCode: { type: String, trim: true, default: null },
  },
  { timestamps: true, toJSON: jsonOptions, toObject: jsonOptions }
);

export const Registration = mongoose.model("Registration", registrationSchema);