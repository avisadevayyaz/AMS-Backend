import mongoose from "mongoose";

const defferedSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    amountDeducted: {
      type: Number,
      required: true,
    },
    bonusGenerated: {  
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const DefferedCut = mongoose.model("DefferedCut", defferedSchema);
export default DefferedCut;
