import mongoose from "mongoose";
import { jsonOptions } from "./jsonOptions.js";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 3,
      maxlength: 140,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["planned", "ongoing", "completed"],
      default: "planned",
    },
    tags: {
      type: [String],
      default: [],
    },
    eventDate: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true, toJSON: jsonOptions }
);

eventSchema.virtual("isUpcoming").get(function () {
  if (!this.eventDate || this.status === "completed") return false;
  return this.eventDate > new Date();
});

export const Event = mongoose.model("Event", eventSchema);