import mongoose from "mongoose";

const companySettingsSchema = new mongoose.Schema(
  {
    companyDetails: {
      companyName: {
        required: true,
        type: String,
        trim: true,
      },
      companyLogo: {
        type: String,
        trim: true,
      },
      defferedCut: {
        type: Number,
        default: 5,
      },
      yearlyLeaves: {
        type: Number,
        default: 5,
      },
      DefferedDuration: {
        type: Number,
        default: 18,
      },
    },
    workingHours: {
      startTime: {
        default: "10:30",
        required: true,
        type: String,
      },
      endTime: {
        default: "19:30",
        required: true,
        type: String,
      },
      workingDays: {
        enum: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ],
        default: ["monday", "tuesday", "wednesday", "thursday", "friday"],
        type: [String],
      },
      lunchBreak: {
        startTime: {
          default: "13:00",
          type: String,
        },
        endTime: {
          default: "14:00",
          type: String,
        },
      },
    },
    leavePolicy: {
    
      sickLeave: {
        type: Number,
        default: 12,
        min: 0,
      },
      casualLeave: {
        type: Number,
        default: 12,
        min: 0,
      },
    },
    attendancePolicy: {
      lateThreshold: {
        type: Number,
        default: 15,
        min: 0,
      },
      halfDayThreshold: {
        type: Number,
        default: 4,
        min: 0,
      },
      overtimeEnabled: {
        type: Boolean,
        default: true,
      },
      overtimeRate: {
        type: Number,
        default: 1.5,
        min: 1,
      },
    },
    loanPolicy: {
      maxLoanAmount: {
        default: 500000,
        type: Number,
        min: 0,
      },
      maxRepaymentPeriod: {
        type: Number,
        default: 60,
        min: 1,
      },
      interestRate: {
        type: Number,
        default: 0,
        max: 100,
        min: 0,
      },
    },
    notificationSettings: {
      emailNotifications: {
        type: Boolean,
        default: true,
      },
      leaveRequestNotification: {
        type: Boolean,
        default: true,
      },
      loanRequestNotification: {
        type: Boolean,
        default: true,
      },
      attendanceReminder: {
        type: Boolean,
        default: true,
      },
      birthdayNotification: {
        type: Boolean,
        default: true,
      },
    },
    systemSettings: {
      autoMarkAbsent: {
        type: Boolean,
        default: true,
      },
      autoMarkTime: {
        type: String,
        default: "19:30",
      },
      allowBackdatedAttendance: {
        type: Boolean,
        default: false,
      },
      maxBackdatedDays: {
        type: Number,
        default: 3,
        min: 0,
      },
      allowFutureAttendance: {
        type: Boolean,
        default: false,
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const CompanySettings = mongoose.model(
  "CompanySettings",
  companySettingsSchema
);

export default CompanySettings;
