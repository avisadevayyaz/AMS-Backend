import Bank from "./bank_model.js";

export const addBankInfo = async (req, res) => {
  try {
    const { bankName, backNumber } = req.body;
    const userId = req.user?.userId;

    if (!userId || !backNumber) {
      return res
        .status(400)
        .json({ success: false, message: "Required fields missing" });
    }

    const newBank = await Bank.create({
      bankName,
      backNumber,
      userId,
    });

    return res.status(201).json({ success: true, data: newBank });
  } catch (error) {
    console.error("Error creating bank record:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getUserBankInfo = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const bankInfo = await Bank.findOne({ userId });

    if (!bankInfo) {
      return res
        .status(404)
        .json({ success: false, message: "No bank information found" });
    }

    return res.status(200).json({ success: true, data: bankInfo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getAllBankAccounts = async (req, res) => {
  try {
 

    const bankAccounts = await Bank.find().populate(
      "userId",
      "firstName lastName email"
    );

    return res.status(200).json({ success: true, data: bankAccounts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateBankInfo = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const updates = req.body;

    const bankInfo = await Bank.findOneAndUpdate({ userId }, updates, {
      new: true,
    });

    if (!bankInfo) {
      return res
        .status(404)
        .json({ success: false, message: "Bank info not found" });
    }

    return res.status(200).json({ success: true, data: bankInfo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteBankInfo = async (req, res) => {
  try {
    if (req.user?.role !== "HR") {
      return res
        .status(403)
        .json({ success: false, message: "Only HR can delete bank data" });
    }

    const { bankId } = req.params;

    await Bank.findByIdAndDelete(bankId);

    return res
      .status(200)
      .json({ success: true, message: "Bank data deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
