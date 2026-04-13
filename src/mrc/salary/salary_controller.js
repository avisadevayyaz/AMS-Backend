import User from "../user/user_model.js";
import Salary from "./salary_model.js";

export const createSalary = async (req, res) => {
  try {
    const { userId } = req.user;

    const { employeeId, basicSalary, allowances } = req.body;
    console.log(req.body);
    if (!basicSalary || !allowances) {
      return res
        .status(400)
        .json({ message: "allownces & basicSalary required" });
    }

    const user = await User.findById(employeeId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const existingSalary = await Salary.findOne({userId: employeeId });
    console.log(existingSalary);
    if (existingSalary) {
      return res
        .status(400)
        .json({ error: "salary already exists of this user,update that..." });
    }
    const salary = await Salary.create({
      userId: employeeId,
      basicSalary,
      allowances,
    });

    res.status(201).json({ data: salary });
  } catch (error) {
    console.error("Error creating salary:", error);
    res.status(500).json({ message: error.message });
  }
};

// export const getAllSalaries = async (req, res) => {
//   try {
//     const { email, name, page = 1, limit = 10 } = req.body;

//     const salaries = await Salary.find()
//       .populate({
//         path: "userId",
//         select: "name email",
//         match: {
//           ...(email && { email: { $regex: email, $options: "i" } }),
//           ...(name && { name: { $regex: name, $options: "i" } }),
//         },
//       })
//       .skip((page - 1) * limit)
//       .limit(limit);

//     const filteredSalaries = salaries.filter((s) => s.userId !== null);

//     const formatted = filteredSalaries.map((item) => {
//       const allowances = item.allowances || {};
//       const allowancesTotal =
//         (allowances.internet || 0) +
//         (allowances.transport || 0) +
//         (allowances.other || 0);

//       return {
//         userId: item.userId,
//         totalSalary: (item.basicSalary || 0) + allowancesTotal,
//       };
//     });

//     res.status(200).json({
//       data: formatted,
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         results: formatted.length,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching salaries:", error);
//     res.status(500).json({ message: error.message });
//   }
// };

export const getSalaryByUserId = async (req, res) => {
  try {
    const { userId } = req.user;
    const salary = await Salary.findOne({ userId }).populate(
      "userId",
      "name email"
    );

    if (!salary) {
      return res
        .status(404)
        .json({ message: "Salary not found for this user" });
    }

    res.status(200).json({ data: salary });
  } catch (error) {
    console.error("Error fetching salary:", error);
    res.status(500).json({ message: error.message });
  }
};

export const updateSalary = async (req, res) => {
  try {
    const { userId } = req.user;
    const { employeeId, basicSalary, allowances } = req.body;

    const salary = await Salary.findOneAndUpdate(
      { userId: employeeId },
      { basicSalary, allowances },
      { new: true }
    );

    if (!salary) {
      return res.status(404).json({ message: "Salary not foundfggg" });
    }

    res.status(200).json({ data: salary });
  } catch (error) {
    console.error("Error updating salary:", error);
    res.status(500).json({ message: error.message });
  }
};

export const deleteSalary = async (req, res) => {
  try {
    const salary = await Salary.findOneAndDelete({ userId: req.params.userId });

    if (!salary) {
      return res.status(404).json({ message: "Salary not found" });
    }

    res.status(200).json({ message: "Salary deleted successfully" });
  } catch (error) {
    console.error("Error deleting salary:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// export const getAllSalaries = async (req, res) => {
//   try {
//     const { search = "", page = 1, limit = 10 } = req.body;

//     const regex = new RegExp(search, "i");

//     const salaries = await Salary.find()
//       .populate({
//         path: "userId",
//         select: "name email",
//         match: {
//           $or: [{ name: { $regex: regex } }, { email: { $regex: regex } }],
//         },
//       })
//       .skip((page - 1) * limit)
//       .limit(limit);

//     const filtered = salaries.filter((s) => s.userId !== null);

//     let totalEmployees = filtered.length;
//     let totalBasicSalary = 0;
//     let totalAllowances = 0;

//     filtered.forEach((item) => {
//       const a = item.allowances || {};
//       const allowTotal =
//         (a.internet || 0) + (a.transport || 0) + (a.other || 0);

//       totalBasicSalary += item.basicSalary || 0;
//       totalAllowances += allowTotal;
//     });
    
//     const totals = {
//       totalEmployees,
//       totalBasicSalary,
//       totalAllowances,
//       totalSalary: totalBasicSalary + totalAllowances,
//     };

//     const salaryDetails = filtered.map((item) => {
//       const a = item.allowances || {};
//       const allowTotal =
//         (a.internet || 0) + (a.transport || 0) + (a.other || 0);

//       return {
//         userId: item.userId,
//         basicSalary: item.basicSalary || 0,
//         allowances: {
//           internet: a.internet || 0,
//           transport: a.transport || 0,
//           other: a.other || 0,
//           totalAllowances: allowTotal,
//         },
//         totalSalary: (item.basicSalary || 0) + allowTotal,
//       };
//     });

//     return res.status(200).json({
//       data: {
//         ...totals,
//         salaryDetails,
//       },
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         results: filtered.length,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching salaries:", error);
//     res.status(500).json({ message: error.message });
//   }
// };



// export const getAllSalaries = async (req, res) => {
//   try {
//     const { search = "", page = 1, limit = 10 } = req.body;
//     const regex = new RegExp(search, "i");

//     // Step 1: Get all unique userIds matching search
//     const uniqueUsersAggregate = await Salary.aggregate([
//       {
//         $lookup: {
//           from: "users",
//           localField: "userId",
//           foreignField: "_id",
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },
//       {
//         $match: {
//           $or: [{ "user.name": { $regex: regex } }, { "user.email": { $regex: regex } }],
//         },
//       },
//       { $group: { _id: "$userId" } },
//     ]);

//     const totalEmployees = uniqueUsersAggregate.length;

//     // Step 2: Fetch paginated salary data for unique users
//     const skip = (page - 1) * limit;
//     const salaries = await Salary.aggregate([
//       {
//         $lookup: {
//           from: "users",
//           localField: "userId",
//           foreignField: "_id",
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },
//       {
//         $match: {
//           $or: [{ "user.name": { $regex: regex } }, { "user.email": { $regex: regex } }],
//         },
//       },
//       {
//         $group: {
//           _id: "$userId",
//           user: { $first: "$user" },
//           basicSalary: { $first: "$basicSalary" },
//           allowances: { $first: "$allowances" },
//         },
//       },
//       { $skip: skip },
//       { $limit: limit },
//     ]);

//     let totalBasicSalary = 0;
//     let totalAllowances = 0;

//     const filtered = salaries.map((item) => {
//       const a = item.allowances || {};
//       const allowTotal = (a.internet || 0) + (a.transport || 0) + (a.other || 0);

//       totalBasicSalary += item.basicSalary || 0;
//       totalAllowances += allowTotal;

//       return {
//         userId: item._id,
//         name: item.user.name,
//         email: item.user.email,
//         basicSalary: item.basicSalary || 0,
//         allowances: {
//           internet: a.internet || 0,
//           transport: a.transport || 0,
//           other: a.other || 0,
//           totalAllowances: allowTotal,
//         },
//         totalSalary: (item.basicSalary || 0) + allowTotal,
//       };
//     });

//     return res.status(200).json({
//       data: {
//         totalEmployees,
//         totalBasicSalary,
//         totalAllowances,
//         totalSalary: totalBasicSalary + totalAllowances,
//         salaryDetails: filtered,
//       },
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         results: filtered.length,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching salaries:", error);
//     res.status(500).json({ message: error.message });
//   }
// };
export const getAllSalaries = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.body;
    const regex = new RegExp(search, "i");

    // Step 1: Aggregate salaries grouped by userId for salaryDetails
    const salariesAggregate = await Salary.aggregate([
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
          $or: [{ "user.name": { $regex: regex } }, { "user.email": { $regex: regex } }],
        },
      },
      {
        $group: {
          _id: "$userId",
          name: { $first: "$user.name" },
          email: { $first: "$user.email" },
          basicSalary: { $sum: "$basicSalary" },
          allowances: {
            $sum: {
              $add: [
                { $ifNull: ["$allowances.internet", 0] },
                { $ifNull: ["$allowances.transport", 0] },
                { $ifNull: ["$allowances.other", 0] },
              ],
            },
          },
          internet: { $sum: { $ifNull: ["$allowances.internet", 0] } },
          transport: { $sum: { $ifNull: ["$allowances.transport", 0] } },
          other: { $sum: { $ifNull: ["$allowances.other", 0] } },
        },
      },
      { $sort: { basicSalary: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: parseInt(limit) },
    ]);

    // Step 2: Count total salary documents (ignoring search filter)
    const totalEmployees = await Salary.countDocuments();

    let totalBasicSalary = 0;
    let totalAllowances = 0;

    const salaryDetails = salariesAggregate.map((item) => {
      totalBasicSalary += item.basicSalary;
      totalAllowances += item.allowances;

      return {
        userId: {
          _id: item._id,
          name: item.name,
          email: item.email,
        },
        basicSalary: item.basicSalary,
        allowances: {
          internet: item.internet,
          transport: item.transport,
          other: item.other,
          totalAllowances: item.allowances,
        },
        totalSalary: item.basicSalary + item.allowances,
      };
    });

    return res.status(200).json({
      data: {
        totalEmployees,       // total salary docs in collection
        totalBasicSalary,
        totalAllowances,
        totalSalary: totalBasicSalary + totalAllowances,
        salaryDetails,
      },
      pagination: {
        page: Number(page),
        limit: Number(limit),
        results: salaryDetails.length,
      },
    });
  } catch (error) {
    console.error("Error fetching salaries:", error);
    res.status(500).json({ message: error.message });
  }
};

