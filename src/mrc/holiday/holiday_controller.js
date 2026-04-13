import Holiday from "./holiday_model.js";
import emailTemplates from "../../utils/emailTemplates.js";
import { sendEmail } from "../../config/nodemailer.js";
import User from "../user/user_model.js";

export const createHoliday = async (req, res) => {
  try {
    const { name, dates, type, description, status } = req.body;

    if (!dates || !dates.length) {
      return res.status(400).json({
        message: "At least one date is required",
      });
    }

    const existingHoliday = await Holiday.findOne({
      dates: { $in: dates },
    });

    if (existingHoliday) {
      return res.status(400).json({
        message: "One or more holiday dates already exist",
      });
    }

    const holiday = new Holiday({
      name,
      dates,
      type,
      description,
      status,
    });

    await holiday.save();

    if (status === "active") {
      const employees = await User.find(
        { status: { $ne: "suspended" } },
        { email: 1 }
      );

      if (employees.length) {
        const emailTemplate = emailTemplates.holidayNotificationEmail(holiday);

        const mailOptions = {
          from: process.env.MAILER_USER,
          to: employees.map((u) => u.email),
          subject: emailTemplate.subject,
          html: emailTemplate.html,
        };

        try {
          await sendEmail(mailOptions);

          
          console.log("✅ Holiday email sent to employees");
        } catch (emailError) {
          console.error("❌ Holiday email error:", emailError);
        }
      }
    }

    return res.status(201).json({
      data: holiday,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: err.message,
    });
  }
};

// =========================WITH OUT SENDING MAIL CODE==================================================
// export const createHoliday = async (req, res) => {
//   try {
//     const { name, dates, type, description, status } = req.body;

//     if (!dates || !dates.length) {
//       return res.status(400).json({
//         message: "At least one date is required",
//       });
//     }

//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const invalidDate = dates.find((d) => {
//       const dateObj = new Date(d);
//       dateObj.setHours(0, 0, 0, 0);
//       return dateObj < today;
//     });

//     if (invalidDate) {
//       return res.status(400).json({
//         message: `Holiday date ${invalidDate} is in the past`,
//       });
//     }

//     const holiday = new Holiday({
//       name,
//       dates,
//       type,
//       description,
//       status,
//     });

//     await holiday.save();

//      if (status === "active") {
//       const employees = await User.find(
//         { status: { $ne: "suspended" } },
//         { email: 1 }
//       );

//       if (employees.length) {
//         const emailTemplate =
//           emailTemplates.holidayNotificationEmail(holiday);

//         const mailOptions = {
//           from: process.env.MAILER_USER,
//           to: employees.map((u) => u.email),
//           subject: emailTemplate.subject,
//           html: emailTemplate.html,
//         };

//         try {
//           await sendEmail(mailOptions);
//           console.log("✅ Holiday email sent to employees");
//         } catch (emailError) {
//           console.error("❌ Holiday email error:", emailError);
//         }
//       }
//     }
//     return res.status(201).json({
//       data: holiday,
//     });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({
//       message: err.message,
//     });
//   }
// };

// export const getHolidays = async (req, res) => {
//   try {
//     let { page = 1, limit = 10, status, month, name } = req.body;

//     page = parseInt(page);
//     limit = parseInt(limit);

//     const filter = {};

//     if (status && ["active", "inactive"].includes(status.toLowerCase())) {
//       filter.status = status.toLowerCase();
//     }

//     if (name && name.trim() !== "") {
//       filter.name = { $regex: name.trim(), $options: "i" };
//     }

//     let startDate, endDate;

//     if (month) {
//       if (!/^\d{4}-\d{2}$/.test(month)) {
//         return res.status(400).json({
//           success: false,
//           message: "Month must be in YYYY-MM format",
//         });
//       }

//       const [year, mon] = month.split("-").map(Number);

//       startDate = new Date(Date.UTC(year, mon - 1, 1));

//       endDate = new Date(Date.UTC(year, mon, 0));

//       filter.dates = { $gte: startDate, $lte: endDate };
//     }

//     const holidays = await Holiday.find(filter)
//       .skip((page - 1) * limit)
//       .limit(limit)
//       .sort({ dates: 1 })
//       .lean();

//     holidays.forEach((h) => {
//       h.totalDates = Array.isArray(h.dates) ? h.dates.length : 0;
//     });

//     const total = await Holiday.countDocuments(filter);

//     const summary = {};

//     const statusCounts = await Holiday.aggregate([
//       { $match: filter },
//       { $group: { _id: "$status", count: { $sum: 1 } } },
//     ]);
//     summary.statusCounts = statusCounts.reduce((acc, cur) => {
//       acc[cur._id] = cur.count;
//       return acc;
//     }, {});

