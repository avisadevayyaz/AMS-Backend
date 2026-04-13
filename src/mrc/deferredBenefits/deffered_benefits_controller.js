import User from "../user/user_model.js";
import DeferredCut from "./deffered_benefits_model.js";

export const getMyDeferredCuts = async (req, res) => {
  try {
    const { userId } = req.user;

    const deferredCuts = await DeferredCut
      .find({ userId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      data: deferredCuts,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// export const getAllDeferredCuts = async (req, res) => {
//   try {
//     const { search = "", page = 1, limit = 10 } = req.body;

//     const userFilter = search
//       ? {
//           $or: [
//             { name: { $regex: search, $options: "i" } },
//             { email: { $regex: search, $options: "i" } },
//           ],
//         }
//       : {};

//     const users = await User.find(userFilter).select("name email");
//     const userIds = users.map((u) => u._id);

//     const deferredCuts = userIds.length
//       ? await DeferredCut.find({ userId: { $in: userIds } })
//           .populate("userId", "name email")
//           .skip((page - 1) * limit)
//           .limit(Number(limit))
//           .sort({ createdAt: -1 })
//       : [];

//     const total = userIds.length
//       ? await DeferredCut.countDocuments({ userId: { $in: userIds } })
//       : 0;

//     return res.status(200).json({
//       success: true,
//       data: deferredCuts,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//       },
//     });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ success: false, message: err.message });
//   }
// };



export const getAllDeferredCuts = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.body;

    const userFilter = {
      status: { $ne: "suspended" }, 
      ...(search
        ? {
            $or: [
              { name: { $regex: search, $options: "i" } },
              { email: { $regex: search, $options: "i" } },
            ],
          }
        : {}),
    };

    const users = await User.find(userFilter).select("name email");
    const userIds = users.map((u) => u._id);

    const deferredCuts =
      userIds.length > 0
        ? await DeferredCut.find({ userId: { $in: userIds } })
            .populate("userId", "name email")
            .skip((page - 1) * limit)
            .limit(Number(limit))
            .sort({ createdAt: -1 })
        : [];

    const total =
      userIds.length > 0
        ? await DeferredCut.countDocuments({ userId: { $in: userIds } })
        : 0;

    return res.status(200).json({
      success: true,
      data: deferredCuts,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
