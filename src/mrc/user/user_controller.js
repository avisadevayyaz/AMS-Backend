// import { generateAccessToken, generateRefreshToken } from '../../config/jwt';
import { generateAccessToken, generateRefreshToken } from "../../config/jwt.js";
import { sendEmail } from "../../config/nodemailer.js";
import otpService from "../../services/otp_service.js";
import emailTemplates from "../../utils/emailTemplates.js";
import { generatePassword } from "../../utils/utils.js";
import Department from "../department/department_model.js";
import Leave from "../leave/leave_model.js";
import Salary from "../salary/salary_model.js";
import CompanySettings from "../setting/company_setting.model.js";
import OTP from "./otp_model.js";
import User from "./user_model.js";
import bcrypt from "bcryptjs";

export const signup = async (req, res) => {
  const {
    name,
    email,
    password,
    gender,
    phone,
    role,
    dateOfBirth = Date.now(),
    departmentId = "68d6786174f3256ba38b24e6",
    attendanceId = -1,
  } = req.body;
  console.log(req.body);
  try {
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, password are required",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User with this email already exists",
      });
    }
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      return res.status(400).json({
        message: "admin already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      password: hashedPassword,
      departmentId: departmentId || null,
      dateOfBirth,
      gender,
      email,
      phone,
      name,
      attendanceId,
      role,
    });

    const accessToken = generateAccessToken(user._id, user.role, user.email);
    const refreshToken = generateRefreshToken(user._id, user.role, user.email);

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      message: "User signed up successfully",
      refreshToken: refreshToken,
      accessToken: accessToken,
      user: userResponse,
      success: true,
    });
  } catch (error) {
    console.error("Error in signup:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// export const addEmployee = async (req, res) => {
//   const {
//     name,
//     role,
//     email,
//     phone,
//     gender,
//     country,
//     address,
//     hireDate,
//     position,
//     dateOfBirth,
//     departmentId,
//     attendanceId,
//     emergencyContact,
//     profileUrl,
//   } = req.body;

//   try {
//     if (!name || !email || !dateOfBirth || !role || !attendanceId) {
//       return res.status(400).json({
//         success: false,
//         message: "Name, email, date of birth, and role are required",
//       });
//     }

//     if (role === "employee" && !departmentId) {
//       return res.status(400).json({
//         success: false,
//         message: "Department is required for employees",
//       });
//     }
//     const existingDepartment=await Department.findById(departmentId);
//     if(existingDepartment){
//       return res.status(400).json({error:"department is not existed"})
//     }
//     const attenId = await User.findOne({ attendanceId });
//     if (attenId) {
//       return res.status(400).json({ error: "attendence id already exist " });
//     }
//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       return res.status(400).json({
//         success: false,
//         message: "User with this email already exists",
//       });
//     }

//     if (phone) {
//       const existingPhone = await User.findOne({ phone });
//       if (existingPhone) {
//         return res.status(400).json({
//           success: false,
//           message: "User with this phone number already exists",
//         });
//       }
//     }

//     const generatedPassword = "12345678";

//     const hashedPassword = await bcrypt.hash(generatedPassword, 12);

//     const userData = {
//       name,
//       role,
//       email,
//       dateOfBirth,
//       attendanceId,
//       country: country || "Pakistan",
//       password: hashedPassword,
//     };

//     if (departmentId) userData.departmentId = departmentId;
//     if (position) userData.position = position;
//     if (hireDate) userData.hireDate = hireDate;
//     if (address) userData.address = address;
//     if (gender) userData.gender = gender;
//     if (phone) userData.phone = phone;
//     if (profileUrl) userData.profileUrl = profileUrl;

//     if (
//       emergencyContact &&
//       (emergencyContact.name ||
//         emergencyContact.relationship ||
//         emergencyContact.phone)
//     ) {
//       userData.emergencyContact = {};
//       if (emergencyContact.name)
//         userData.emergencyContact.name = emergencyContact.name;
//       if (emergencyContact.relationship)
//         userData.emergencyContact.relationship = emergencyContact.relationship;
//       if (emergencyContact.phone)
//         userData.emergencyContact.phone = emergencyContact.phone;
//     }

//     const user = await User.create(userData);

//     try {
//       const emailTemplate = emailTemplates.employeeCredentials(
//         name,
//         email,
//         generatedPassword
//       );

//       const mailOptions = {
//         from: process.env.MAILER_USER,
//         to: email,
//         subject: emailTemplate.subject,
//         html: emailTemplate.html,
//       };

//       await sendEmail(mailOptions);
//     } catch (emailError) {
//       console.error("Error sending email:", emailError);
//     }

//     const userResponse = user.toObject();
//     delete userResponse.password;

//     res.status(201).json({
//       message:
//         "Employee added successfully. Login credentials have been sent to their email.",
//       user: userResponse,
//     });
//   } catch (error) {
//     console.log("error in add Employee...", error);
//     res.status(500).json({
//       message: "Internal server error",
//       error: error.message,
//     });
//   }
// };

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid password",
      });
    }
    const accessToken = generateAccessToken(user._id, user.role, user.email);
    const refreshToken = generateRefreshToken(user._id, user.role, user.email);
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      message: "User logged in successfully",
      refreshToken: refreshToken,
      accessToken: accessToken,
      user: userResponse,
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// export const getAllUsers = async (req, res) => {

