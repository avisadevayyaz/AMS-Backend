import mongoose from "mongoose";

const salaryIncrementSchema = new mongoose.Schema(
  {
    salaryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Salary",
      required: true,
    },
    amount: { type: Number, required: true },
    oldSalaryWithAllowances: { type: Number, required: true },
    newSalaryWithAllowances: { type: Number, required: true },

    percentage: { type: Number },
  
    effectiveMonth: { type: Number, required: true },
    effectiveYear: { type: Number, required: true },
  },
  { timestamps: true }
);

const SalaryIncrement = mongoose.model(
  "SalaryIncrement",
  salaryIncrementSchema
);
export default SalaryIncrement;
