import moment from "moment-timezone";
import Attendance from "./attendance_model.js";
import User from "../user/user_model.js";
import mongoose from "mongoose";

export const createAttendance = async (req, res) => {
  try {
    const {
      user,
      date,
      status,
      checkIn,
      checkOut,
      breakIn,
      breakOut,
      breakTempIn,
      breakTempOut,
      totalHours,
      workingHours,
    } = req.body;

    if (!user || !date)
      return res
        .status(400)
        .json({ success: false, message: "User & Date required" });

    const exists = await Attendance.findOne({ user, date });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Attendance already exists for this date",
      });
    }

    const attendance = await Attendance.create({
      user,
      date,
      status,
      checkIn,
      checkOut,
      breakIn,
      breakOut,
      breakTempIn,
      breakTempOut,
      totalHours,
      workingHours,
    });

    return res.status(201).json({
      success: true,
      message: "Attendance created successfully",
      data: attendance,
    });
  } catch (error) {
    console.error("Create error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const calculateHours = (start, end) => {
  if (!start || !end) return 0;

  const parseTime = (timeStr) => {
    if (!timeStr) return null;
    const [time, modifier] = timeStr.split(" ");
    if (!time || !modifier) return null;

    let [hours, minutes] = time.split(":").map(Number);
    if (modifier.toLowerCase() === "pm" && hours !== 12) hours += 12;
    if (modifier.toLowerCase() === "am" && hours === 12) hours = 0;

    return hours * 60 + minutes; // return minutes since midnight
  };

  const startMinutes = parseTime(start);
  const endMinutes = parseTime(end);

  if (startMinutes === null || endMinutes === null) return 0;

  let diff = endMinutes - startMinutes;

  // Handle overnight shift
  if (diff < 0) diff += 24 * 60;

  return diff / 60; // convert minutes to hours
};

export const updateAttendance = async (req, res) => {
  try {
    const { id, ...updateData } = req.body;
    console.log(req.body);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Attendance ID is required",
      });
    }

    const existing = await Attendance.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    // Determine updated times
    const checkIn = updateData.checkIn || existing.checkIn;
    const checkOut = updateData.checkOut || existing.checkOut;
    const breakIn = updateData.breakIn || existing.breakIn;
    const breakOut = updateData.breakOut || existing.breakOut;

    // Calculate total hours worked
    let totalHours = calculateHours(checkIn, checkOut);

    // Calculate break duration safely
    let breakDuration = 0;
    if (breakIn && breakOut) {
      const bHours = calculateHours(breakIn, breakOut);
      if (bHours > 0) breakDuration = bHours;
    }

    // Working hours = total hours - break duration
    let workingHours = totalHours - breakDuration;
    if (workingHours < 0) workingHours = 0; // prevent negative hours
    totalHours = Math.round(totalHours * 100) / 100;
    workingHours = Math.round(workingHours * 100) / 100;

    // Update the payload
    updateData.totalHours = totalHours;
    updateData.workingHours = workingHours;

    // Update the record
    const updated = await Attendance.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    ).populate("user", "name email");
    console.log("updated data", updated);
    return res.status(200).json({
      success: true,
      message: "Updated",
      data: updated,
    });
  } catch (error) {
    console.error("updateAttendance Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteAttendance = async (req, res) => {
  try {
    const deleted = await Attendance.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Record not found" });

    res.status(200).json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// muqadas code
// export const markAttendance = async (req, res) => {
//     try {
//         const { userId, isManual = false } = req.body;

//         if (!userId)
//             return res.status(400).json({ success: false, message: "userId is required" });

//         const user = await User.findById(userId);
//         if (!user)
//             return res.status(404).json({ success: false, message: "User not found" });

//         const now = moment();
//         const nowTime = now.format("HH:mm");
//         const todayStr = now.format("DD-MM-YYYY");
//         const day = now.format("dddd");

//         let attendance = await Attendance.findOne({ user: userId, date: todayStr });

//         if (!attendance) {
//             const status = now.hour() >= 11 ? "Late" : "Present";

//             attendance = await Attendance.create({
//                 user: userId,
//                 name: user.name,
//                 date: todayStr,
//                 day,
//                 checkIn: nowTime,
//                 tempBreaks: [],
//                 status,
//                 isManual,
//             });

//             return res.status(200).json({
//                 success: true,
//                 action: "CHECK_IN",
//                 message: `Check-in successful (${status})`,
//                 data: attendance,
//             });
//         }

//         if (!attendance.checkOut && !attendance.breakIn) {
//             attendance.breakIn = nowTime;
//             attendance.isManual = isManual;
//             await attendance.save();

//             return res.status(200).json({
//                 success: true,
//                 action: "BREAK_IN",
//                 message: "Break-in recorded",
//                 data: attendance,
//             });
//         }

//         if (!attendance.checkOut && attendance.breakIn && !attendance.breakOut) {
//             const duration = now.diff(moment(attendance.breakIn, "HH:mm"), "minutes");

//             attendance.breakOut = nowTime;
//             attendance.lastBreakDuration = duration;
//             attendance.isManual = isManual;
//             await attendance.save();

//             return res.status(200).json({
//                 success: true,
//                 action: "BREAK_OUT",
//                 message: "Break-out recorded",
//                 data: attendance,
//             });
//         }

//         if (!attendance.checkOut && attendance.breakIn && attendance.breakOut) {
//             attendance.checkOut = nowTime;

//             const totalHours = now.diff(moment(attendance.checkIn, "HH:mm"), "hours", true);
//             attendance.totalHours = Number(totalHours.toFixed(2));
//             if (totalHours < 4) attendance.status = "Half-Day";

//             attendance.isManual = isManual;
//             await attendance.save();

//             return res.status(200).json({
//                 success: true,
//                 action: "CHECK_OUT",
//                 message: "Check-out recorded",
//                 data: attendance,
//             });
//         }

//         const lastTemp =
//             attendance.tempBreaks.length > 0
//                 ? attendance.tempBreaks[attendance.tempBreaks.length - 1]
//                 : null;

//         const previousCheckOut = attendance.checkOut;

//         if (lastTemp && lastTemp.breakIn && !lastTemp.breakOut) {
//             lastTemp.breakOut = previousCheckOut;
//             attendance.checkOut = nowTime;

//             attendance.isManual = isManual;
//             await attendance.save();

//             return res.status(200).json({
//                 success: true,
//                 action: "TEMP_BREAK_OUT",
//                 message: "Temp break-out recorded",
//                 data: attendance,
//             });
//         }

//         attendance.tempBreaks.push({
//             breakIn: previousCheckOut,
//             breakOut: null,
//             duration: 0,
//         });

//         attendance.checkOut = nowTime;
//         attendance.isManual = isManual;

//         await attendance.save();

//         return res.status(200).json({
//             success: true,
//             action: "TEMP_BREAK_IN",
//             message: "Temp break-in recorded",
//             data: attendance,
//         });

//     } catch (error) {
//         console.log("Attendance Error:", error);
//         return res.status(500).json({ success: false, message: error.message });
//     }
// };

export const getDailyPunchCount = async (req, res) => {
  try {
    const { attendanceId, date, isToday } = req.body;

    if (!attendanceId)
      return res
        .status(400)
        .json({ success: false, message: "attendanceId is required" });

    const user = await User.findOne({ attendanceId: attendanceId });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found for this attendanceId",
      });
    }

    let query = {
      user: user?.id,
      isManual: true,
    };

    if (isToday === "true") {
      const today = moment().format("DD-MM-YYYY");
      query.date = today;

      const attendance = await Attendance.findOne(query).populate("user");

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message: "No manual attendance found for today",
        });
      }

      let punches = countPunches(attendance);

      return res.status(200).json({
        success: true,
        type: "TODAY_ONLY",
        totalPunches: punches,
        attendance,
      });
    }

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "date is required when isToday=false",
      });
    }

    const [day, month, year] = date.split("-");
    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    const allManualAttendances = await Attendance.find({
      ...query,
      $expr: {
        $and: [
          {
            $eq: [
              {
                $month: {
                  $dateFromString: { dateString: "$date", format: "%d-%m-%Y" },
                },
              },
              selectedMonth,
            ],
          },
          {
            $eq: [
              {
                $year: {
                  $dateFromString: { dateString: "$date", format: "%d-%m-%Y" },
                },
              },
              selectedYear,
            ],
          },
        ],
      },
    }).populate("user");

    if (allManualAttendances.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No manual attendance found for this month",
      });
    }

    const monthlyData = allManualAttendances.map((att) => ({
      date: att.date,
      totalPunches: countPunches(att),
      attendance: att,
    }));

    return res.status(200).json({
      success: true,
      type: "FULL_MONTH",
      count: monthlyData.length,
      data: monthlyData,
    });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

