import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    basicSalary: { type: Number, required: true, min: 0 },
    attendanceSummary: {
      presentDays: { type: Number, default: 0 },
      absentDays: { type: Number, default: 0 },
      leavesTaken: { type: Number, default: 0 },
      halfDays: { type: Number, default: 0 },
      lateCount: { type: Number, default: 0 },
    },
    adminApprovalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    hrApprovalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    allowedMonthlyLeaves: { type: Number, default: 1 },
    perDaySalary: { type: Number, required: true, min: 0 },
    // totalDeductions: { type: Number, default: 0 },
    deductions: {
      absentDeduction: { type: Number, default: 0 },
      halfDayDeduction: { type: Number, default: 0 },
      lateDeduction: { type: Number, default: 0 },
      deferredCut: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
      lessWorkingHoursDeduction:{ type: Number, default: 0 },
    },

    grossSalary: { type: Number, required: true },
    netSalary: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "paid"],
      default: "pending",
    },
    processedAt: { type: Date, default: Date.now },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    bankInfo: {
      bankName: { type: String, trim: true },
      accountNumber: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

payrollSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

const Payroll = mongoose.model("Payroll", payrollSchema);

export default Payroll;