//     const typeCounts = await Holiday.aggregate([
//       { $match: filter },
//       { $group: { _id: "$type", count: { $sum: 1 } } },
//     ]);
//     summary.typeCounts = typeCounts.reduce((acc, cur) => {
//       acc[cur._id] = cur.count;
//       return acc;
//     }, {});

//     summary.totalHolidays = total;

//     const dateRangeAgg = await Holiday.aggregate([
//       { $match: filter },
//       { $unwind: "$dates" },
//       {
//         $group: {
//           _id: null,
//           earliest: { $min: "$dates" },
//           latest: { $max: "$dates" },
//         },
//       },
//     ]);

//     const datesCountAgg = await Holiday.aggregate([
//       { $match: filter },
//       { $project: { datesCount: { $size: "$dates" } } },
//       {
//         $group: {
//           _id: null,
//           totalDates: { $sum: "$datesCount" },
//         },
//       },
//     ]);

//     summary.totalDatesCount = datesCountAgg[0]?.totalDates || 0;

//     summary.earliestHoliday = dateRangeAgg[0]?.earliest || null;
//     summary.latestHoliday = dateRangeAgg[0]?.latest || null;

//     const today = new Date();
//     const upcomingFilter = {
//       ...filter,
//       dates: { ...filter.dates, $gte: today },
//     };
//     const upcoming = await Holiday.find(upcomingFilter)
//       .sort({ dates: 1 })
//       .limit(1)
//       .lean();

//     if (upcoming.length) {
//       upcoming[0].totalDates = Array.isArray(upcoming[0].dates)
//         ? upcoming[0].dates.length
//         : 0;
//     }

//     summary.upcomingHoliday = upcoming[0] || null;

//     res.status(200).json({
//       success: true,
//       data: holidays,
//       pagination: {
//         total,
//         page,
//         limit,
//         totalPages: Math.ceil(total / limit),
//       },
//       summary,
//       monthRange: month ? { startDate, endDate } : null,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({
//       success: false,
//       message: err.message,
//     });
//   }
// };

export const getHolidayById = async (req, res) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findById(id).populate();

    if (!holiday)
      return res
        .status(404)
        .json({ success: false, message: "Holiday not found" });

    res.status(200).json({ success: true, data: holiday });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};


// export const updateHoliday = async (req, res) => {
//   try {
//     const { id, dates, ...updateData } = req.body;

//     if (!id) {
//       return res.status(400).json({
//         success: false,
//         message: "Holiday ID is required in the body",
//       });
//     }

//     if (dates && dates.length) {
//       const today = new Date();
//       today.setHours(0, 0, 0, 0);

//       const invalidDate = dates.find((d) => {
//         const dateObj = new Date(d);
//         dateObj.setHours(0, 0, 0, 0);
//         return dateObj < today;
//       });

//       if (invalidDate) {
//         return res.status(400).json({
//           success: false,
//           message: `Holiday date ${invalidDate} is in the past`,
//         });
//       }

//       updateData.dates = dates;
//     }

//     const holiday = await Holiday.findByIdAndUpdate(id, updateData, {
//       new: true,
//       runValidators: true,
//     });

//     if (!holiday) {
//       return res.status(404).json({
//         success: false,
//         message: "Holiday not found",
//       });
//     }



