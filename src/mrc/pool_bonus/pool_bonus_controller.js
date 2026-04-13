import DefferedCut from "../deferredBenefits/deffered_benefits_model.js";

import mongoose from "mongoose";
import CompanySettings from "../setting/company_setting.model.js";
import PoolBonus from "./pool_bonus_model.js";
import { sendEmail } from "../../config/nodemailer.js";
import emailTemplates from "../../utils/emailTemplates.js";
import User from "../user/user_model.js";

export const getUserPoolBonusDetails = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "Please provide userId" });
    }

    const objectUserId = new mongoose.Types.ObjectId(userId);

    const companySettings = await CompanySettings.findOne();
    const defferedCut = companySettings?.defferedCut || 5;

    const userData = await DefferedCut.aggregate([
      {
        $match: {
          userId: objectUserId,
          bonusGenerated: false,
        },
      },
      { $sort: { year: 1, month: 1 } },
      {
        $group: {
          _id: "$userId",
          history: {
            $push: {
              month: "$month",
              year: "$year",
              amountDeducted: "$amountDeducted",
              totalBonus10: { $multiply: ["$amountDeducted", 2] },
            },
          },
          totalSaving5: { $sum: "$amountDeducted" },
          totalBonus10: { $sum: { $multiply: ["$amountDeducted", 2] } },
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
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          email: "$user.email",
          profileUrl: { $ifNull: ["$user.profileUrl", null] },
          history: 1,
          totalSaving5: 1,
          totalBonus10: 1,
        },
      },
    ]);
    const user = await User.findById(userId).lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!userData.length) {
      return res.status(200).json({
        message: "User pool bonus details fetched successfully",
        data: {
          userId: user._id,
          name: user.name,
          email: user.email,
          profileUrl: user.profileUrl || null,
          history: [],
          totalSaving5: 0,
          totalBonus10: 0,
          totalMonths: 0,
        },
        percentages: {
          deductedPercentage: defferedCut,
          incrementedPercentage: defferedCut * 2,
        },
      });
    }


    const result = userData[0];

    // rounding
    result.totalSaving5 = Math.ceil(result.totalSaving5);
    result.totalBonus10 = Math.ceil(result.totalBonus10);

    result.history = result.history.map(h => ({
      ...h,
      amountDeducted: Math.ceil(h.amountDeducted),
      totalBonus10: Math.ceil(h.totalBonus10),
    }));

    result.totalMonths = result.history.length;

    return res.status(200).json({
      message: "User pool bonus details fetched successfully",
      data: result,
      percentages: {
        deductedPercentage: defferedCut,
        incrementedPercentage: defferedCut * 2,
      },
    });
  } catch (error) {
    console.error("getUserPoolBonusDetails error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// export const getPoolBonusSummary = async (req, res) => {
//   try {
//     const { search = "", page = 1, limit = 10 } = req.body;

//     const skip = (parseInt(page) - 1) * parseInt(limit);
//     const companSettings = await CompanySettings.find();
//     const defferedCut = companSettings.defferedCut || 5;
//     const usersData = await DefferedCut.aggregate([
//       {
//         $group: {
//           _id: "$userId",
//           totalSaving5: { $sum: "$amountDeducted" },
//           startMonth: { $min: "$month" },
//           startYear: { $min: "$year" },
//         },
//       },
//       {
//         $lookup: {
//           from: "users",
//           let: { userId: "$_id" },
//           pipeline: [
//             { $match: { $expr: { $eq: ["$_id", "$$userId"] } } },
//             {
//               $match: {
//                 $or: [
//                   { name: { $regex: search, $options: "i" } },
//                   { email: { $regex: search, $options: "i" } },
//                 ],
//               },
//             },
//           ],
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },
//       {
//         $addFields: {
//           endMonth: {
//             $add: [{ $mod: [{ $add: ["$startMonth", 17] }, 12] }, 1],
//           },
//           endYear: {
//             $add: [
//               "$startYear",
//               { $floor: { $divide: [{ $add: ["$startMonth", 17] }, 12] } },
//             ],
//           },
//         },
//       },
//       {
//         $project: {
//           userId: "$_id",
//           name: "$user.name",
//           email: "$user.email",
//           totalSaving5: 1,
//           totalBonus10: { $multiply: ["$totalSaving5", 2] },
//           startMonth: 1,
//           startYear: 1,
//           endMonth: 1,
//           endYear: 1,
//         },
//       },
//       { $sort: { totalSaving5: -1 } },
//       { $skip: skip },
//       { $limit: parseInt(limit) },
//     ]);

//     if (!usersData.length) {
//       return res.status(404).json({ message: "No savings found", data: [] });
//     }

//     // ⭐ ROUNDING HERE
//     const roundedUsers = usersData.map((u) => ({
//       ...u,
//       totalSaving5: Math.round(u.totalSaving5),
//       totalBonus10: Math.round(u.totalBonus10),
//     }));

//     // Total matched users count
//     const totalUsers = (
//       await DefferedCut.aggregate([
//         {
//           $group: { _id: "$userId" },
//         },
//         {
//           $lookup: {
//             from: "users",
//             let: { userId: "$_id" },
//             pipeline: [
//               { $match: { $expr: { $eq: ["$_id", "$$userId"] } } },
//               {
//                 $match: {
//                   $or: [
//                     { name: { $regex: search, $options: "i" } },
//                     { email: { $regex: search, $options: "i" } },
//                   ],
//                 },
//               },
//             ],
//             as: "user",
//           },
//         },
//         { $unwind: "$user" },
//       ])
//     ).length;

//     return res.status(200).json({
//       message: "Pool bonus fetched successfully",
//       totalUsers,
//       page: parseInt(page),
//       limit: parseInt(limit),
//       users: roundedUsers,
//       percentages: {
//         deductedPercentage: defferedCut,
//         incrementedPercentage: defferedCut * 2,
//       },
//     });
//   } catch (error) {
//     console.error(error);
//     return res
//       .status(500)
//       .json({ message: "Server error", error: error.message });
//   }
// };



export const getPoolBonusSummary = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.body;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const companySettings = await CompanySettings.find();
    const defferedCut = companySettings[0]?.defferedCut || 5;

    const usersData = await DefferedCut.aggregate([
      {
        $group: {
          _id: "$userId",
          totalSaving5: { $sum: "$amountDeducted" },
          startMonth: { $min: "$month" },
          startYear: { $min: "$year" },
        },
      },

      {
        $lookup: {
          from: "poolbonus",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$userId", { $toObjectId: "$$userId" }] }, 
                    { $eq: ["$status", "approved"] }
                  ]
                }
              }
            },
            { $project: { _id: 1, userId: 1, status: 1 } }
          ],
          as: "approvedPool"
        }


      }
      ,

      {
        $addFields: {
          isApproved: { $gt: [{ $size: "$approvedPool" }, 0] },
          approvedCount: { $size: "$approvedPool" }, 
          debugApprovedIds: "$approvedPool._id",
        },
      },

      {
        $addFields: {
          totalSaving5: { $cond: ["$isApproved", 0, "$totalSaving5"] },
        },
      },

      {
        $lookup: {
          from: "users",
          let: { userId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$userId"] } } },
            { $match: { status: { $ne: "suspended" } } },
            {
              $match: {
                $or: [
                  { name: { $regex: search, $options: "i" } },
                  { email: { $regex: search, $options: "i" } },
                ],
              },
            },
          ],
          as: "user",
        },
      },

      { $unwind: "$user" },

      {
        $addFields: {
          endMonth: { $add: [{ $mod: [{ $add: ["$startMonth", 17] }, 12] }, 1] },
          endYear: {
            $add: [
              "$startYear",
              { $floor: { $divide: [{ $add: ["$startMonth", 17] }, 12] } },
            ],
          },
        },
      },

      {
        $project: {
          userId: "$_id",
          name: "$user.name",
          email: "$user.email",
          totalSaving5: 1,
          totalBonus10: { $cond: ["$isApproved", 0, { $multiply: ["$totalSaving5", 2] }] },
          startMonth: 1,
          startYear: 1,
          endMonth: 1,
          endYear: 1,
          isApproved: 1,
          approvedCount: 1,   
          debugApprovedIds: 1, 
        },
      },

      { $sort: { totalSaving5: -1 } },
      { $skip: skip },
      { $limit: parseInt(limit) },
    ]);


    if (!usersData.length) {
      return res.status(404).json({ message: "No savings found", users: [] });
    }

    const roundedUsers = usersData.map((u) => ({
      ...u,
      totalSaving5: Math.round(u.totalSaving5),
      totalBonus10: Math.round(u.totalBonus10),
    }));

    const totalUsers = (
      await DefferedCut.aggregate([
        { $group: { _id: "$userId" } },
        {
          $lookup: {
            from: "users",
            let: { userId: "$_id" },
            pipeline: [
              { $match: { $expr: { $eq: ["$_id", "$$userId"] } } },
              { $match: { status: { $ne: "suspended" } } },
              {
                $match: {
                  $or: [
                    { name: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } },
                  ],
                },
              },
            ],
            as: "user",
          },
        },
        { $unwind: "$user" },
      ])
    ).length;

    return res.status(200).json({
      message: "Pool bonus fetched successfully",
      totalUsers,
      page: parseInt(page),
      limit: parseInt(limit),
      users: roundedUsers,
      percentages: {
        deductedPercentage: defferedCut,
        incrementedPercentage: defferedCut * 2,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};





const roundAmount = (value) => Math.round(value);

const getMonthName = (month) => {
  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];
  return months[month - 1];
};


export const generateUserPoolBonus = async (req, res) => {
  try {
    const { userId, percentage } = req.body;

    if (!userId || ![5, 10].includes(percentage)) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const objectUserId = new mongoose.Types.ObjectId(userId);

    const deferredCuts = await DefferedCut.find({ userId: objectUserId }).sort({
      year: 1,
      month: 1,
    });

    if (!deferredCuts.length) {
      return res.status(404).json({ message: "No deferred cuts found" });
    }

    let poolBonus = await PoolBonus.findOne({ userId: objectUserId });

    const newHistory = deferredCuts.map((cut) => ({
      month: cut.month,
      year: cut.year,
      amountDeducted: roundAmount(cut.amountDeducted),
      amountReturn: roundAmount(cut.amountDeducted * 2),
      bonusGenerated: false,
    }));

    if (!poolBonus) {
      poolBonus = new PoolBonus({
        userId: objectUserId,
        history: newHistory,
        status: "pending",
      });
    } else {
      const existingHistory = poolBonus.history || [];

      newHistory.forEach((nh) => {
        const exists = existingHistory.some(
          (eh) => eh.month === nh.month && eh.year === nh.year
        );
        if (!exists) existingHistory.push(nh);
      });

      poolBonus.history = existingHistory;
      poolBonus.status = poolBonus.status || "pending";
    }

    const pendingHistory = poolBonus.history.filter(
      (h) => !h.bonusGenerated
    );

    if (!pendingHistory.length) {
      return res.status(400).json({
        message: "No new deferred cuts to generate bonus",
      });
    }

    const totalFivePercent = roundAmount(
      pendingHistory.reduce((sum, h) => sum + h.amountDeducted, 0)
    );

    const totalTenPercent = roundAmount(
      pendingHistory.reduce((sum, h) => sum + h.amountReturn, 0)
    );

    poolBonus.totalFivePercent = totalFivePercent;
    poolBonus.totalTenPercent = totalTenPercent;
    poolBonus.totalReturnAmount =
      percentage === 10 ? totalTenPercent : totalFivePercent;

    poolBonus.history = poolBonus.history.map((h) =>
      h.bonusGenerated ? h : { ...h, bonusGenerated: true }
    );

    await poolBonus.save();

    await DefferedCut.updateMany(
      {
        userId: objectUserId,
        month: { $in: pendingHistory.map((h) => h.month) },
        year: { $in: pendingHistory.map((h) => h.year) },
      },
      { $set: { bonusGenerated: true } }
    );


    return res.status(200).json({
      success: true,
      message: "User pool bonus generated successfully",
      status: poolBonus.status,
      data: poolBonus,
    });
  } catch (error) {
    console.error("generateUserPoolBonus error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};




export const getAllPoolBonusHistory = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 20 } = req.body;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const pipeline = [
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
          $or: [
            { "user.name": { $regex: search, $options: "i" } },
            { "user.email": { $regex: search, $options: "i" } },
          ],
        },
      },
    ];

    const totalRecordsData = await PoolBonus.aggregate([
      ...pipeline,
      { $count: "count" },
    ]);
    const totalRecords = totalRecordsData[0]?.count || 0;

    const poolBonusData = await PoolBonus.aggregate([
      ...pipeline,
      {
        $project: {
          userId: 1,
          totalFivePercent: 1,
          totalTenPercent: 1,
          totalReturnAmount: 1,
          bonusGenerated: 1,
          history: 1,
          status: 1,
          user: {
            _id: "$user._id",
            name: "$user.name",
            email: "$user.email",
            profileUrl: { $ifNull: ["$user.profileUrl", null] },
          },
        },
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: parseInt(limit) },
    ]);

    res.status(200).json({
      success: true,
      message: "All pool bonus history fetched successfully",
      page: parseInt(page),
      limit: parseInt(limit),
      totalRecords,
      data: poolBonusData,
    });
  } catch (error) {
    console.error("getAllPoolBonusHistory error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};



export const updatePoolBonusStatus = async (req, res) => {
  try {
    const { poolBonusId, action } = req.body;

    if (!poolBonusId || !action) {
      return res.status(400).json({
        success: false,
        message: "poolBonusId and action are required",
      });
    }

    if (!["approved", "rejected", "pending"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Status Action",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(poolBonusId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PoolBonus ID",
      });
    }

    const poolBonus = await PoolBonus.findById(poolBonusId);

    if (!poolBonus) {
      return res.status(404).json({
        success: false,
        message: "Pool bonus record not found",
      });
    }

    poolBonus.status = action;
    await poolBonus.save();

    if (action === "approved") {
      const user = await User.findById(poolBonus.userId);

      if (user?.email && poolBonus.history?.length) {
        const history = [...poolBonus.history].sort((a, b) => {
          if (a.year === b.year) return a.month - b.month;
          return a.year - b.year;
        });

        const totalMonths = history.length;

        const startMonth = getMonthName(history[0].month);
        const startYear = history[0].year;

        const endMonth = getMonthName(history[history.length - 1].month);
        const endYear = history[history.length - 1].year;

        const dateRange =
          startMonth === endMonth && startYear === endYear
            ? `${startMonth} ${startYear}`
            : `${startMonth} ${startYear} - ${endMonth} ${endYear}`;

        const percentage =
          poolBonus.totalReturnAmount === poolBonus.totalTenPercent ? 10 : 5;

        const emailData = emailTemplates.poolBonus({
          userName: user.name,
          percentage,
          totalAmount: poolBonus.totalReturnAmount,
          totalMonths,
          dateRange,
        });

        await sendEmail({
          to: user.email,
          subject: emailData.subject,
          html: emailData.html,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Pool bonus status updated to ${action}`,
      data: {
        _id: poolBonus._id,
        status: poolBonus.status,
        userId: poolBonus.userId,
        totalReturnAmount: poolBonus.totalReturnAmount,
      },
    });
  } catch (error) {
    console.error("updatePoolBonusStatus error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};



export const getUserPoolBonusHistoryDetails = async (req, res) => {
  try {
    const { userId, poolBonusId } = req.query;

    if (!userId || !poolBonusId) {
      return res.status(400).json({
        message: "User ID and Pool Bonus ID are required",
      });
    }

    const user = await User.findById(userId).lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const companySettings = await CompanySettings.find();
    const deductedPercentage = companySettings[0]?.defferedCut || 5;

    const pool = await PoolBonus.findOne({
      _id: poolBonusId,
      userId: userId,
    }).lean();

    if (!pool) {
      return res.status(404).json({
        message: "No pool bonus found for this user with given document",
      });
    }

    const generatedHistory = pool.history
      .filter(h => h.bonusGenerated)
      .map(h => ({
        month: h.month,
        year: h.year,
        amountDeducted: h.amountDeducted,
        totalBonus10: h.amountReturn,
      }));

    const totalSaving5 = generatedHistory.reduce(
      (sum, h) => sum + h.amountDeducted,
      0
    );

    const totalBonus10 = generatedHistory.reduce(
      (sum, h) => sum + h.totalBonus10,
      0
    );

    return res.status(200).json({
      message: "User pool bonus details fetched successfully",
      data: {
        poolBonusId: pool._id,
        userId: user._id,
        name: user.name,
        email: user.email,
        profileUrl: user.profileUrl || null,
        history: generatedHistory,
        totalSaving5,
        totalBonus10,
        totalMonths: generatedHistory.length,
      },
      percentages: {
        deductedPercentage,
        incrementedPercentage: deductedPercentage * 2,
      },
    });
  } catch (error) {
    console.error("Error in getUserPoolBonus:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
