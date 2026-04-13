import mongoose from "mongoose";

const poolBonusHistorySchema = new mongoose.Schema(
  {
    month: Number,
    year: Number,
    amountDeducted: Number,
    amountReturn: Number,
    bonusGenerated: {
      type: Boolean,
      default: false,       
    },
  },
  { timestamps: true }
);

const poolBonusSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    totalFivePercent: {
      type: Number,
      default: 0,
    },
    totalTenPercent: {
      type: Number,
      default: 0,
    },
    totalReturnAmount: {
      type: Number,
      default: 0,
    },
    history: [poolBonusHistorySchema], 
     status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending", 
    },
  },
  { timestamps: true }
);

const PoolBonus = mongoose.model("PoolBonus", poolBonusSchema);
export default PoolBonus;