//     res.status(200).json({
//       success: true,
//       data: holiday,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({
//       success: false,
//       message: err.message,
//     });
//   }
// };
export const updateHoliday = async (req, res) => {
  try {
    const { id, dates, ...updateData } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Holiday ID is required in the body",
      });
    }

    if (dates && dates.length) {
      updateData.dates = dates;
    }

    const existingHoliday = await Holiday.findById(id);
    if (!existingHoliday) {
      return res.status(404).json({
        success: false,
        message: "Holiday not found",
      });
    }

    const previousStatus = existingHoliday.status;

    const holiday = await Holiday.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (previousStatus !== holiday.status) {
      const employees = await User.find(
        { status: { $ne: "suspended" } },
        { email: 1 }
      );

      if (employees.length) {
        let emailTemplate;
        let subjectPrefix = "";

        if (previousStatus === "inactive" && holiday.status === "active") {
          emailTemplate = emailTemplates.holidayNotificationEmail(holiday);
          subjectPrefix = "Upcoming Holiday: ";
        } else if (
          previousStatus === "active" &&
          holiday.status === "inactive"
        ) {
          emailTemplate = emailTemplates.holidayCancelledEmail(holiday);
          subjectPrefix = "Holiday Cancelled: ";
        }

        if (emailTemplate) {
          const mailOptions = {
            from: process.env.MAILER_USER,
            to: employees.map((u) => u.email),
            subject: subjectPrefix + holiday.name,
            html: emailTemplate.html,
          };

          try {
            await sendEmail(mailOptions);
            console.log(
              `✅ Holiday status email sent to employees (${holiday.status})`
            );
          } catch (emailError) {
            console.error("❌ Holiday email error:", emailError);
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      data: holiday,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByIdAndDelete(id);

    if (!holiday)
      return res
        .status(404)
        .json({ success: false, message: "Holiday not found" });

    res
      .status(200)
      .json({ success: true, message: "Holiday deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getHolidaysByMonth = async (req, res) => {
  try {
    let { month, year } = req.body;

    const now = new Date();

    month = month !== undefined ? parseInt(month, 10) - 1 : now.getMonth();
    year = year !== undefined ? parseInt(year, 10) : now.getFullYear();

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);

    const holidays = await Holiday.find({
      dates: {
        $elemMatch: { $gte: startDate, $lte: endDate },
      },
      status: "active",
    }).lean();

    const holidayDates = holidays.flatMap((h) =>
      h.dates.filter((d) => d >= startDate && d <= endDate)
    );

    res.status(200).json({
      success: true,
      dates: holidayDates,
      month: startDate.toLocaleString("default", { month: "long" }),
      year,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch holidays",
      error: error.message,
    });
  }
};

export const getHolidays = async (req, res) => {
  try {
    let { page = 1, limit = 10, status, month, name } = req.body;

    page = parseInt(page);
    limit = parseInt(limit);

    const filter = {};

    if (status && ["active", "inactive"].includes(status.toLowerCase())) {
      filter.status = status.toLowerCase();
    }

    if (name && name.trim() !== "") {
      filter.name = { $regex: name.trim(), $options: "i" };
    }

    let startDate, endDate;

    if (month) {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({
          success: false,
          message: "Month must be in YYYY-MM format",
        });
      }

      const [year, mon] = month.split("-").map(Number);

      startDate = new Date(Date.UTC(year, mon - 1, 1));
      endDate = new Date(Date.UTC(year, mon, 0));

      filter.dates = { $gte: startDate, $lte: endDate };
    } else {
      const year = new Date().getUTCFullYear();
      startDate = new Date(Date.UTC(year, 0, 1));
      endDate = new Date(Date.UTC(year, 11, 31));
      filter.dates = { $gte: startDate, $lte: endDate };
    }

    let holidays = await Holiday.find(filter).lean();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let h of holidays) {
      const allDatesPast = h.dates.every((d) => new Date(d) < today);

      if (allDatesPast && h.status === "active") {
        await Holiday.findByIdAndUpdate(h._id, { status: "inactive" });
        h.status = "inactive";
      }
    }

    holidays.sort((a, b) => {
      const aMin = new Date(a.dates[0]);
      const bMin = new Date(b.dates[0]);

      const aUpcoming = aMin >= today;
      const bUpcoming = bMin >= today;

      if (aUpcoming && !bUpcoming) return -1;
      if (!aUpcoming && bUpcoming) return 1;

      return aMin - bMin;
    });

    holidays.forEach((h) => {
      h.totalDates = Array.isArray(h.dates) ? h.dates.length : 0;
    });

    const total = holidays.length;
    const paginated = holidays.slice((page - 1) * limit, page * limit);

    const summary = {};

    const statusCounts = await Holiday.aggregate([
      { $match: filter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    summary.statusCounts = statusCounts.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    const typeCounts = await Holiday.aggregate([
      { $match: filter },
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]);
    summary.typeCounts = typeCounts.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    summary.totalHolidays = total;

    const dateRangeAgg = await Holiday.aggregate([
      { $match: filter },
      { $unwind: "$dates" },
      {
        $group: {
          _id: null,
          earliest: { $min: "$dates" },
          latest: { $max: "$dates" },
        },
      },
    ]);

    summary.earliestHoliday = dateRangeAgg[0]?.earliest || null;
    summary.latestHoliday = dateRangeAgg[0]?.latest || null;

    const datesCountAgg = await Holiday.aggregate([
      { $match: filter },
      { $project: { datesCount: { $size: "$dates" } } },
      {
        $group: {
          _id: null,
          totalDates: { $sum: "$datesCount" },
        },
      },
    ]);

    summary.totalDatesCount = datesCountAgg[0]?.totalDates || 0;

    const upcoming = holidays.filter((h) =>
      h.dates.some((d) => new Date(d) >= today)
    );

    summary.upcomingHoliday = upcoming.length ? upcoming[0] : null;

    res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      summary,
      monthRange: month ? { startDate, endDate } : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
