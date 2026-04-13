import mongoose from "mongoose";

const taskItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    startTime: { type: Date },
    endTime: { type: Date },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
  },
  { _id: false }
);

const dailyTaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: String, 
      required: true,
    },

    tasks: {
      type: [taskItemSchema],
      default: [],
         required: true,
    },

    notes: { type: String },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    approvalRemarks: { type: String },
  },
  { timestamps: true }
);

export const DailyTask = mongoose.model("DailyTask", dailyTaskSchema);