function countPunches(attendance) {
  let punches = 0;

  if (attendance.checkIn) punches++;
  if (attendance.checkOut) punches++;
  if (attendance.breakIn) punches++;
  if (attendance.breakOut) punches++;

  if (attendance.tempBreaks?.length) {
    attendance.tempBreaks.forEach((tb) => {
      if (tb.breakIn) punches++;
      if (tb.breakOut) punches++;
    });
  }

  return punches;
}

export const saveMonthlyAttendance = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const attendanceArray = req.body.attendanceData;
    if (!attendanceArray || !Array.isArray(attendanceArray)) {
      throw new Error("Invalid attendance data");
    }

    const firstDateParts = attendanceArray[0].date.split("-");
    const month = parseInt(firstDateParts[1], 10) - 1;
    const year = parseInt(firstDateParts[2], 10);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    if (attendanceArray.length !== daysInMonth) {
      throw new Error(
        `Incomplete month data: expected ${daysInMonth} days, received ${attendanceArray.length}`
      );
    }

    const seenDates = new Set();

    for (const record of attendanceArray) {
      if (!record.attendanceId || !record.date || !record.status) {
        throw new Error(`Missing required fields for date: ${record.date}`);
      }

      const uniqueKey = `${record.attendanceId}_${record.date}`;
      if (seenDates.has(uniqueKey)) {
        throw new Error(`Duplicate date found in request: ${record.date}`);
      }
      seenDates.add(uniqueKey);

      const user = await User.findOne({ attendanceId: record.attendanceId });
      if (!user)
        throw new Error(
          `User not found for attendanceId: ${record.attendanceId}`
        );

      await Attendance.findOneAndUpdate(
        { user: user._id, date: record.date },
        {
          $set: {
            user: user._id,
            name: user.name,
            date: record.date,
            day: record.day,
            checkIn: record.checkIn || null,
            checkOut: record.checkOut || null,
            breakIn: record.breakIn || null,
            breakOut: record.breakOut || null,
            tempBreaks: record.tempBreaks || [],
            totalHours: Number(record.totalHours) || 0,
            workingHours: Number(record.workingHours) || 0,
            status: record.status,
          },
        },
        {
          upsert: true,
          new: true,
          session,
        }
      );
    }

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      success: true,
      message: "Monthly attendance saved/updated successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAttendanceSummary = async (req, res) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const startDate = new Date(currentYear, currentMonth, 1);
    const endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    const totalEmployees = await User.countDocuments({
      role: "employee",
      status: "active",
    });
    const totalLogs = await Attendance.countDocuments({
      date: {
        $gte: startDate.toISOString().split("T")[0],
        $lte: endDate.toISOString().split("T")[0],
      },
    });

    const avgAttendance = totalEmployees
      ? (totalLogs / totalEmployees).toFixed(2)
      : 0;

    const monthName = startDate.toLocaleString("default", { month: "long" });

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        totalLogs,
        avgAttendance: Number(avgAttendance),
        month: monthName,
        year: currentYear,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance summary",
    });
  }
};

