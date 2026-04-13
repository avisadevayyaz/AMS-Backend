import mongoose from 'mongoose';

const paymentRequestSchema = new mongoose.Schema({
    loanId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Loan',
    },
    installmentMonth: {
        type: Number,
        required: true,
        min: 1,
    },
    amount: {
        type: Number,
        required: true,
        min: 0,
    },
    paymentMethod: {
        type: String,
        enum: {
            values: ['jazzcash', 'easypaisa', 'bank', 'cash'],
            message: 'Invalid payment method'
        },
        required: true,
    },
    transactionId: {
        type: String,
        trim: true,
    },
    paymentDate: {
        type: Date,
        required: true,
    },
    screenshot: {
        type: String,
        trim: true,
    },
    notes: {
        maxlength: 500,
        type: String,
        trim: true,
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'approved', 'rejected'],
            message: 'Invalid status'
        },
        default: 'pending',
        required: true,
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    submittedAt: {
        default: Date.now,
        type: Date,
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    reviewedAt: {
        type: Date,
    },
    reviewNotes: {
        maxlength: 500,
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});


const PaymentRequest = mongoose.model('PaymentRequest', paymentRequestSchema);

export default PaymentRequest;