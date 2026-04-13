import Loan from "./loan_model.js";

export const applyLoan = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { loanType, amount, reason, repaymentPeriod, startDate } = req.body;

    const loan = await Loan.create({
      userId,
      loanType,
      amount,
      reason,
      repaymentPeriod,
      startDate,
      endDate: startDate
        ? new Date(
            new Date(startDate).setMonth(
              new Date(startDate).getMonth() - 1 + repaymentPeriod
            )
          )
        : undefined,
      monthlyInstallment:
        amount && repaymentPeriod ? amount / repaymentPeriod : undefined,
    });

    res.status(201).json({ success: true, loan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLoans = async (req, res) => {
  try {
    const { page = 1, limit = 10, month, year, userId } = req.body;
    const query = {};

    if (req.user.role !== "admin") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only admin can view all loan requests",
        });
    }

    if (userId) {
      query.userId = userId;
    }

    if (month) {
      const monthInt = parseInt(month);
      const currentYear = year ? parseInt(year) : new Date().getFullYear();

      if (!isNaN(monthInt) && monthInt >= 1 && monthInt <= 12) {
        const startDate = new Date(Date.UTC(currentYear, monthInt - 1, 1));
        const endDate = new Date(Date.UTC(currentYear, monthInt, 1));

        query.createdAt = {
          $gte: startDate,
          $lt: endDate,
        };
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const loans = await Loan.find(query)
      .populate("userId", "name email")
      .populate("reviewedBy", "name email")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Loan.countDocuments(query);

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      loans,
    });
  } catch (error) {
    console.log("Error fetching loans:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const reviewLoan = async (req, res) => {
  try {
    const { loanId, status, approvedAmount, reviewNotes, ...otherFields } =
      req.body;
    const userId = req.user.userId;
    const isAdmin = req.user.role === "admin";

    const loan = await Loan.findById(loanId);
    if (!loan)
      return res
        .status(404)
        .json({ success: false, message: "Loan not found" });

    if (isAdmin) {
      if (!status || !approvedAmount || !reviewNotes) {
        return res.status(400).json({
          message:
            "status, approvedAmount, and reviewNotes are required for admin",
        });
      }

      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      loan.status = status;
      loan.reviewedBy = userId;
      loan.reviewedAt = new Date();
      loan.reviewNotes = reviewNotes;
      if (status === "approved") loan.approvedAmount = approvedAmount;
      loan.monthlyInstallment =
        status === "approved" && loan.repaymentPeriod
          ? loan.approvedAmount / loan.repaymentPeriod
          : 0;
    } else {
      if (loan.userId.toString() !== userId) {
        return res
          .status(403)
          .json({
            success: false,
            message: "You are not allowed to update this loan",
          });
      }

      Object.keys(otherFields).forEach((key) => {
        if (loan[key] !== undefined) {
          loan[key] = otherFields[key];
        }
      });
    }

    await loan.save();
    res.status(200).json({ success: true, loan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelLoan = async (req, res) => {
  try {
    const { loanId } = req.body;
    const userId = req.user.userId;

    const loan = await Loan.findById(loanId);
    if (!loan)
      return res
        .status(404)
        .json({ success: false, message: "Loan not found" });

    if (loan.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Cannot cancel loan after admin action",
        });
    }

    loan.status = "cancelled";
    await loan.save();

    res.status(200).json({ success: true, loan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteLoan = async (req, res) => {
  try {
    const { loanId } = req.params;

    const loan = await Loan.findById(loanId);
    if (!loan) {
      return res
        .status(404)
        .json({ success: false, message: "Loan not found" });
    }

    await loan.deleteOne();

    return res.status(200).json({
      message: "Loan deleted successfully",
      deletedLoanId: loanId,
    });
  } catch (error) {
    console.error("Error deleting loan:", error.message);
    return res.status(500).json({
      message: error.message,
    });
  }
};
