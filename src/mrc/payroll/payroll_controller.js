import Attendance from "../attendance/attendance_model.js";
import Bank from "../bankDetails/bank_model.js";
import DefferedCut from "../deferredBenefits/deffered_benefits_model.js";
import Holiday from "../holiday/holiday_model.js";
import Salary from "../salary/salary_model.js";
import CompanySettings from "../setting/company_setting.model.js";
import User from "../user/user_model.js";
import emailTemplates from "../../utils/emailTemplates.js";
import { sendEmail } from "../../config/nodemailer.js";
import Payroll from "./payroll_model.js";

// export const getPayrolls = async (req, res) => {
//   try {
//     let { page = 1, limit = 10, month, year, status, search } = req.body;

//     page = parseInt(page);
//     limit = parseInt(limit);

//     const filter = {};

//     if (month) filter.month = parseInt(month);
//     if (year) filter.year = parseInt(year);
//     if (status) filter.status = status;

//     let userIds = [];
//     if (search) {
//       const users = await User.find({
//         name: { $regex: search, $options: "i" },
//       }).select("_id");

//       userIds = users.map((u) => u._id);
//       filter.userId = { $in: userIds };
//     }

//     const total = await Payroll.countDocuments(filter);

//     const payrolls = await Payroll.find(filter)
//       .populate("userId", "name email salary profileUrl")
//       .skip((page - 1) * limit)
//       .limit(limit)
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       data: payrolls,
//       pagination: {
//         total,
//         page,
//         limit,
//         totalPages: Math.ceil(total / limit),
//       },
//     });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ success: false, message: err.message });
//   }
// };

