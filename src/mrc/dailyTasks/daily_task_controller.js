import { DailyTask } from "./daily_task_model.js";
import User from "../user/user_model.js"
import moment from "moment";
import Department from "../department/department_model.js";

export const upsertDailyTask = async (req, res) => {
  try {
    const { userId } = req.user;

    const { date, tasks = [], notes } = req.body;

    if (!userId || !date) {
      return res.status(400).json({
        error: "employeeId and date are required",
      });
    }

    for (let t of tasks) {
      if (!t.title) {
        return res.status(400).json({
          error: "Each task must include a title",
        });
      }
    }

    const taskDoc = await DailyTask.findOneAndUpdate(
      { userId, date },
      { tasks, notes },
      { new: true, upsert: true }
    );

    res.status(200).json({
      message: "Daily tasks saved successfully",
      data: taskDoc,
    });
  } catch (error) {
    console.error("Error in upsertDailyTask:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

export const getDailyTask = async (req, res) => {
  try {
    const { userId, date } = req.body;

    if (!userId || !date) {
      return res.status(400).json({
        error: "userid and date are required",
      });
    }

    const taskDoc = await DailyTask.findOne({ userId, date });

    if (!taskDoc) {
      return res.status(404).json({
        error: "No tasks found for this employee on this date",
      });
    }

    res.status(200).json({
      data: taskDoc,
    });
  } catch (error) {
    console.error("Error in getDailyTask:", error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
};



export const getMonthlyTasks = async (req, res) => {
  try {
    const {
      userId,
      month,
      year,
      searchDate,  
      page = 1,
      limit = 10,
    } = req.body;

    if (!userId || !month || !year) {
      return res.status(400).json({
        error: "userId, month, and year are required",
      });
    }

    const skip = (page - 1) * limit;

    const query = {
      userId,
    };

    if (searchDate) {
      query.date = searchDate; 
    } else {
      const monthString = String(month).padStart(2, "0"); 
      query.date = { $regex: `^${year}-${monthString}` };
    }

    const tasks = await DailyTask.find(query)
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await DailyTask.countDocuments(query);

    res.status(200).json({
      count: tasks.length,
      totalCount: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: tasks,
    });

  } catch (error) {
    console.error("Error in getMonthlyTasks:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};


export const getDailyTasksByUsers = async (req, res) => {
  try {
    let { date, search = "", status, page = 1, limit = 10 } = req.body;

    date = date || moment().format("YYYY-MM-DD");
    page = Number(page);
    limit = Number(limit);
    const skip = (page - 1) * limit;

    const pipeline = [
      { $match: { date } },

      { $unwind: "$tasks" },

      ...(status ? [{ $match: { "tasks.status": status } }] : []),

      {
        $lookup: {
          from: "users",
          localField: "employeeId",
          foreignField: "_id",
          as: "employee",
        },
      },
      { $unwind: "$employee" },

      {
        $match: {
          $or: [
            { "employee.name": { $regex: search, $options: "i" } },
            { "employee.email": { $regex: search, $options: "i" } },
          ],
        },
      },

      { $sort: { "tasks.startTime": -1 } },

      { $skip: skip },
      { $limit: limit },

      {
        $project: {
          _id: 1,
          "tasks.title": 1,
          "tasks.description": 1,
          "tasks.status": 1,
          "tasks.startTime": 1,
          "tasks.endTime": 1,
          "employee.name": 1,
          "employee.email": 1,
        },
      },
    ];

    const tasks = await DailyTask.aggregate(pipeline);

    const countPipeline = [
      { $match: { date } },
      { $unwind: "$tasks" },
      ...(status ? [{ $match: { "tasks.status": status } }] : []),
      {
        $lookup: {
          from: "users",
          localField: "employeeId",
          foreignField: "_id",
          as: "employee",
        },
      },
      { $unwind: "$employee" },
      {
        $match: {
          $or: [
            { "employee.name": { $regex: search, $options: "i" } },
            { "employee.email": { $regex: search, $options: "i" } },
          ],
        },
      },
      { $count: "total" },
    ];

    const countResult = await DailyTask.aggregate(countPipeline);
    const totalRecords = countResult[0]?.total || 0;

    return res.status(200).json({
      success: true,
      count: tasks.length,
      totalRecords,
      currentPage: page,
      totalPages: Math.ceil(totalRecords / limit),
      data: tasks,
    });
  } catch (error) {
    console.error("Error fetching daily tasks:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};




// export const reviewDailyTask = async (req, res) => {
//   try {
//     const { taskId, status, remarks } = req.body;
//     const reviewerId = req.user?.userId;

//     if (!taskId || !status) {
//       return res.status(400).json({
    
//         error: "taskId and status are required",
//       });
//     }

//     if (!["approved", "rejected"].includes(status)) {
//       return res.status(400).json({
       
//         error: "Status must be 'approved' or 'rejected'",
//       });
//     }

//     if (!isValidId(taskId)) {
//       return res.status(400).json({
   
//         error: "Invalid taskId",
//       });
//     }

//     const updated = await DailyTask.findByIdAndUpdate(
//       taskId,
//       {
//         approvalStatus: status,
//         approvalRemarks: remarks || "",
//         approvedBy: reviewerId,
//       },
//       { new: true }
//     );

//     if (!updated) {
//       return res.status(404).json({
//         error: "Daily Task not found",
//       });
//     }

//     res.status(200).json({
//       message: "Daily task reviewed successfully",
//       data: updated,
//     });
//   } catch (error) {
//     console.error("Error in reviewDailyTask:", error);
//     res.status(500).json({
 
//       error: "Internal server error",
//     });
//   }
// };


export const reviewDailyTask = async (req, res) => {
  try {
    const { taskId, status, remarks } = req.body;
    const reviewerId = req.user?.userId;
    const reviewerRole = req.user?.role;

    if (!taskId || !status) {
      return res.status(400).json({
        error: "taskId and status are required",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        error: "Status must be 'approved' or 'rejected'",
      });
    }


    const dailyTask = await DailyTask.findById(taskId);
    if (!dailyTask) {
      return res.status(404).json({ error: "Daily Task not found" });
    }

    const employee = await User.findById(dailyTask.userId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const department = await Department.findById(employee.departmentId);
    const isReviewerManager = department?.manager?.toString() === reviewerId.toString();
    const isAdmin = reviewerRole === "admin";

    if (!isReviewerManager && !isAdmin) {
      return res.status(403).json({
        error: "Only Admin or Manager can review this task",
      });
    }

    dailyTask.approvalStatus = status;
    dailyTask.approvedBy = reviewerId;
    dailyTask.approvalRemarks = remarks || "";
    dailyTask.reviewedAt = new Date();

    await dailyTask.save();

    res.status(200).json({
      message: "Daily task reviewed successfully",
      data: dailyTask,
    });
  } catch (error) {
    console.error("Error in reviewDailyTask:", error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
};