//     const { currentPage = 1, limit = 10, search = "", status, sort = [], isSuspended = false } = req.body;

//     try {

//         const query = {
//             role: { $ne: "admin" },
//             status: isSuspended ? "suspended" : { $ne: "suspended" },
//             $or: [
//                 { name: { $regex: search, $options: "i" } },
//                 { email: { $regex: search, $options: "i" } },
//                 { phone: { $regex: search, $options: "i" } },
//                 { role: { $regex: search, $options: "i" } },
//             ]
//         };

//         if (status) {
//             query.status = status
//         }

//         let sortObj = {};
//         if (Array.isArray(sort) && sort.length > 0) {
//             sort.forEach(({ sortField, sortingOrder }) => {
//                 if (sortField) {
//                     sortObj[sortField] = sortingOrder === "asc" ? 1 : -1;
//                 }
//             });
//         } else {
//             sortObj = { hireDate: -1 };
//         }

//         const totalUsers = await User.countDocuments(query);

//         const users = await User.find(query).sort(sortObj).skip((currentPage - 1) * limit).limit(limit).populate('departmentId');
//         const totalPages = Math.ceil(totalUsers / limit);

//         res.status(200).json({
//             success: true,
//             users: users,
//             currentPage: parseInt(currentPage),
//             total: totalUsers,
//             totalPages: totalPages,
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: "Internal server error",
//         });
//     }
// }

