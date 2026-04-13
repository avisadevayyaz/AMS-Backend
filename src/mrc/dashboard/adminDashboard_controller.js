import mongoose from "mongoose";
import Attendance from "../attendance/attendance_model.js";
import CompanySettings from "../setting/company_setting.model.js";
import moment from "moment";
import User from "../user/user_model.js";
import PoolBonus from "../pool_bonus/pool_bonus_model.js";
import Holiday from "../holiday/holiday_model.js";
import Leave from "../leave/leave_model.js";
import Department from "../department/department_model.js";
import Payroll from "../payroll/payroll_model.js";
import Salary from "../salary/salary_model.js";
import Loan from "../loan/loan_model.js";
import PaymentRequest from "../payment/payment_model.js";
import Bank from "../bankDetails/bank_model.js";
import DefferedCut from "../deferredBenefits/deffered_benefits_model.js";

function getDateRange(period, month, year) {
  const now = new Date();

  if (period === "daily") {
    const start = new Date(now.setHours(0, 0, 0, 0));
    const end = new Date(now.setHours(23, 59, 59, 999));
    return { start, end };
  }

  if (period === "weekly") {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (period === "monthly") {
    if (!month || !year) return null;
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return { start, end };
  }

  if (period === "yearly") {
    if (!year) return null;
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59, 999);
    return { start, end };
  }

  return null;
}

export const getDashboardSummary = async (req, res) => {
  try {
    const { period, month, year } = req.body;
    const range = getDateRange(period, month, year);

    if (!range) {
      return res
        .status(400)
        .json({ message: "Invalid period or missing month/year" });
    }

    const { start, end } = range;

    const employeesData = await User.find();
    const totalEmployees = employeesData.length;
    const active = employeesData.filter((u) => u.status === "active").length;
    const inactive = employeesData.filter((u) => u.status !== "active").length;

    const departments = await Department.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "departmentId",
          as: "users",
        },
      },
      {
        $project: {
          name: 1,
          totalEmployees: { $size: "$users" },
        },
      },
    ]);

    const attendanceStats = await Attendance.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalAttendance: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ["$status", "Absent"] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ["$status", "Late"] }, 1, 0] } },
          halfDays: {
            $sum: { $cond: [{ $eq: ["$status", "Half-Day"] }, 1, 0] },
          },
        },
      },
    ]);

    const leavesCount = await Leave.countDocuments({
      createdAt: { $gte: start, $lte: end },
    });

    const att = attendanceStats[0] || {};
    const avgAttendance = att.totalAttendance
      ? att.present / att.totalAttendance
      : 0;
    const latePercentage = att.totalAttendance
      ? (att.late / att.totalAttendance) * 100
      : 0;
    const absentPercentage = att.totalAttendance
      ? (att.absent / att.totalAttendance) * 100
      : 0;

    const leaveStats = await Leave.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalLeaves: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          approved: {
            $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
          },
        },
      },
    ]);

    const payrollStats = await Payroll.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalNetSalary: { $sum: "$netSalary" },
          totalGrossSalary: { $sum: "$grossSalary" },
          payrollCount: { $sum: 1 },
        },
      },
    ]);

    const salaryStats = await Salary.aggregate([
      {
        $group: {
          _id: null,
          totalBasicSalary: { $sum: "$basicSalary" },
          totalAllowances: {
            $sum: {
              $add: [
                "$allowances.internet",
                "$allowances.transport",
                "$allowances.other",
              ],
            },
          },
        },
      },
    ]);

    const salary = salaryStats[0] || {};
    const totalGrossSalary =
      (salary.totalBasicSalary || 0) + (salary.totalAllowances || 0);

    const loans = await Loan.find({ createdAt: { $gte: start, $lte: end } });
    const totalLoans = loans.length;
    const totalLoanAmount = loans.reduce((sum, l) => sum + (l.amount || 0), 0);
    const usersWithLoan = [...new Set(loans.map((l) => l.userId.toString()))];

    const payments = await PaymentRequest.find({
      paymentDate: { $gte: start, $lte: end },
    });
    const totalInstallments = payments.length;
    const totalInstallmentsAmount = payments.reduce(
      (sum, p) => sum + (p.amount || 0),
      0
    );
    const usersPaidInstallments = [
      ...new Set(payments.map((p) => p.submittedBy.toString())),
    ];

    res.json({
      success: true,
      data: {
        employees: { totalEmployees, active, inactive },
        departments,
        attendanceStats: {
          ...att,
          leaves: leavesCount,
          avgAttendance,
          latePercentage,
          absentPercentage,
        },
        leaveStats: leaveStats[0] || {},
        payrollStats: payrollStats[0] || {},
        salaryStats: {
          ...salary,
          totalGrossSalary,
        },
        loanStats: {
          totalLoans,
          totalLoanAmount,
          usersWithLoanCount: usersWithLoan.length,
          usersWithLoan,
        },
        paymentStats: {
          totalInstallments,
          totalInstallmentsAmount,
          usersPaidInstallmentsCount: usersPaidInstallments.length,
          usersPaidInstallments,
        },
      },
    });
  } catch (error) {
    console.error("Error generating dashboard summary:", error);
    res.status(500).json({ message: "Error generating dashboard summary" });
  }
};

