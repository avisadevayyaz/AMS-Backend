import mongoose from "mongoose";

const LoanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    loanType: {
        enum: {
            values: ["personal", "business", "home", "car", "education", "other"],
            message: "Invalid loan type"
        },
        type: String,
        required: true,
    },
    amount: {
        required: true,
        max: 500000, 
        type: Number,
        min: 1000,
    },
    reason: {
        maxlength: 1000,
        required: true,
        type: String,
        trim: true,
    },
    status: {
        type: String,
        enum: {
            values: ["pending", "approved", "rejected", "cancelled"],
            message: "Invalid status"
        },
        default: "pending",
        required: true,
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    reviewedAt: {
        type: Date,
    },
    reviewNotes: {
        maxlength: 500,
        type: String,
        trim: true,
    },
    approvedAmount: {
        type: Number,
        min: 0,
    },
    repaymentPeriod: {
        type: Number,
        default: 12,
        max: 60,
        min: 1,
    },
    monthlyInstallment: {
        type: Number,
        min: 0,
    },
    startDate: {
        type: Date,
    },
    endDate: {
        type: Date,
    },
  
}, { 
    timestamps: true,
});


const Loan = mongoose.model("Loan", LoanSchema);

export default Loan;