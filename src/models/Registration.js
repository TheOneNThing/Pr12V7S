import mongoose from "mongoose";
import { jsonOptions } from "./jsonOptions.js";
import "./Event.js";

const registrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    participantName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    participantEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    ticketsCount: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      default: 1,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true, toJSON: jsonOptions }
);

registrationSchema.index({ eventId: 1, status: 1 });

registrationSchema.virtual("isActive").get(function () {
  return this.status !== "cancelled";
});

export const Registration = mongoose.model("Registration", registrationSchema);