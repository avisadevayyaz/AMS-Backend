import Department from "../department/department_model.js";
import CompanySettings from "../setting/company_setting.model.js";
import User from "../user/user_model.js";
import Leave from "./leave_model.js";
import mongoose from "mongoose";
const calculateTotalDays = (fromDate, toDate, isHalfDay) => {
  if (isHalfDay) return 0.5;

  const start = new Date(fromDate);
  const end = new Date(toDate);

  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 0;
};

export const applyLeave = async (req, res) => {
  try {
    let { userId, role } = req.user;
    const {
      leaveType,
      fromDate,
      toDate,
      reason,
      isHalfDay,
      halfDayType,
      attachments,
      email,
    } = req.body;
    console.log("hiiiiiiiii", req.user, "req.user", req.body, "req.body");
    if (email) {
      if (role !== "hr" && role !== "admin") {
        return res.status(403).json({
          error: "Only HR and Admin can apply leave for other employees",
        });
      }

      const user = await User.findOne({ email }).select("_id");
      if (!user) {
        return res
          .status(404)
          .json({ error: "Employee not found with this email" });
      }
      if (user.role == "admin") {
        return res
          .status(400)
          .json({ error: "admins leave can not be created" });
      }
      userId = user._id;
    }
    if (!email && role !== "admin") {
      if (role == "admin") {
        return res.status(403).json({
          error: "admin can not apply for leave",
        });
      }
    }

    if (!leaveType || !fromDate || !toDate || !reason) {
      return res
        .status(400)
        .json({ error: "All required fields must be provided" });
    }

    if (isHalfDay && !halfDayType) {
      return res
        .status(400)
        .json({ error: "halfDayType required for half day leave" });
    }

    const totalDays = calculateTotalDays(fromDate, toDate, isHalfDay);

    const payload = {
      userId,
      leaveType,
      fromDate,
      toDate,
      reason,
      totalDays,
      isHalfDay,
      halfDayType,
      attachments,
    };

    const leave = await Leave.create(payload);

    res.status(201).json({
      message:
        role === "hr"
          ? "Leave applied successfully on behalf of employee"
          : "Leave applied successfully",
      leave,
    });
  } catch (err) {
    console.error("applyLeave:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
};

export const cancelLeave = async (req, res) => {
  try {
    const { userId } = req.user;
    const { leaveId } = req.params;
    console.log(leaveId, "leaveId");

    console.log(userId, "userid");
    const leave = await Leave.findOne({
      _id: leaveId,
      userId,
      status: "pending",
    });

    if (!leave) {
      return res
        .status(400)
        .json({ error: "Leave not found or cannot be cancelled" });
    }

    leave.status = "cancelled";
    await leave.save();

    res.json({ message: "Leave cancelled successfully" });
  } catch (err) {
    console.error("cancelLeave:", err.message);
    res.status(500).json({ error: "Failed to cancel leave" });
  }
};

export const deleteLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    await Leave.findByIdAndDelete(leaveId);

    res.json({ message: "Leave deleted successfully" });
  } catch (err) {
    console.error("deleteLeave:", err.message);
    res.status(500).json({ error: "Failed to delete leave" });
  }
};

export const updateLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const updates = req.body;

    const leave = await Leave.findById(leaveId);
    if (!leave) {
      return res.status(404).json({ error: "Leave not found" });
    }

    Object.keys(updates).forEach((key) => {
      leave[key] = updates[key];
    });

    if (updates.fromDate || updates.toDate || updates.isHalfDay !== undefined) {
      leave.totalDays = calculateTotalDays(
        leave.fromDate,
        leave.toDate,
        leave.isHalfDay
      );
    }

    await leave.save();

    res.status(200).json({
      message: "Leave updated successfully",
      leave,
    });
  } catch (err) {
    console.error("updateLeave:", err.message);
    res.status(500).json({ error: "errror is updating leave" });
  }
};

export const getAllLeaves = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      leaveType,
      name,
      attendanceId,
      email,
      month,
      year,
      fromDate,
      toDate,
    } = req.body;
    const { userId, role } = req.user;
    console.log(req.body);
    const manager = await Department.findOne({ manager: userId }).select("_id");

    console.log("Auth User:", req.user, "Manager:", manager);

    if (role.toLowerCase() !== "hr" && !manager && role.toLowerCase() !== "admin") {
      return res.status(403).json({
        message: "Unauthorized request",
      });
    }

    const skip = (page - 1) * limit;

    const leaveFilter = {};
    if (status) leaveFilter.status = status;
    if (leaveType) leaveFilter.leaveType = leaveType;
    const isDateRange = fromDate && toDate;
    const isMonthFilter = (month || year) && !isDateRange;

    const pipeline = [
      { $match: leaveFilter },

      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },

      {
        $match: {
          ...(name && { "user.name": { $regex: name, $options: "i" } }),
          ...(email && { "user.email": { $regex: email, $options: "i" } }),
          ...(attendanceId && {
            "user.attendanceId": { $regex: attendanceId, $options: "i" },
          }),
        },
      },

      ...(isMonthFilter
        ? [
          {
            $addFields: {
              leaveMonth: { $month: "$fromDate" },
              leaveYear: { $year: "$fromDate" },
            },
          },
          {
            $match: {
              ...(month && { leaveMonth: parseInt(month) }),
              ...(year && { leaveYear: parseInt(year) }),
            },
          },
        ]
        : []),

      ...(isDateRange
        ? [
          {
            $match: {
              $or: [
                {
                  fromDate: {
                    $gte: new Date(fromDate),
                    $lte: new Date(toDate),
                  },
                },
                {
                  toDate: {
                    $gte: new Date(fromDate),
                    $lte: new Date(toDate),
                  },
                },
                {
                  $and: [
                    { fromDate: { $lte: new Date(fromDate) } },
                    { toDate: { $gte: new Date(toDate) } },
                  ],
                },
              ],
            },
          },
        ]
        : []),

      {
        $project: {
          _id: 1,
          leaveType: 1,
          status: 1,
          reason: 1,
          createdAt: 1,
          halfDayType: 1,
          isHalfDay: 1,
          fromDate: 1,
          toDate: 1,
          attachments: 1,
          userId: "$user._id",
          name: "$user.name",
          email: "$user.email",
          attendanceId: "$user.attendanceId",
          departmentId: "$user.departmentId",
          role: "$user.role",
        },
      },

      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ];


    const leaves = await Leave.aggregate(pipeline);

    const totalCount = await Leave.aggregate([
      ...pipeline.slice(0, pipeline.length - 3),
      { $count: "count" },
    ]);

    res.json({
      page,
      limit,
      totalCount: totalCount[0]?.count || 0,
      totalPages: Math.ceil((totalCount[0]?.count || 0) / limit),
      leaves,
    });
  } catch (err) {
    console.error("getAllLeaves ERROR:", err);
    res.status(500).json({ error: "Failed to fetch leaves" });
  }
};