export const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id).populate("departmentId");
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    const userResponse = user.toObject();
    delete userResponse.password;

    const salary = await Salary.findOne({ userId: user._id });
    const totalSalary = salary
      ? (salary.basicSalary || 0) +
        ((salary.allowances?.internet || 0) +
          (salary.allowances?.transport || 0) +
          (salary.allowances?.other || 0))
      : 0;

    const companySettings = await CompanySettings.findOne();
    const totalLeavesAllowed =
      companySettings?.companyDetails?.yearlyLeaves || 0;

    const userLeaves = await Leave.find({ userId: user._id });

    const leaveSummary = {
      approved: 0,
      pending: 0,
      rejected: 0,
      cancelled: 0,
      total: 0,
    };

    const leaveTypeSummary = {
      sick: 0,
      casual: 0,
      annual: 0,
      maternity: 0,
      paternity: 0,
      bereavement: 0,
      other: 0,
    };

    userLeaves.forEach((leave) => {
      const days = leave.totalDays || 0;

      switch (leave.status) {
        case "approved":
          leaveSummary.approved += days;
          break;
        case "pending":
          leaveSummary.pending += days;
          break;
        case "rejected":
          leaveSummary.rejected += days;
          break;
        case "cancelled":
          leaveSummary.cancelled += days;
          break;
      }

      leaveSummary.total += days;

      if (leave.leaveType && leaveTypeSummary[leave.leaveType] !== undefined) {
        leaveTypeSummary[leave.leaveType] += days;
      }
    });

    res.status(200).json({
      success: true,
      user: {
        ...userResponse,
        totalSalary,
        totalLeavesAllowed,
        leavesTaken: leaveSummary,
        leavesByType: leaveTypeSummary,
      },
    });
  } catch (error) {
    console.error("getUserById error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// export const updateUser = async (req, res) => {
//   const { id, name, email, phone, profileUrl, status, emergencyContact } =
//     req.body;
//   try {
//     const existingUser = await User.findById(id);
//     if (!existingUser) {
//       return res.status(400).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     if (email && email !== existingUser.email) {
//       const emailExists = await User.findOne({ email, _id: { $ne: id } });
//       if (emailExists) {
//         return res.status(400).json({
//           success: false,
//           message: "User with this email already exists",
//         });
//       }
//     }

//     const user = await User.findByIdAndUpdate(
//       id,
//       { name, email, phone, profileUrl, status, emergencyContact },
//       { new: true }
//     ).populate("departmentId");

//     const userResponse = user.toObject();
//     delete userResponse.password;
//     res.status(200).json({
//       success: true,
//       user: userResponse,
//     });
//   } catch (error) {
//     console.error("Error in updateUser:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

export const resetPassword = async (req, res) => {
  const { email, password } = req.body;
  console.log("req.body", req.body);

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    const isAllowed = await OTP.findOne({ email });
    console.log("isAllowed", isAllowed);

    if (!isAllowed?.isAllowed) {
      console.log("USER NOT ALLOWED...", isAllowed);

      return res.status(400).json({
        success: false,
        message: "User not allowed to reset password",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await User.findByIdAndUpdate(user._id, { password: hashedPassword });

    const deleteOptDoc = await OTP.deleteOne({ email });

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.log("error", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updatePassword = async (req, res) => {
  const { id, oldPassword, newPassword } = req.body;
  try {
    const user = await User.findById(id).select("+password");
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        success: false,
        message: "User has no password set",
      });
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await User.findByIdAndUpdate(id, { password: hashedPassword });

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.log("error", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete users",
      });
    }

    await User.findByIdAndDelete(id);
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteUser:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const sendOTP = async (req, res) => {
  const { email, type = "email_verification" } = req.body;

  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (type === "password_reset" || type === "login_verification") {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: "User with this email does not exist",
        });
      }
    }

    // Send OTP
    const result = await otpService.createAndSendOTP(email, type);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        email: result.email,
        expiresIn: result.expiresIn,
        canResend: result.canResend,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        canResend: result.canResend,
      });
    }
  } catch (error) {
    console.error("Error in sendOTP:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const verifyOTP = async (req, res) => {
  const { email, otp, type = "email_verification" } = req.body;

  try {
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const result = await otpService.verifyOTP(email, otp, type);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        email: result.email,
        isValid: result.isValid,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        isValid: result.isValid,
      });
    }
  } catch (error) {
    console.error("Error in verifyOTP:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const resendOTP = async (req, res) => {
  const { email, type = "email_verification" } = req.body;

  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const result = await otpService.resendOTP(email, type);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        email: result.email,
        expiresIn: result.expiresIn,
        canResend: result.canResend,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        canResend: result.canResend,
      });
    }
  } catch (error) {
    console.error("Error in resendOTP:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// export const getAllUsers = async (req, res) => {
//   const {
//     currentPage = 1,
//     limit = 10,
//     search = "",
//     status,
//     sort = [],
//     isSuspended = false,
//   } = req.body;

//   try {
//     const query = {
//       role: { $ne: "admin" },
//       status: isSuspended ? "suspended" : { $ne: "suspended" },
//       $or: [
//         { name: { $regex: search, $options: "i" } },
//         { email: { $regex: search, $options: "i" } },
//         { phone: { $regex: search, $options: "i" } },
//         { role: { $regex: search, $options: "i" } },
//       ],
//     };

//     if (status) query.status = status;

//     let sortObj = {};
//     if (Array.isArray(sort) && sort.length > 0) {
//       sort.forEach(({ sortField, sortingOrder }) => {
//         if (sortField) {
//           sortObj[sortField] = sortingOrder === "asc" ? 1 : -1;
//         }
//       });
//     } else {
//       sortObj = { hireDate: -1 };
//     }

//     const totalUsers = await User.countDocuments(query);

//     const users = await User.aggregate([
//       { $match: query },

//       {
//         $lookup: {
//           from: "salaries",
//           localField: "_id",
//           foreignField: "userId",
//           as: "salary",
//         },
//       },

//       {
//         $addFields: {
//           salary: { $arrayElemAt: ["$salary", 0] },
//         },
//       },

//       { $sort: sortObj },

//       { $skip: (currentPage - 1) * Number(limit) },
//       { $limit: Number(limit) },
//     ]);

//     const totalPages = Math.ceil(totalUsers / limit);

//     return res.status(200).json({
//       success: true,
//       users,
//       currentPage: Number(currentPage),
//       total: totalUsers,
//       totalPages,
//     });
//   } catch (error) {
//     console.error("Error in getAllUsers:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

export const getAllUsers = async (req, res) => {
  const {
    currentPage = 1,
    limit = 10,
    search = "",
    status,
    sort = [],
    isSuspended = false,
  } = req.body;

  try {
    const query = {
      role: { $ne: "admin" },
      status: isSuspended ? "suspended" : { $ne: "suspended" },
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { role: { $regex: search, $options: "i" } },
      ],
    };

    if (status) query.status = status;

    let sortObj = {};
    if (Array.isArray(sort) && sort.length > 0) {
      sort.forEach(({ sortField, sortingOrder }) => {
        if (sortField) {
          sortObj[sortField] = sortingOrder === "asc" ? 1 : -1;
        }
      });
    } else {
      sortObj = { hireDate: -1 };
    }

    const totalUsers = await User.countDocuments(query);

    const users = await User.aggregate([
      { $match: query },

      // Lookup salary
      {
        $lookup: {
          from: "salaries",
          localField: "_id",
          foreignField: "userId",
          as: "salary",
        },
      },
      { $addFields: { salary: { $arrayElemAt: ["$salary", 0] } } },

      // Lookup department (same structure as your sample)
      {
        $lookup: {
          from: "departments",
          localField: "departmentId",
          foreignField: "_id",
          as: "departmentId",
        },
      },
      { $addFields: { departmentId: { $arrayElemAt: ["$departmentId", 0] } } },

      { $sort: sortObj },
      { $skip: (currentPage - 1) * Number(limit) },
      { $limit: Number(limit) },
    ]);

    const totalPages = Math.ceil(totalUsers / limit);

    return res.status(200).json({
      success: true,
      users,
      currentPage: Number(currentPage),
      total: totalUsers,
      totalPages,
    });
  } catch (error) {
    console.error("Error in getAllUsers:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const userExist = async (req, res) => {
  try {
    let userExists = true;
    const existingUser = await User.find();
    if (existingUser) {
      userExists = false;
    }
    console.log(userExists);
    return res.status(200).json({ check: userExists });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ error: "server error" });
  }
};

export const addEmployee = async (req, res) => {
  const {
    name,
    role,
    email,
    phone,
    gender,
    country,
    address,
    hireDate,
    position,
    dateOfBirth,
    departmentId,
    attendanceId,
    emergencyContact,
    profileUrl,
  } = req.body;

  try {
    if (!name || !email || !dateOfBirth || !role || !attendanceId) {
      return res.status(400).json({
        success: false,
        message: "Name, email, date of birth, and role are required",
      });
    }

    if (role === "employee" && !departmentId) {
      return res.status(400).json({
        success: false,
        message: "Department is required for employees",
      });
    }

    if (departmentId) {
      const existingDepartment = await Department.findById(departmentId);
      if (!existingDepartment) {
        return res.status(400).json({ error: "department is not existed" });
      }
    }

    const attenId = await User.findOne({ attendanceId });
    if (attenId) {
      return res.status(400).json({ error: "attendence id already exist" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    if (phone) {
      const existingPhone = await User.findOne({ phone });
      if (existingPhone) {
        return res.status(400).json({
          success: false,
          message: "User with this phone number already exists",
        });
      }
    }

    const generatedPassword = "12345678";
    const hashedPassword = await bcrypt.hash(generatedPassword, 12);

    const userData = {
      name,
      role,
      email,
      dateOfBirth,
      attendanceId,
      country: country || "Pakistan",
      password: hashedPassword,
    };

    if (departmentId) userData.departmentId = departmentId;
    if (position) userData.position = position;
    if (hireDate) userData.hireDate = hireDate;
    if (address) userData.address = address;
    if (gender) userData.gender = gender;
    if (phone) userData.phone = phone;
    if (profileUrl) userData.profileUrl = profileUrl;

    if (
      emergencyContact &&
      (emergencyContact.name ||
        emergencyContact.relationship ||
        emergencyContact.phone)
    ) {
      userData.emergencyContact = {};
      if (emergencyContact.name)
        userData.emergencyContact.name = emergencyContact.name;
      if (emergencyContact.relationship)
        userData.emergencyContact.relationship = emergencyContact.relationship;
      if (emergencyContact.phone)
        userData.emergencyContact.phone = emergencyContact.phone;
    }

    const user = await User.create(userData);

    try {
      const emailTemplate = emailTemplates.employeeCredentials(
        name,
        email,
        generatedPassword,
      );
      // const mailOptions = {
      //   from: process.env.MAILER_USER,
      //   to: email,
      //   subject: emailTemplate.subject,
      //   html: emailTemplate.html,
      // };

      const mailOptions = {
        from: process.env.MAILER_USER,
        to: [email, process.env.MAILER_USER],
        subject: emailTemplate.subject,
        html: emailTemplate.html,
      };

      await sendEmail(mailOptions);
    } catch (emailError) {
      console.error("Error sending email:", emailError);
    }

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      message:
        "Employee added successfully. Login credentials have been sent to their email.",
      user: userResponse,
    });
  } catch (error) {
    console.log("error in add Employee...", error);
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  const {
    id,
    name,
    email,
    phone,
    profileUrl,
    status,
    emergencyContact,
    remoteMarkattendance,
    defferedCut,
    hireDate,
  } = req.body;

  try {
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    if (email && email !== existingUser.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: id } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "User with this email already exists",
        });
      }
    }

    if (phone && phone !== existingUser.phone) {
      const phoneExists = await User.findOne({ phone, _id: { $ne: id } });
      if (phoneExists) {
        return res.status(400).json({
          success: false,
          message: "User with this phone number already exists",
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      id,
      {
        name,
        email,
        phone,
        profileUrl,
        status,
        emergencyContact,
        remoteMarkattendance,
        defferedCut,
        hireDate, // ✅ now updates correctly
      },
      { new: true, runValidators: true },
    ).populate("departmentId");

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      user: userResponse,
    });
  } catch (error) {
    console.error("Error in updateUser:", error);

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`,
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateRemoteMarkAttendance = async (req, res) => {
  try {
    const { remoteMarkattendance } = req.body;
    console.log(req.body);
    if (typeof remoteMarkattendance !== "boolean") {
      return res.status(400).json({
        message: "Value must be a boolean (true or false)",
      });
    }

    const result = await User.updateMany({}, { remoteMarkattendance });

    return res.status(200).json({
      message: `Remote mark attendance updated for all users to ${remoteMarkattendance}`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Error updating remote mark attendance:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
