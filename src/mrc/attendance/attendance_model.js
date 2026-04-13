import mongoose from "mongoose";

const AttendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
    },

    day: {
      type: String,
      required: true,
    },

    checkIn: { type: String, default: null },
    checkOut: { type: String, default: null },
    breakIn: { type: String, default: null },
    breakOut: { type: String, default: null },

    tempBreaks: [
      {
        breakIn: { type: String },
        breakOut: { type: String },
        duration: { type: Number },
      },
    ],
actionIndex: {
  type: Number,
  default: 0
}
,
    totalHours: { type: Number, default: 0 },
    workingHours: { type: Number, default: 0 },
    isManual: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["Present", "Absent", "Leave", "Late", "Half-Day", "Weekend", "Holiday"],
      default: "Present",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Attendance", AttendanceSchema);