export const getPayrolls = async (req, res) => {
  try {
    let { page = 1, limit = 10, month, year, status, search } = req.body;

    page = parseInt(page);
    limit = parseInt(limit);

    const filter = {};

    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (status) filter.status = status;

    let userFilter = { status: { $ne: "suspended" } };

    if (search) {
      userFilter.name = { $regex: search, $options: "i" };
    }

    const users = await User.find(userFilter).select("_id");
    const userIds = users.map((u) => u._id);

    filter.userId = { $in: userIds };

    const total = await Payroll.countDocuments(filter);

    const payrolls = await Payroll.find(filter)
      .populate("userId", "name email salary profileUrl status")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      data: payrolls,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getPayrollById = async (req, res) => {
  try {
    const { payrollId } = req.params;
    console.log(payrollId);
    const payroll = await Payroll.findById(payrollId).populate(
      "userId",
      "name email salary"
    );
    console.log(payroll);

    if (!payroll)
      return res
        .status(404)
        .json({ success: false, message: "Payroll not found" });

    return res.status(200).json({ success: true, data: payroll });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};


export const deletePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndDelete(req.params.id);

    if (!payroll)
      return res
        .status(404)
        .json({ success: false, message: "Payroll not found" });

    const deletedDeferred = await DefferedCut.deleteMany({
      userId: payroll.userId,
      month: payroll.month,
      year: payroll.year,
    });

    console.log(
      `✅ Deleted payroll and ${deletedDeferred.deletedCount} deferred cut record(s) for user ${payroll.userId}`
    );

    return res.status(200).json({
      success: true,
      message: "Payroll and related deferred cut deleted successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};


export const getMyPayrolls = async (req, res) => {
  try {
    const { userId } = req.user;

    const { month, year, status } = req.body;
    console.log(req.body);
    const filter = { userId };

    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (status) filter.status = status;

    const payrolls = await Payroll.find(filter).sort({ createdAt: -1 });
    console.log(payrolls);
    return res.status(200).json({
      data: payrolls,
    });
  } catch (err) {
    console.error("Error getting employee payrolls:", err);
    return res.status(500).json({
      message: err.message,
    });
  }
};


export const updatePayroll = async (req, res) => {
  try {
    const { action, payrollId } = req.body;
    const userRole = req.user?.role;
    const userId = req.user?.userId;

    if (!["admin", "hr"].includes(userRole)) {
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized role" });
    }

    const payroll = await Payroll.findById(payrollId);
    if (!payroll) {
      return res
        .status(404)
        .json({ success: false, message: "Payroll not found" });
    }

    if (action === "approved") {
      if (userRole === "hr") {
        payroll.hrApprovalStatus = "approved";
        payroll.processedBy = userId;
        payroll.processedAt = new Date();
      }

      if (userRole === "admin") {
        payroll.adminApprovalStatus = "approved";
        payroll.approvedBy = userId;
        payroll.approvedAt = new Date();

        payroll.hrApprovalStatus = "approved";
        payroll.processedBy = userId;
        payroll.processedAt = new Date();
      }
    }

    if (action === "rejected") {
      if (userRole === "hr") payroll.hrApprovalStatus = "rejected";
      if (userRole === "admin") payroll.adminApprovalStatus = "rejected";
    }

    // ✅ Determine final payroll status
    if (
      payroll.hrApprovalStatus === "approved" &&
      payroll.adminApprovalStatus === "approved"
    ) {
      payroll.status = "approved";
    } else if (
      payroll.hrApprovalStatus === "rejected" ||
      payroll.adminApprovalStatus === "rejected"
    ) {
      payroll.status = "rejected";
    } else {
      payroll.status = "pending";
    }

    await payroll.save();

    const user = await User.findById(payroll.userId);
    const companySettings = await CompanySettings.findOne();
    const deferredPercentage = companySettings?.defferedCut || 5;

    // ✅ Create DefferedCut document only if payroll is approved
    if (payroll.status === "approved" && user?.defferedCut) {
      const existingDeferred = await DefferedCut.findOne({
        userId: user._id,
        month: payroll.month,
        year: payroll.year,
      });

      if (!existingDeferred) {
        await DefferedCut.create({
          userId: user._id,
          month: payroll.month,
          year: payroll.year,
          amountDeducted: Math.floor(
            (payroll.grossSalary * deferredPercentage) / 100
          ),
        });
        console.log(
          `✅ DefferedCut document created for user ${user.name} (${user._id})`
        );
      }
    }

    // ✅ Send salary email if approved
    if (payroll.status === "approved") {
      const emailTemplate = emailTemplates.salaryNotificationEmail(
        user.name,
        payroll
      );

      const mailOptions = {
        from: process.env.MAILER_USER,
        to: [user.email, process.env.MAILER_USER],
        subject: emailTemplate.subject,
        html: emailTemplate.html,
      };

      console.log("📧 Preparing salary email for:", user.email);

      try {
        await sendEmail(mailOptions);
        console.log("✅ Salary email sent successfully");
      } catch (emailError) {
        console.error("❌ Error sending salary email:", emailError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Payroll updated successfully",
      data: payroll,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};


// payroll code,with cutting of salary if employee is not giving atleast 7:30 working hours
// export const generatePayrollForEmployee = async (req, res) => {
//   try {
//     const { employeeId, month, year } = req.body;

//     if (!employeeId || !month || !year)
//       return res.status(400).json({
//         message: "employeeId, month, year required",
//       });

//     const user = await User.findById(employeeId);
//     if (!user)
//       return res.status(404).json({ success: false, message: "User not found" });

//     const hireDate = new Date(user.hireDate);
//     const payrollMonthEnd = new Date(year, month, 0);

//     if (payrollMonthEnd < new Date(hireDate.getFullYear(), hireDate.getMonth(), 1))
//       return res.status(400).json({
//         success: false,
//         message: "Employee joined after this month",
//       });

//     const existingPayroll = await Payroll.findOne({ userId: employeeId, month, year });
//     if (existingPayroll)
//       return res.status(400).json({ success: false, message: "Payroll already exists" });

//     const salarySettings = await Salary.findOne({ userId: employeeId });
//     if (!salarySettings)
//       return res.status(404).json({ success: false, message: "Salary settings not found" });

//     const companySettings = await CompanySettings.findOne();
//     if (!companySettings)
//       return res.status(404).json({ success: false, message: "Company settings not found" });

//     const bankInfo = await Bank.findOne({ userId: user._id });

//     // ------------------ Updated attendance query ------------------
//     const attendanceRecords = await Attendance.find({
//       user: employeeId,
//       $expr: {
//         $and: [
//           {
//             $eq: [
//               { $toInt: { $arrayElemAt: [{ $split: ["$date", "-"] }, 1] } },
//               Number(month),
//             ],
//           },
//           {
//             $eq: [
//               { $toInt: { $arrayElemAt: [{ $split: ["$date", "-"] }, 2] } },
//               Number(year),
//             ],
//           },
//         ],
//       },
//     });

//     if (attendanceRecords.length === 0)
//       return res.status(400).json({ success: false, message: "No attendance records found" });

//     // ------------------ Remaining payroll logic unchanged ------------------
//     const basicSalary = salarySettings.basicSalary;
//     const allowances = salarySettings.allowances || {};
//     const totalAllowances = (allowances.internet || 0) + (allowances.transport || 0) + (allowances.other || 0);
//     const grossSalary = basicSalary + totalAllowances;

//     const totalDaysInMonth = payrollMonthEnd.getDate();
//     const perDaySalary = grossSalary / totalDaysInMonth;
//     const perMinuteSalary = perDaySalary / 480; // 8 hours/day = 480 min

//     const presentDays = attendanceRecords.filter((a) => a.status === "Present").length;
//     const leaveDays = attendanceRecords.filter((a) => a.status === "Leave").length;
//     const halfDays = attendanceRecords.filter((a) => a.status === "Half-Day").length;
//     const absentDays = attendanceRecords.filter((a) => a.status === "Absent").length;
//     const lateDays = attendanceRecords.filter((a) => a.status === "Late").length;
//     const lateCount = lateDays;

//     const absentDeduction = absentDays * perDaySalary;

//     const expectedHours = 7.5 * (presentDays + lateDays);
//     const actualHours = attendanceRecords
//       .filter((a) => a.status === "Present" || a.status === "Late")
//       .reduce((sum, a) => sum + (a.workingHours || 0), 0);

//     const missingHours = Math.max(0, expectedHours - actualHours);
//     const missingMinutes = missingHours * 60;
//     const lessWorkingHoursDeduction = missingMinutes * perMinuteSalary;

//     const deferredPercentage = companySettings.defferedCut || 5;
//     const deferredCut = (grossSalary * deferredPercentage) / 100;

//     const totalDeductions = absentDeduction + lessWorkingHoursDeduction + deferredCut;
//     const netSalary = grossSalary - totalDeductions;

//     const roundedPayroll = {
//       userId: user._id,
//       month,
//       year,
//       basicSalary: Math.floor(basicSalary),
//       attendanceSummary: {
//         presentDays,
//         absentDays,
//         leavesTaken: leaveDays,
//         halfDays,
//         lateCount,
//       },
//       allowedMonthlyLeaves: leaveDays,
//       perDaySalary: Math.floor(perDaySalary),
//       grossSalary: Math.floor(grossSalary),
//       deductions: {
//         absentDeduction: Math.floor(absentDeduction),
//         lessWorkingHoursDeduction: Math.floor(lessWorkingHoursDeduction),
//         deferredCut: Math.floor(deferredCut),
//         total: Math.floor(totalDeductions),
//         halfDayDeduction: 0,
//       },
//       netSalary: Math.floor(netSalary),
//       status: "pending",
//       bankInfo: {
//         bankName: bankInfo?.bankName || "",
//         accountNumber: bankInfo?.accountNumber || "",
//       },
//     };

//     const payroll = await Payroll.create(roundedPayroll);

//     await DefferedCut.create({
//       userId: user._id,
//       month,
//       year,
//       amountDeducted: Math.floor(deferredCut),
//     });

//     return res.status(200).json({ success: true, data: { payroll } });
//   } catch (err) {
//     console.error("Payroll error:", err);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error: " + err.message,
//     });
//   }
// };

export const generatePayrollForEmployee = async (req, res) => {
  try {
    const { employeeId, month, year, grossSalary: requestedGrossSalary } = req.body;

    if (!employeeId || !month || !year)
      return res.status(400).json({
        message: "employeeId, month, year required",
      });

    const user = await User.findById(employeeId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.status === "suspended") {
      return res.status(404).json({ message: "User is suspended" });
    }

    const hireDate = new Date(user.hireDate);
    const payrollMonthEnd = new Date(year, month, 0);

    if (payrollMonthEnd < new Date(hireDate.getFullYear(), hireDate.getMonth(), 1))
      return res.status(400).json({
        success: false,
        message: "Employee joined after this month",
      });

    const existingPayroll = await Payroll.findOne({
      userId: employeeId,
      month,
      year,
    });
    if (existingPayroll)
      return res.status(400).json({ success: false, message: "Payroll already exists" });

    const salarySettings = await Salary.findOne({ userId: employeeId });
    if (!salarySettings)
      return res
        .status(404)
        .json({ success: false, message: "Salary settings not found" });

    const companySettings = await CompanySettings.findOne();
    if (!companySettings)
      return res
        .status(404)
        .json({ success: false, message: "Company settings not found" });

    const bankInfo = await Bank.findOne({ userId: user._id });

    const attendanceRecords = await Attendance.find({
      user: employeeId,
      $expr: {
        $and: [
          {
            $eq: [
              { $toInt: { $arrayElemAt: [{ $split: ["$date", "-"] }, 1] } },
              Number(month),
            ],
          },
          {
            $eq: [
              { $toInt: { $arrayElemAt: [{ $split: ["$date", "-"] }, 2] } },
              Number(year),
            ],
          },
        ],
      },
    });

    let grossSalary = 0;
    if (requestedGrossSalary && requestedGrossSalary !== "") {
      grossSalary = Number(requestedGrossSalary);
    } else {
      const basicSalary = salarySettings.basicSalary;
      const allowances = salarySettings.allowances || {};
      const totalAllowances =
        (allowances.internet || 0) +
        (allowances.transport || 0) +
        (allowances.other || 0);
      grossSalary = basicSalary + totalAllowances;
    }

    const perDaySalary = grossSalary / 30;

    const presentDays = attendanceRecords.filter((a) => a.status === "Present").length;
    const leaveDays = attendanceRecords.filter((a) => a.status === "Leave").length;
    const halfDays = attendanceRecords.filter((a) => a.status === "Half-Day").length;
    const absentDays = attendanceRecords.filter((a) => a.status === "Absent").length;
    const lateDays = attendanceRecords.filter((a) => a.status === "Late").length;

    const absentDeduction = absentDays * perDaySalary;
    const deferredPercentage = companySettings.defferedCut || 5;
    const deferredCut = user?.defferedCut
      ? (grossSalary * deferredPercentage) / 100
      : 0;
    const totalDeductions = absentDeduction + deferredCut;
    const netSalary = grossSalary - totalDeductions;

    const roundedPayroll = {
      userId: user._id,
      month,
      year,
      basicSalary: Math.floor(salarySettings.basicSalary),
      attendanceSummary: {
        presentDays,
        absentDays,
        leavesTaken: leaveDays,
        halfDays,
        lateCount: lateDays,
      },
      allowedMonthlyLeaves: leaveDays,
      perDaySalary: Math.floor(perDaySalary),
      grossSalary: Math.floor(grossSalary),
      deductions: {
        absentDeduction: Math.floor(absentDeduction),
        lessWorkingHoursDeduction: 0,
        deferredCut: Math.floor(deferredCut),
        total: Math.floor(totalDeductions),
        halfDayDeduction: 0,
      },
      netSalary: Math.floor(netSalary),
      status: "pending", 
      bankInfo: {
        bankName: bankInfo?.bankName || "",
        accountNumber: bankInfo?.accountNumber || "",
      },
    };

    const payroll = await Payroll.create(roundedPayroll);

    return res.status(200).json({ success: true, data: { payroll } });
  } catch (err) {
    console.error("Payroll error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error: " + err.message,
    });
  }
};