// export const getUserAttendance = async (req, res) => {
//   try {
//     let { userId, month, year } = req.body;

//     if (!userId || !month || !year) {
//       return res.status(400).json({
//         success: false,
//         message: "userId, month and year are required",
//       });
//     }

//     const user = await User.findById(userId);

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     const totalDaysInMonth = moment(
//       `${year}-${month}`,
//       "YYYY-MM"
//     ).daysInMonth();

//     const matchStage = {
//       user: user._id,
//       $expr: {
//         $and: [
//           {
//             $eq: [
//               {
//                 $month: {
//                   $dateFromString: { dateString: "$date", format: "%Y-%m-%d" },
//                 },
//               },
//               Number(month),
//             ],
//           },
//           {
//             $eq: [
//               {
//                 $year: {
//                   $dateFromString: { dateString: "$date", format: "%Y-%m-%d" },
//                 },
//               },
//               Number(year),
//             ],
//           },
//         ],
//       },
//     };

//     const attendanceRecords = await Attendance.find(matchStage)
//       .sort({ createdAt: -1 })
//       .lean();

//     if (attendanceRecords.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No attendance found for this user in this month",
//       });
//     }

//     const pipeline = [
//       { $match: matchStage },
//       {
//         $group: {
//           _id: "$user",
//           presentDays: {
//             $sum: {
//               $cond: [
//                 { $in: ["$status", ["Present", "Late", "Half-Day"]] },
//                 1,
//                 0,
//               ],
//             },
//           },
//           totalHours: { $sum: "$totalHours" },
//           workingHours: { $sum: "$workingHours" },
//           statuses: { $push: "$status" },
//         },
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "_id",
//           foreignField: "_id",
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },
//     ];

