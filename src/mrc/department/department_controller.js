import Department from "./department_model.js";
import User from "../user/user_model.js";
import mongoose from "mongoose";

export const createDepartment = async (req, res) => {
  let {userId}=req.user;
const createdBy=userId
  const { name, description, manager } = req.body;

  try {
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const user = await User.findById(createdBy);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    const existingDepartment = await Department.findOne({ name });

    if (existingDepartment) {
      return res.status(400).json({
        success: false,
        message: "Department already exists",
      });
    }

    const department = await Department.create({
      name,
      description,
      manager,
      createdBy,
    });
    await department.populate("manager");

    res.status(200).json({
      success: true,
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create department",
      error: error.message,
    });
  }
};

export const getDepartments = async (req, res) => {
  try {
    const { limit = 10, currentPage = 1, search } = req.body;
    const query = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    const departments = await Department.find(query)
      .skip((currentPage - 1) * limit)
      .limit(limit)
      .populate("manager");
    const total = await Department.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: "Departments fetched successfully",
      departments: departments,
      totalDepartments: total,
      totalPages: totalPages,
      currentPage: currentPage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
      error: error.message,
    });
  }
};



export const getDepartmentById = async (req, res) => {
  const { id } = req.params;

  try {
    const department = await Department.findById(id)
      .populate("manager", "name email role status phone")
      .populate("createdBy", "name email role status phone");

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    const employees = await User.aggregate([
      {
        $match: {
          departmentId: new mongoose.Types.ObjectId(id),
          status: { $ne: "suspended" }, 
        },
      },

      {
        $lookup: {
          from: "salaries",
          localField: "_id",
          foreignField: "userId",
          as: "salary",
        },
      },

      {
        $addFields: {
          salary: { $arrayElemAt: ["$salary", 0] },
        },
      },

      {
        $project: {
          password: 0,
        },
      },
    ]);

    const totalEmployees = employees.length;
    const activeEmployees = employees.filter((emp) => emp.status === "active").length;
    const inactiveEmployees = employees.filter((emp) => emp.status === "inactive").length;

    // ------------------ Sum salaries excluding suspended ------------------
    const totalSalary = employees.reduce((sum, emp) => {
      const basic = emp?.salary?.basicSalary || 0;
      const allowances = emp?.salary?.allowances || {};
      const allowanceSum =
        (allowances.internet || 0) +
        (allowances.transport || 0) +
        (allowances.other || 0);

      return sum + basic + allowanceSum;
    }, 0);

    res.status(200).json({
      message: "Department fetched successfully",
      department,
      stats: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        totalSalary,
      },
      employees,
    });
  } catch (error) {
    console.error("getDepartmentById Error:", error);
    res.status(500).json({
      message: "Failed to fetch department",
      error: error.message,
    });
  }
};



// export const getDepartmentById = async (req, res) => {
//   const { id } = req.params;

//   try {
//     const department = await Department.findById(id)
//       .populate("manager", "name email role status phone")
//       .populate("createdBy", "name email role status phone");

//     if (!department) {
//       return res.status(404).json({
//         message: "Department not found",
//       });
//     }

//     const employees = await User.aggregate([
//       {
//         $match: {
//           departmentId: new mongoose.Types.ObjectId(id),
//         },
//       },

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

//       {
//         $project: {
//           password: 0,
//         },
//       },
//     ]);

//     const totalEmployees = employees.length;
//     const activeEmployees = employees.filter((emp) => emp.status === "active").length;
//     const inactiveEmployees = employees.filter((emp) => emp.status === "inactive").length;

   
//     const totalSalary = employees.reduce((sum, emp) => {
//       const basic = emp?.salary?.basicSalary || 0;
//       const allowances = emp?.salary?.allowances || {};
//       const allowanceSum =
//         (allowances.internet || 0) +
//         (allowances.transport || 0) +
//         (allowances.other || 0);

//       return sum + basic + allowanceSum;
//     }, 0);

//     res.status(200).json({
//       message: "Department fetched successfully",
//       department,
//       stats: {
//         totalEmployees,
//         activeEmployees,
//         inactiveEmployees,
//         totalSalary,
//       },
//       employees,
//     });
//   } catch (error) {
//     console.error("getDepartmentById Error:", error);
//     res.status(500).json({
//       message: "Failed to fetch department",
//       error: error.message,
//     });
//   }
// };



export const updateDepartment = async (req, res) => {
  const { name, description, manager, departmentId } = req.body;
  try {
    const department = await Department.findByIdAndUpdate(
      departmentId,
      { name, description, manager },
      { new: true }
    );
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Department updated successfully",
      department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update department",
      error: error.message,
    });
  }
};

export const deleteDepartment = async (req, res) => {
  const { id } = req.params;
  try {
    const department = await Department.findByIdAndDelete(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete department",
      error: error.message,
    });
  }
};