export const getCompleteUserReport = async (req, res) => {
  try {
    const { userId } = req.user;
    const { month, year } = req.body;

    if (!userId || !month || !year) {
      return res.status(400).json({ error: "userId, month, year required" });
    }

    const monthNumber = Number(month);
    const yearNumber = Number(year);

    const user = await User.findById(userId).populate("departmentId", "name");
    if (!user) return res.status(404).json({ message: "User not found" });

    const allAttendances = await Attendance.find({ user: userId });

    const attendances = allAttendances.filter((att) => {
      const [day, attMonth, attYear] = att.date.split("-");
      return Number(attMonth) === monthNumber && Number(attYear) === yearNumber;
    });

    let present = 0,
      absent = 0,
      leave = 0,
      halfDay = 0,
      late = 0,
      weekend = 0,
      totalWorkingHours = 0;

    attendances.forEach((att) => {
      switch (att.status) {
        case "Present":
          present++;
          break;
        case "Absent":
          absent++;
          break;
        case "Leave":
          leave++;
          break;
        case "Half-Day":
          halfDay++;
          break;
        case "Late":
          late++;
          break;
        case "Weekend":
          weekend++;
          break;
      }
      totalWorkingHours += att.workingHours || 0;
    });

    const totalMonthDays = new Date(yearNumber, monthNumber, 0).getDate();
    const actualWorkingDays = totalMonthDays - weekend;
    const avgWorkingHoursPerDay = actualWorkingDays
      ? parseFloat((totalWorkingHours / actualWorkingDays).toFixed(2))
      : 0;

    const salary = await Salary.findOne({ userId });
    const basicSalary = salary?.basicSalary || 0;
    const allowances = salary?.allowances || {};
    const totalAllowances =
      (allowances.internet || 0) +
      (allowances.transport || 0) +
      (allowances.other || 0);
    const grossSalary = basicSalary + totalAllowances;

    const allDeferredCuts = await DefferedCut.find({ userId });
    const totalDeferred = Math.ceil(
      allDeferredCuts.reduce((sum, item) => sum + (item.amountDeducted || 0), 0)
    );

    const latestDeferred = await DefferedCut.findOne({
      userId,
      month: monthNumber,
      year: yearNumber,
    }).sort({ createdAt: -1 });

    const latestDeferredAmount = latestDeferred?.amountDeducted
      ? Math.ceil(latestDeferred.amountDeducted)
      : 0;

    const netSalary = grossSalary - latestDeferredAmount;

    const bank = await Bank.findOne({ userId });
    const bankInfo = bank
      ? { bankName: bank.bankName, accountNumber: bank.accountNumber }
      : { bankName: "", accountNumber: "" };

    const loans = await Loan.find({ userId });
    const payments = await PaymentRequest.find({ submittedBy: userId });

    res.json({
      message: "User full summary",
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          department: user.departmentId?.name || null,
        },
        attendance: {
          present,
          absent,
          leave,
          halfDay,
          late,
          totalWorkingHours: parseFloat(totalWorkingHours.toFixed(2)),
          totalMonthDays,
          weekend,
          actualWorkingDays,
          avgWorkingHoursPerDay,
        },
        payroll: {
          basicSalary,
          allowances,
          grossSalary,
          totalDeferred,
          netSalary,
        },
        bankInfo,
        loans,
        payments,
      },
    });
  } catch (err) {
    console.error("getUserFullSummary:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

//===========================================ADMIN DASHBOARD================================================================================

// export const getMonthlyAttendanceStats = async (req, res) => {
//   try {
//     const { month, year } = req.body;

//     if (!month || !year) {
//       return res.status(400).json({
//         success: false,
//         message: "month and year are required",
//       });
//     }

//     const dateRegex = new RegExp(`-${month}-${year}$`);

//     const result = await Attendance.aggregate([
//       {
//         $match: {
//           date: { $regex: dateRegex },
//         },
//       },

//       {
//         $group: {
//           _id: "$status",
//           count: { $sum: 1 },
//           totalWorkingHours: { $sum: "$workingHours" },
//         },
//       },

//       {
//         $group: {
//           _id: null,
//           totalRecords: { $sum: "$count" },
//           totalWorkingHours: { $sum: "$totalWorkingHours" },
//           stats: {
//             $push: {
//               status: "$_id",
//               count: "$count",
//             },
//           },
//         },
//       },

//       {
//         $project: {
//           _id: 0,
//           totalRecords: 1,
//           totalWorkingHours: 1,

//           actualWorkingDays: {
//             $sum: {
//               $map: {
//                 input: "$stats",
//                 as: "s",
//                 in: {
//                   $cond: [
//                     { $in: ["$$s.status", ["Present", "Late", "Half-Day"]] },
//                     "$$s.count",
//                     0,
//                   ],
//                 },
//               },
//             },
//           },

//           chartData: {
//             $map: {
//               input: "$stats",
//               as: "s",
//               in: {
//                 label: "$$s.status",
//                 count: "$$s.count",
//                 percentage: {
//                   $round: [
//                     {
//                       $multiply: [
//                         { $divide: ["$$s.count", "$totalRecords"] },
//                         100,
//                       ],
//                     },
//                     2,
//                   ],
//                 },
//               },
//             },
//           },
//         },
//       },

//       {
//         $addFields: {
//           avgWorkingHoursPerDay: {
//             $cond: [
//               { $gt: ["$actualWorkingDays", 0] },
//               {
//                 $round: [
//                   {
//                     $divide: ["$totalWorkingHours", "$actualWorkingDays"],
//                   },
//                   2,
//                 ],
//               },
//               0,
//             ],
//           },
//         },
//       },
//     ]);

//     const data = result[0] || {
//       totalRecords: 0,
//       totalWorkingHours: 0,
//       actualWorkingDays: 0,
//       avgWorkingHoursPerDay: 0,
//       chartData: [],
//     };

//     res.status(200).json({
//       success: true,
//       message: "Overall attendance stats fetched",
//       data,
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };
export const getMonthlyAttendanceStats = async (req, res) => {
  try {
    const { month, year } = req.body;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "month and year are required",
      });
    }

    const dateRegex = new RegExp(`-${month}-${year}$`);

    const result = await Attendance.aggregate([
      // 1️⃣ Match by month & year
      {
        $match: {
          date: { $regex: dateRegex },
        },
      },

      // 2️⃣ Join with users collection
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },

      // 3️⃣ Unwind user
      { $unwind: "$user" },

      // 4️⃣ Exclude suspended users (ENUM)
      {
        $match: {
          "user.status": { $ne: "suspended" },
        },
      },

      // 5️⃣ Group by attendance status
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalWorkingHours: { $sum: "$workingHours" },
        },
      },

      // 6️⃣ Combine stats
      {
        $group: {
          _id: null,
          totalRecords: { $sum: "$count" },
          totalWorkingHours: { $sum: "$totalWorkingHours" },
          stats: {
            $push: {
              status: "$_id",
              count: "$count",
            },
          },
        },
      },

      // 7️⃣ Format response
      {
        $project: {
          _id: 0,
          totalRecords: 1,
          totalWorkingHours: 1,

          actualWorkingDays: {
            $sum: {
              $map: {
                input: "$stats",
                as: "s",
                in: {
                  $cond: [
                    { $in: ["$$s.status", ["Present", "Late", "Half-Day"]] },
                    "$$s.count",
                    0,
                  ],
                },
              },
            },
          },

          chartData: {
            $map: {
              input: "$stats",
              as: "s",
              in: {
                label: "$$s.status",
                count: "$$s.count",
                percentage: {
                  $round: [
                    {
                      $multiply: [
                        { $divide: ["$$s.count", "$totalRecords"] },
                        100,
                      ],
                    },
                    2,
                  ],
                },
              },
            },
          },
        },
      },

      // 8️⃣ Avg working hours
      {
        $addFields: {
          avgWorkingHoursPerDay: {
            $cond: [
              { $gt: ["$actualWorkingDays", 0] },
              {
                $round: [
                  {
                    $divide: ["$totalWorkingHours", "$actualWorkingDays"],
                  },
                  2,
                ],
              },
              0,
            ],
          },
        },
      },
    ]);

    const data = result[0] || {
      totalRecords: 0,
      totalWorkingHours: 0,
      actualWorkingDays: 0,
      avgWorkingHoursPerDay: 0,
      chartData: [],
    };

    res.status(200).json({
      success: true,
      message: "Overall attendance stats fetched",
      data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// export const getPayrollDashboardSummary = async (req, res) => {
//   try {
//     const { month, year } = req.body;

//     if (!month || !year) {
//       return res.status(400).json({
//         success: false,
//         message: "month and year are required",
//       });
//     }

//     const salaryAgg = await Salary.aggregate([
//       {
//         $project: {
//           basicSalary: 1,
//           totalAllowances: {
//             $add: [
//               "$allowances.internet",
//               "$allowances.transport",
//               "$allowances.other",
//             ],
//           },
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalBasicSalary: { $sum: "$basicSalary" },
//           totalAllowances: { $sum: "$totalAllowances" },
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           totalBasicSalary: 1,
//           totalSalaryWithAllowances: {
//             $add: ["$totalBasicSalary", "$totalAllowances"],
//           },
//         },
//       },
//     ]);

//     const payrollAgg = await Payroll.aggregate([
//       { $match: { month, year } },
//       {
//         $group: {
//           _id: null,
//           totalGrossSalary: { $sum: "$grossSalary" },
//           totalNetSalary: { $sum: "$netSalary" },
//           totalDeductions: { $sum: "$deductions.total" },
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           totalGrossSalary: 1,
//           totalNetSalary: 1,
//           totalDeductions: 1,
//         },
//       },
//     ]);

//     const deferredAgg = await DefferedCut.aggregate([
//       { $match: { month, year } },
//       {
//         $group: {
//           _id: null,
//           totalDeferredCut: { $sum: "$amountDeducted" },
//         },
//       },
//       { $project: { _id: 0, totalDeferredCut: 1 } },
//     ]);

//     const totalDeferredCut = deferredAgg[0]?.totalDeferredCut || 0;
//     const bonusPoolAmount = totalDeferredCut * 2; // duplicate as requested

//     res.status(200).json({
//       success: true,
//       message: "Payroll dashboard summary fetched",
//       data: {
//         salary: salaryAgg[0] || {
//           totalBasicSalary: 0,
//           totalSalaryWithAllowances: 0,
//         },

//         payroll: payrollAgg[0] || {
//           totalGrossSalary: 0,
//           totalNetSalary: 0,
//           totalDeductions: 0,
//         },

//         totalDeferredCut,

//         bonusPool: {
//           totalAmount: bonusPoolAmount,
//         },
//       },
//     });
//   } catch (error) {
//     console.error("Payroll Dashboard Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };
export const getPayrollDashboardSummary = async (req, res) => {
  try {
    const { month, year } = req.body;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "month and year are required",
      });
    }

    // =========================
    // SALARY AGG (exclude suspended)
    // =========================
    const salaryAgg = await Salary.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.status": { $ne: "suspended" },
        },
      },
      {
        $project: {
          basicSalary: 1,
          totalAllowances: {
            $add: [
              "$allowances.internet",
              "$allowances.transport",
              "$allowances.other",
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          totalBasicSalary: { $sum: "$basicSalary" },
          totalAllowances: { $sum: "$totalAllowances" },
        },
      },
      {
        $project: {
          _id: 0,
          totalBasicSalary: 1,
          totalSalaryWithAllowances: {
            $add: ["$totalBasicSalary", "$totalAllowances"],
          },
        },
      },
    ]);

    // =========================
    // PAYROLL AGG (exclude suspended)
    // =========================
    const payrollAgg = await Payroll.aggregate([
      { $match: { month, year } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.status": { $ne: "suspended" },
        },
      },
      {
        $group: {
          _id: null,
          totalGrossSalary: { $sum: "$grossSalary" },
          totalNetSalary: { $sum: "$netSalary" },
          totalDeductions: { $sum: "$deductions.total" },
        },
      },
      {
        $project: {
          _id: 0,
          totalGrossSalary: 1,
          totalNetSalary: 1,
          totalDeductions: 1,
        },
      },
    ]);

    // =========================
    // DEFERRED CUT AGG (exclude suspended)
    // =========================
    const deferredAgg = await DefferedCut.aggregate([
      { $match: { month, year } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.status": { $ne: "suspended" },
        },
      },
      {
        $group: {
          _id: null,
          totalDeferredCut: { $sum: "$amountDeducted" },
        },
      },
      { $project: { _id: 0, totalDeferredCut: 1 } },
    ]);

    const totalDeferredCut = deferredAgg[0]?.totalDeferredCut || 0;
    const bonusPoolAmount = totalDeferredCut * 2;

    res.status(200).json({
      success: true,
      message: "Payroll dashboard summary fetched",
      data: {
        salary: salaryAgg[0] || {
          totalBasicSalary: 0,
          totalSalaryWithAllowances: 0,
        },

        payroll: payrollAgg[0] || {
          totalGrossSalary: 0,
          totalNetSalary: 0,
          totalDeductions: 0,
        },

        totalDeferredCut,

        bonusPool: {
          totalAmount: bonusPoolAmount,
        },
      },
    });
  } catch (error) {
    console.error("Payroll Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getLoanDashboardSummary = async (req, res) => {
  try {
    /* ---------------- TOTAL LOANS GIVEN ---------------- */
    const totalLoanAgg = await Loan.aggregate([
      { $match: { status: "approved" } }, // Only approved loans
      {
        $group: {
          _id: null,
          totalLoanGiven: { $sum: "$approvedAmount" },
        },
      },
      { $project: { _id: 0, totalLoanGiven: 1 } },
    ]);

    const totalLoanGiven = totalLoanAgg[0]?.totalLoanGiven || 0;

    /* ---------------- TOTAL PAYMENTS RECEIVED ---------------- */
    const totalPaymentAgg = await PaymentRequest.aggregate([
      { $match: { status: "approved" } }, // Only approved payments
      {
        $group: {
          _id: null,
          totalPaymentReceived: { $sum: "$amount" },
        },
      },
      { $project: { _id: 0, totalPaymentReceived: 1 } },
    ]);

    const totalPaymentReceived = totalPaymentAgg[0]?.totalPaymentReceived || 0;

    /* ---------------- FINAL RESPONSE ---------------- */
    res.status(200).json({
      success: true,
      message: "Loan dashboard summary fetched",
      data: {
        totalLoanGiven,
        totalPaymentReceived,
      },
    });
  } catch (error) {
    console.error("Loan Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getUserAndDepartmentSummary = async (req, res) => {
  try {
    const totalDepartments = await Department.countDocuments();

    const users = await User.find({ role: { $ne: "admin" } });

    const totalUsers = users.length;

    res.status(200).json({
      message: "Summary fetched successfully",
      data: {
        totalDepartments,
        totalUsers,
        users,
      },
    });
  } catch (error) {
    console.error("Dashboard Summary Error:", error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

//==========================EMPLOYEE DASHBOARD============================================================================


// export const getEmployeeDashboard = async (req, res) => {
//   try {
//     const { month, year, userId } = req.body;
//     if (!month || !year || !userId) {
//       return res.status(400).json({
//         success: false,
//         message: "month, year, and userId are required",
//       });
//     }

//     // ---------------- ATTENDANCE STATS ----------------
//     // Adjust regex if Attendance.date is stored as DD-MM-YYYY string
//     const monthStr = month.toString().padStart(2, "0");
//     const yearStr = year.toString();
//     const attendance = await Attendance.find({
//       user: userId,
//       date: { $regex: `-${monthStr}-${yearStr}$` }, // match DD-MM-YYYY ending with MM-YYYY
//     });

//     let present = 0,
//       absent = 0,
//       leave = 0,
//       late = 0,
//       totalHours = 0;

//     attendance.forEach((a) => {
//       if (a.status === "Present") present++;
//       else if (a.status === "Absent") absent++;
//       else if (a.status === "Leave") leave++;
//       else if (a.status === "Late") late++;
//       totalHours += a.workingHours || 0;
//     });

//     const workingDays = present + late + leave + absent;
//     const avgWorkingHours = workingDays
//       ? (totalHours / workingDays).toFixed(2)
//       : 0;

//     // ---------------- SALARY & PAYROLL ----------------
//     const salary = await Salary.findOne({ userId });
//     const payroll = await Payroll.findOne({ userId, month, year });
//     const deferredCut = await DefferedCut.findOne({ userId, month, year });

//     // ---------------- ALL DEFERRED CUTS & POOL BONUS ----------------
//     const allDeferredCuts = await DefferedCut.aggregate([
//       { $match: { userId } },
//       { $group: { _id: null, total: { $sum: "$amountDeducted" } } },
//     ]);
//     const poolBonus = (allDeferredCuts[0]?.total || 0) * 2; // double the sum

//     // ---------------- LOANS & PAYMENTS ----------------
//     const totalLoans = await Loan.aggregate([
//       { $match: { userId, status: "approved" } },
//       { $group: { _id: null, total: { $sum: "$approvedAmount" } } },
//     ]);

//     const totalPayments = await PaymentRequest.aggregate([
//       { $match: { submittedBy: userId, status: "approved" } },
//       { $group: { _id: null, total: { $sum: "$amount" } } },
//     ]);

//     // ---------------- PROFILE INFO ----------------
//     const user = await User.findById(userId).select(
//       "name email role departmentId position profileUrl"
//     );

//     // ---------------- RESPONSE ----------------
//     res.status(200).json({
//       success: true,
//       message: "Employee dashboard fetched",
//       data: {
//         profile: user,
//         attendance: {
//           present,
//           absent,
//           leave,
//           late,
//           totalHours,
//           avgWorkingHours,
//         },
//         salary: {
//           basicSalary: salary?.basicSalary || 0,
//           allowances: salary?.allowances || {},
//           grossSalary: payroll?.grossSalary || 0,
//           netSalary: payroll?.netSalary || 0,
//           deferredCut: deferredCut?.amountDeducted || 0,
//         },
//         poolBonus, // NEW FIELD: double sum of all deferred cuts
//         loans: totalLoans[0]?.total || 0,
//         payments: totalPayments[0]?.total || 0,
//       },
//     });
//   } catch (error) {
//     console.error("Employee Dashboard Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };



export const getEmployeeDashboard = async (req, res) => {
  try {
    const { month, year, userId } = req.body;
    if (!month || !year || !userId) {
      return res.status(400).json({
        success: false,
        message: "month, year, and userId are required",
      });
    }

    const userObjectId =new mongoose.Types.ObjectId(userId);

    // ---------------- ATTENDANCE STATS ----------------
    const monthStr = month.toString().padStart(2, "0");
    const yearStr = year.toString();
    const attendance = await Attendance.find({
      user: userObjectId,
      date: { $regex: `-${monthStr}-${yearStr}$` },
    });

    let present = 0,
      absent = 0,
      leave = 0,
      late = 0,
      totalHours = 0;

    attendance.forEach((a) => {
      if (a.status === "Present") present++;
      else if (a.status === "Absent") absent++;
      else if (a.status === "Leave") leave++;
      else if (a.status === "Late") late++;
      totalHours += a.workingHours || 0;
    });

    const workingDays = present + late + leave + absent;
    const avgWorkingHours = workingDays
      ? (totalHours / workingDays).toFixed(2)
      : 0;

    // ---------------- SALARY & PAYROLL ----------------
    const salary = await Salary.findOne({ userId: userObjectId });
    const payroll = await Payroll.findOne({ userId: userObjectId, month, year });
    const deferredCut = await DefferedCut.findOne({ userId: userObjectId, month, year });

    // ---------------- ALL DEFERRED CUTS & POOL BONUS ----------------
    const allDeferredCuts = await DefferedCut.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amountDeducted" } } },
    ]);

    const totalDeferredCut = allDeferredCuts[0]?.total || 0;
    const poolBonusValue = totalDeferredCut * 2;

    // ---------------- LOANS & PAYMENTS ----------------
    const totalLoans = await Loan.aggregate([
      { $match: { userId: userObjectId, status: "approved" } },
      { $group: { _id: null, total: { $sum: "$approvedAmount" } } },
    ]);

    const totalPayments = await PaymentRequest.aggregate([
      { $match: { submittedBy: userObjectId, status: "approved" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // ---------------- PROFILE INFO ----------------
    const user = await User.findById(userObjectId).select(
      "name email role departmentId position profileUrl"
    );

    // ---------------- RESPONSE ----------------
    res.status(200).json({
      success: true,
      message: "Employee dashboard fetched",
      data: {
        profile: user,
        attendance: {
          present,
          absent,
          leave,
          late,
          totalHours,
          avgWorkingHours,
        },
        salary: {
          basicSalary: salary?.basicSalary || 0,
          allowances: salary?.allowances || {},
          grossSalary: payroll?.grossSalary || 0,
          netSalary: payroll?.netSalary || 0,
          deferredCut: deferredCut?.amountDeducted || 0,
        },
        poolBonus: {
          totalDeferredCut,
          poolBonus: poolBonusValue,
        },
        loans: totalLoans[0]?.total || 0,
        payments: totalPayments[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error("Employee Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
