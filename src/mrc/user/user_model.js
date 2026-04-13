import mongoose from "mongoose";

const emailValidator = {
  validator: (value) => {
    const re =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z]{2,})+$/;
    return re.test(value);
  },
  message: "Please enter a valid email",
};

const phoneValidator = {
  validator: (value) => {
    const re = /^[0-9]{11}$/;
    return re.test(value);
  },
  message: "Please enter a valid 11-digit phone number",
};

const dateOfBirthValidator = {
  validator: (value) => {
    return value <= new Date();
  },
  message: "Date of birth cannot be in the future",
};

const userSchema = new mongoose.Schema(
  {
    name: {
      required: true,
      maxlength: 100,
      type: String,
    },
    email: {
      validate: emailValidator,
      lowercase: true,
      required: true,
      type: String,
      unique: true,
    },
    password: {
      required: true,
      maxlength: 128,
      type: String,
      minlength: 8,

      select: false,
    },
    attendanceId: {
      type: Number,
      unique: true,
    },
    gender: {
      type: String,
      enum: {
        values: ["male", "female", "other"],
        message: "Invalid gender",
      },
      trim: true,
    },
    dateOfBirth: {
      validate: dateOfBirthValidator,
      required: true,
      type: Date,
    },
    phone: {
      validate: phoneValidator,
      type: String,
      unique: true,
      trim: true,
    },
    role: {
      enum: {
        values: ["admin", "employee", "hr"],
        message: "Invalid role",
      },
      default: "employee",
      required: true,
      type: String,
      trim: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: function () {
        return this.role === "employee";
      },
    },
    position: {
      maxlength: 100,
      type: String,
      trim: true,
    },
    remoteMarkattendance: {
      type: Boolean,
      default: false,
    },
    status: {
      enum: {
        values: ["active", "inactive", "suspended"],
        message: "Invalid status",
      },
      default: "active",
      required: true,
      type: String,
    },
    hireDate: {
      type: Date,
      default: Date.now,
    },

    address: {
      type: String,
      trim: true,
    },
    country: {
      default: "Pakistan",
      type: String,
      trim: true,
    },
    emergencyContact: {
      name: {
        type: String,
        trim: true,
      },
      relationship: {
        type: String,
        trim: true,
      },
      phone: {
        type: String,
        trim: true,
      },
    },
    profileUrl: {
      type: String,
      trim: true,
    },
    lastLogin: {
      type: Date,
    },
    defferedCut: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ email: 1, departmentId: 1, role: 1, status: 1 });

const User = mongoose.model("User", userSchema);

export default User;