export const reviewLeave = async (req, res) => {
  try {
    const { status, reviewNotes, leaveId } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const reviewerId = req.user.userId;
    const reviewerRole = req.user.role;
    console.log(req.user);
    const leave = await Leave.findById(leaveId);
    if (!leave) return res.status(404).json({ error: "Leave not found" });
    const manager = await Department.findOne({ manager: reviewerId });
    if (manager?.manager.toString() === leave.userId.toString()) {
      return res
        .status(403)
        .json({ error: "Only HR and Admin can approve this request" });
    }

    const employee = await User.findById(leave.userId);
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    const department = await Department.findById(employee.departmentId);

    const isEmployeeManager =
      department?.manager?.toString() === employee._id.toString();
    const isReviewerManager =
      department?.manager?.toString() === reviewerId.toString();

    if (
      !isEmployeeManager &&
      reviewerRole !== "hr" &&
      reviewerRole !== "admin" &&
      !isReviewerManager
    ) {
      return res
        .status(403)
        .json({ error: "Only admin,Manager or HR can review employee leave" });
    }

    if (reviewerRole === "hr" || reviewerRole === "admin") {
      leave.hrApprovalStatus = status;
    }

    if (isReviewerManager) {
      leave.managerApprovalStatus = status;
    }

    if (
      leave.managerApprovalStatus === "rejected" ||
      leave.hrApprovalStatus === "rejected"
    ) {
      leave.status = "rejected";
    } else if (
      leave.managerApprovalStatus === "approved" &&
      leave.hrApprovalStatus === "approved"
    ) {
      leave.status = "approved";
    } else {
      leave.status = "pending";
    }

    if (isEmployeeManager) {
      leave.status = leave.hrApprovalStatus;
    }

    leave.approvedBy = reviewerId;
    leave.reviewedAt = new Date();
    leave.reviewNotes = reviewNotes || null;

    await leave.save();

    return res.json({
      message: `Leave ${leave.status} successfully`,
      leave,
    });
  } catch (err) {
    console.error("reviewLeave Error:", err);
    return res.status(500).json({ error: "Failed to review leave" });
  }
};




export const getUserLeaves = async (req, res) => {
  try {
    const { page = 1, limit = 10, month, year = "2025", userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const query = { userId };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);

      query.fromDate = { $gte: startDate, $lte: endDate };
    }

    const leaves = await Leave.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalLeavesTaken = await Leave.countDocuments({ userId });

    const monthlyLeavesTaken =
      month && year ? await Leave.countDocuments(query) : 0;

    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59);

    const yearLeaves = await Leave.find({
      userId,
      fromDate: { $gte: yearStart, $lte: yearEnd },
    });

    let totalLeaveDays = 0;
    const leavesByType = {};

    yearLeaves.forEach((leave) => {
      const days = leave.totalDays || 0;
      totalLeaveDays += days;

      if (!leavesByType[leave.leaveType]) {
        leavesByType[leave.leaveType] = 0;
      }
      leavesByType[leave.leaveType] += days;
    });

    const settings = await CompanySettings.findOne();

    const yearlyAllowedLeaves = settings?.companyDetails?.yearlyLeaves ?? 0;
    const allowedSickLeaves = settings?.leavePolicy?.sickLeave ?? 0;
    const allowedCasualLeaves = settings?.leavePolicy?.casualLeave ?? 0;

    const usedSick = leavesByType.sick ?? 0;
    const usedCasual = leavesByType.casual ?? 0;

    const remainingSickLeaves =
      allowedSickLeaves - usedSick < 0 ? 0 : allowedSickLeaves - usedSick;

    const remainingCasualLeaves =
      allowedCasualLeaves - usedCasual < 0
        ? 0
        : allowedCasualLeaves - usedCasual;

    const remainingLeaves =
      yearlyAllowedLeaves - totalLeaveDays < 0
        ? 0
        : yearlyAllowedLeaves - totalLeaveDays;

    return res.json({
      leaves,
      summary: {
        totalLeavesTaken,
        monthlyLeavesTaken,
        totalLeaveDays,
        leavesByType,
        allowedSickLeaves,
        remainingSickLeaves,
        allowedCasualLeaves,
        remainingCasualLeaves,
        yearlyAllowedLeaves,
        remainingLeaves,
      },
      pagination: {
        page: Number(page),
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.error("getUserLeaves:", err);
    return res.status(500).json({ error: "Failed to fetch leaves" });
  }
};
