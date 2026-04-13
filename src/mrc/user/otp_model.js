import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    otp: {
      type: String,
      required: true,
      length: 6,
    },
    type: {
      type: String,
      required: true,
      enum: ["email_verification", "password_reset", "login_verification"],
      default: "email_verification",
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
    isAllowed: {
      type: Boolean,
      default: false,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // Auto-delete expired documents
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Index for efficient queries
otpSchema.index({ email: 1, type: 1, isUsed: 1 });
otpSchema.index({ email: 1, otp: 1, type: 1 });

// Method to check if OTP is expired
otpSchema.methods.isExpired = function () {
  return new Date() > this.expiresAt;
};

// Method to mark OTP as used
otpSchema.methods.markAsUsed = function () {
  this.isUsed = true;
  this.usedAt = new Date();
  return this.save();
};

// Method to increment attempts
otpSchema.methods.incrementAttempts = function () {
  this.attempts += 1;
  return this.save();
};

// Static method to find active OTP
otpSchema.statics.findActiveOTP = function (email, type) {
  return this.findOne({
    email,
    type,
    isUsed: false,
    expiresAt: { $gt: new Date() },
  });
};

// Static method to cleanup expired OTPs
otpSchema.statics.cleanupExpired = function () {
  return this.deleteMany({
    expiresAt: { $lt: new Date() },
  });
};

// Pre-save middleware to validate OTP format
otpSchema.pre("save", function (next) {
  if (this.otp && this.otp.length !== 4) {
    return next(new Error("OTP must be exactly 4 digits"));
  }
  next();
});

// Pre-save middleware to set expiration if not provided
otpSchema.pre("save", function (next) {
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  }
  next();
});

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;