//     const data = await Attendance.aggregate(pipeline);
//     const item = data[0];

//     const userStatusSummary = {};
//     item.statuses.forEach((s) => {
//       userStatusSummary[s] = (userStatusSummary[s] || 0) + 1;
//     });

//     const absentDays = totalDaysInMonth - item.statuses.length;
//     if (absentDays > 0) userStatusSummary["Absent"] = absentDays;

//     const avgTotalHours =
//       item.presentDays > 0
//         ? Number((item.totalHours / item.presentDays).toFixed(2))
//         : 0;

//     const avgWorkingHours =
//       item.presentDays > 0
//         ? Number((item.workingHours / item.presentDays).toFixed(2))
//         : 0;

//     const summary = {
//       user: item.user,
//       totalDays: totalDaysInMonth,
//       presentDays: item.presentDays,
//       absentDays,
//       totalHours: Number(item.totalHours.toFixed(2)),
//       workingHours: Number(item.workingHours.toFixed(2)),
//       avgTotalHours,
//       avgWorkingHours,
//       statusSummary: userStatusSummary,
//     };

//     return res.status(200).json({
//       success: true,
//       attendance: attendanceRecords,
//       summary,
//     });
//   } catch (error) {
//     console.error("Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

export const getUserAttendance = async (req, res) => {
  try {
    let { userId, month, year } = req.body;

    if (!userId || !month || !year) {
      return res.status(400).json({
        success: false,
        message: "userId, month and year are required",
      });
    }

    const user = await User.findOne({ attendanceId: userId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const totalDaysInMonth = moment(
      `${year}-${month}`,
      "YYYY-MM"
    ).daysInMonth();

    const matchStage = {
      user: user._id,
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
    };

    const attendanceRecords = await Attendance.find(matchStage)
      .sort({ date: 1 })
      .lean();

    if (attendanceRecords.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No attendance found for this user in this month",
      });
    }

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: "$user",
          presentDays: {
            $sum: {
              $cond: [
                { $in: ["$status", ["Present", "Late", "Half-Day"]] },
                1,
                0,
              ],
            },
          },
          totalHours: { $sum: "$totalHours" },
          workingHours: { $sum: "$workingHours" },
          statuses: { $push: "$status" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
    ];

    const data = await Attendance.aggregate(pipeline);
    const item = data[0];

    const userStatusSummary = {};
    item.statuses.forEach((s) => {
      userStatusSummary[s] = (userStatusSummary[s] || 0) + 1;
    });

    const absentDays = totalDaysInMonth - item.statuses.length;
    if (absentDays > 0) userStatusSummary["Absent"] = absentDays;

    const avgTotalHours =
      item.presentDays > 0
        ? Number((item.totalHours / item.presentDays).toFixed(2))
        : 0;

    const avgWorkingHours =
      item.presentDays > 0
        ? Number((item.workingHours / item.presentDays).toFixed(2))
        : 0;

    const summary = {
      user: item.user,
      totalDays: totalDaysInMonth,
      presentDays: item.presentDays,
      absentDays,
      totalHours: Number(item.totalHours.toFixed(2)),
      workingHours: Number(item.workingHours.toFixed(2)),
      avgTotalHours,
      avgWorkingHours,
      statusSummary: userStatusSummary,
    };

    return res.status(200).json({
      success: true,
      attendance: attendanceRecords,
      summary,
    });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const markAttendance = async (req, res) => {
  try {
    const { userId, role } = req.user;

    const { isManual = false } = req.body;
    if (!userId)
      return res
        .status(400)
        .json({ success: false, message: "userId is required" });
    if (role == "admin") {
      return res
        .status(400)
        .json({ error: "admin is not allowed to mark attendance" });
    }
    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    if (!user.remoteMarkattendance) {
      return res
        .status(400)
        .json({ error: "you are not allowed to mark attendance" });
    }
    const now = moment();
    const nowTime = now.format("HH:mm");
    const todayStr = now.format("DD-MM-YYYY");
    const day = now.format("dddd");

    let attendance = await Attendance.findOne({ user: userId, date: todayStr });

    const convertToReadable = (decimalHours) => {
      const hours = Math.floor(decimalHours);
      const minutes = Math.round((decimalHours - hours) * 60);
      return `${hours}h ${minutes}m`;
    };

    const calculateWorkingHours = (att) => {
      if (!att.checkIn || !att.checkOut) return;

      const checkInTime = moment(
        `${att.date} ${att.checkIn}`,
        "DD-MM-YYYY HH:mm"
      );
      const checkOutTime = moment(
        `${att.date} ${att.checkOut}`,
        "DD-MM-YYYY HH:mm"
      );
      const totalMinutes = Math.max(
        0,
        checkOutTime.diff(checkInTime, "minutes")
      );

      let breaks = [];
      if (att.breakIn && att.breakOut)
        breaks.push({ start: att.breakIn, end: att.breakOut });
      att.tempBreaks.forEach((t) => {
        if (t.breakIn && t.breakOut)
          breaks.push({ start: t.breakIn, end: t.breakOut });
      });

      breaks = breaks
        .map((b) => ({
          start: moment(`${att.date} ${b.start}`, "DD-MM-YYYY HH:mm"),
          end: moment(`${att.date} ${b.end}`, "DD-MM-YYYY HH:mm"),
        }))
        .filter((b) => b.end.isAfter(b.start));

      breaks.sort((a, b) => a.start - b.start);

      const mergedBreaks = [];
      for (let b of breaks) {
        if (!mergedBreaks.length) mergedBreaks.push(b);
        else {
          const last = mergedBreaks[mergedBreaks.length - 1];
          if (b.start <= last.end) last.end = moment.max(last.end, b.end);
          else mergedBreaks.push(b);
        }
      }

      const breakMinutes = mergedBreaks.reduce(
        (sum, b) => sum + b.end.diff(b.start, "minutes"),
        0
      );
      const workingMinutes = Math.max(0, totalMinutes - breakMinutes);

      att.totalHours = +(totalMinutes / 60).toFixed(2);
      att.workingHours = +(workingMinutes / 60).toFixed(2);
      att.totalHoursReadable = convertToReadable(att.totalHours);
      att.workingHoursReadable = convertToReadable(att.workingHours);
    };

    if (!attendance) {
      attendance = await Attendance.create({
        user: userId,
        name: user.name,
        date: todayStr,
        day,
        checkIn: nowTime,
        checkOut: null,
        breakIn: null,
        breakOut: null,
        tempBreaks: [],
        status: now.hour() >= 11 ? "Late" : "Present",
        isManual,
      });

      return res.status(200).json({
        success: true,
        action: "CHECK_IN",
        message: "Check-in successful",
        data: attendance,
      });
    }

    if (!attendance.checkOut) {
      attendance.checkOut = nowTime;
      calculateWorkingHours(attendance);
      await attendance.save();
      return res.status(200).json({
        success: true,
        action: "CHECK_OUT",
        data: attendance,
      });
    }

    const previousTime = attendance.checkOut;
    let action = "";

    if (!attendance.breakIn || !attendance.breakOut) {
      if (!attendance.breakIn) {
        attendance.breakIn = previousTime;
        action = "BREAK_IN";
      } else {
        attendance.breakOut = previousTime;
        action = "BREAK_OUT";
      }
    } else {
      const lastTemp = attendance.tempBreaks[attendance.tempBreaks.length - 1];
      if (!lastTemp || lastTemp.breakOut) {
        attendance.tempBreaks.push({
          breakIn: previousTime,
          breakOut: null,
          duration: 0,
        });
        action = "TEMP_BREAK_IN";
      } else {
        lastTemp.breakOut = previousTime;
        lastTemp.duration = moment(
          `${attendance.date} ${lastTemp.breakOut}`,
          "DD-MM-YYYY HH:mm"
        ).diff(
          moment(`${attendance.date} ${lastTemp.breakIn}`, "DD-MM-YYYY HH:mm"),
          "minutes"
        );
        action = "TEMP_BREAK_OUT";
      }
    }

    attendance.checkOut = nowTime;

    calculateWorkingHours(attendance);
    await attendance.save();

    return res.status(200).json({ success: true, action, data: attendance });
  } catch (error) {
    console.log("Attendance Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMonthlyUserSummary = async (req, res) => {
  try {
    let { page = 1, limit = 10, month, year } = req.body;

    page = Number(page);
    limit = Number(limit);

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "month and year are required in request body",
      });
    }

    const totalDaysInMonth = moment(
      `${year}-${month}`,
      "YYYY-MM"
    ).daysInMonth();

    const matchStage = {
      $expr: {
        $and: [
          {
            $eq: [
              {
                $month: {
                  $dateFromString: { dateString: "$date", format: "%d-%m-%Y" },
                },
              },
              Number(month),
            ],
          },
          {
            $eq: [
              {
                $year: {
                  $dateFromString: { dateString: "$date", format: "%d-%m-%Y" },
                },
              },
              Number(year),
            ],
          },
        ],
      },
    };

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: "$user",
          presentDays: {
            $sum: {
              $cond: [
                { $in: ["$status", ["Present", "Late", "Half-Day"]] },
                1,
                0,
              ],
            },
          },
          totalHours: { $sum: "$totalHours" },
          workingHours: { $sum: "$workingHours" },
          statuses: { $push: "$status" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      // Exclude admins
      { $match: { "user.role": { $ne: "admin" } } },
      { $sort: { totalHours: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
    ];

    const data = await Attendance.aggregate(pipeline);

    const totalRecordsAgg = await Attendance.aggregate([
      { $match: matchStage },
      {
        $group: { _id: "$user" },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: { "user.role": { $ne: "admin" } } },
      { $count: "total" },
    ]);

    const totalRecords =
      totalRecordsAgg.length > 0 ? totalRecordsAgg[0].total : 0;

    const users = [];
    const summary = {
      totalDays: totalDaysInMonth,
      totalHours: 0,
      workingHours: 0,
      statusCounts: {},
    };

    data.forEach((item) => {
      const userStatusSummary = {};
      item.statuses.forEach((s) => {
        userStatusSummary[s] = (userStatusSummary[s] || 0) + 1;
        summary.statusCounts[s] = (summary.statusCounts[s] || 0) + 1;
      });

      const absentDays = totalDaysInMonth - item.statuses.length;

      if (absentDays > 0) {
        userStatusSummary["Absent"] = absentDays;
        summary.statusCounts["Absent"] =
          (summary.statusCounts["Absent"] || 0) + absentDays;
      }

      users.push({
        user: item.user,
        totalDays: totalDaysInMonth,
        totalHours: Number(item.totalHours.toFixed(2)),
        workingHours: Number(item.workingHours.toFixed(2)),
        statusSummary: userStatusSummary,
      });

      summary.totalHours += item.totalHours;
      summary.workingHours += item.workingHours;
    });

    summary.totalHours = Number(summary.totalHours.toFixed(2));
    summary.workingHours = Number(summary.workingHours.toFixed(2));
    console.log(
      page,
      limit,
      { totalPages: Math.ceil(totalRecords / limit) },
      { totalEmployee: totalRecords },
      users,
      summary
    );
    return res.status(200).json({
      page,
      limit,
      totalPages: Math.ceil(totalRecords / limit),
      totalEmployee: totalRecords,
      users,
      summary,
      month,
      year,
    });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

function randomTime(startHour, endHour) {
  const hour = Math.floor(Math.random() * (endHour - startHour) + startHour);
  const minute = Math.floor(Math.random() * 60);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function timeToMinutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export const generateMonthlyAttendance = async (req, res) => {
  try {
    const { userId, month, year } = req.body;

    if (!userId || !month || !year) {
      return res.status(400).json({
        success: false,
        message: "userId, month, and year are required",
      });
    }

    const user = await User.findById(userId).select("name");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const daysInMonth = new Date(year, month, 0).getDate();

    const statuses = ["Present", "Absent", "Leave", "Half-Day", "Late"];
    const attendanceDocs = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month - 1, day);

      // Format date as DD-MM-YYYY
      const formattedDate = `${String(day).padStart(2, "0")}-${String(
        month
      ).padStart(2, "0")}-${year}`;

      const dayName = dateObj.toLocaleString("en-US", { weekday: "long" });

      let status =
        dayName === "Saturday" || dayName === "Sunday"
          ? "Weekend"
          : statuses[Math.floor(Math.random() * statuses.length)];

      let checkIn = null,
        checkOut = null,
        breakIn = null,
        breakOut = null,
        tempBreaks = [],
        workingHours = 0,
        totalHours = 0;

      if (status === "Present" || status === "Late") {
        checkIn = status === "Late" ? randomTime(9, 10) : randomTime(8, 9);
        checkOut = randomTime(17, 19);

        breakIn = "13:00"; // 1 PM
        breakOut = "14:00"; // 2 PM

        const tempBreakCount = Math.floor(Math.random() * 3);
        for (let i = 0; i < tempBreakCount; i++) {
          const tIn = randomTime(12, 16);
          const tOut = randomTime(12, 16);
          const diff = Math.abs(timeToMinutes(tOut) - timeToMinutes(tIn)) || 10;

          tempBreaks.push({
            breakIn: tIn,
            breakOut: tOut,
            duration: diff,
          });
        }

        const checkInMin = timeToMinutes(checkIn);
        const checkOutMin = timeToMinutes(checkOut);
        const mainBreak = 60; // 1 hour lunch

        const tempBreakMinutes = tempBreaks.reduce(
          (sum, b) => sum + b.duration,
          0
        );

        totalHours =
          (checkOutMin - checkInMin - mainBreak - tempBreakMinutes) / 60;
        workingHours = totalHours;
      }

      attendanceDocs.push({
        user: userId,
        name: user.name,
        date: formattedDate, // DD-MM-YYYY
        day: dayName,

        checkIn,
        checkOut,
        breakIn,
        breakOut,

        tempBreaks,
        actionIndex: 0,

        totalHours: Number(totalHours.toFixed(1)),
        workingHours: Number(workingHours.toFixed(1)),

        status,
        isManual: false,
      });
    }

    await Attendance.insertMany(attendanceDocs);

    return res.status(200).json({
      success: true,
      message: "Monthly attendance generated successfully",
      totalRecords: attendanceDocs.length,
    });
  } catch (err) {
    console.error("Attendance Seeder Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// export const getAttendanceById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     console.log("id...", id);

//     const user = await User.findOne({ attendanceId: id }).populate(
//       "departmentId"
//     );
//     console.log("user...", user);

//     if (!user) {
//       return res.status(404).json({

//         message: "User not found for this attendanceId",
//       });
//     }

//     const userResponse = user.toObject();
//     delete userResponse.password;

//     const today = new Date();
//     const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
//     const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

//     console.log("today...", today);
//     console.log("monthStart...", monthStart);
//     console.log("monthEnd...", monthEnd);

//     const monthlyAttendance = await Attendance.findOne({
//       user: user._id,
//       isManual: false,
//       $expr: {
//         $and: [
//           {
//             $gte: [
//               { $dateFromString: { dateString: "$date", format: "%d-%m-%Y" } },
//               monthStart,
//             ],
//           },
//           {
//             $lte: [
//               { $dateFromString: { dateString: "$date", format: "%d-%m-%Y" } },
//               monthEnd,
//             ],
//           },
//         ],
//       },
//     });

//     console.log("monthlyAttendance...", monthlyAttendance);

//     const monthlyUploaded = Boolean(monthlyAttendance);

//     return res.status(200).json({
//       success: true,
//       user: userResponse,
//       monthlyUploaded,
//     });
//   } catch (error) {
//     console.error("Error fetching user:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

export const getAttendanceById = async (req, res) => {
  try {
    const { id, month, year } = req.params;

    console.log("attendanceId:", id);

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "month and year are required",
      });
    }

    const user = await User.findOne({ attendanceId: id }).populate(
      "departmentId"
    );

    console.log("user found:", user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found for this attendanceId",
      });
    }

    const userResponse = user.toObject();
    delete userResponse.password;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    console.log("startDate:", startDate);
    console.log("endDate:", endDate);

    const monthlyAttendance = await Attendance.find({
      user: user._id,
      isManual: false,
      $expr: {
        $and: [
          {
            $gte: [
              { $dateFromString: { dateString: "$date", format: "%d-%m-%Y" } },
              startDate,
            ],
          },
          {
            $lte: [
              { $dateFromString: { dateString: "$date", format: "%d-%m-%Y" } },
              endDate,
            ],
          },
        ],
      },
    });

    console.log("monthlyAttendance count:", monthlyAttendance.length);

    const monthlyUploaded = monthlyAttendance.length > 0;

    return res.status(200).json({
      success: true,
      user: userResponse,
      monthlyUploaded,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
