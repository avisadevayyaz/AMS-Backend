import Loan from "../loan/loan_model.js";
import PaymentRequest from "./payment_model.js";

export const createPaymentRequest = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { loanId, installmentMonth, amount, paymentMethod, transactionId, paymentDate, screenshot, notes } = req.body;

    const loan = await Loan.findById(loanId);
    if (!loan) return res.status(404).json({ success: false, message: "Loan not found" });

    if (loan.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Not authorized for this loan" });
    }

    const paymentRequest = await PaymentRequest.create({
      loanId,
      installmentMonth,
      amount,
      paymentMethod,
      transactionId,
      paymentDate,
      screenshot,
      notes,
      submittedBy: userId,
    });

    res.status(201).json({ success: true, paymentRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyPaymentRequests = async (req, res) => {
  try {
    const userId = req.user.userId;
    const requests = await PaymentRequest.find({ submittedBy: userId });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPaymentRequests = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, userId } = req.body;
    const query = {};

    if (status) query.status = status;
    if (userId) query.submittedBy = userId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await PaymentRequest.find(query)
      .populate("submittedBy", "name email")
      .populate("reviewedBy", "name email")
      
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await PaymentRequest.countDocuments(query);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      requests,
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const reviewPaymentRequest = async (req, res) => {
  try {
   const {userId}=req.user
    const { requestId, status, reviewNotes } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const paymentRequest = await PaymentRequest.findById(requestId);
    if (!paymentRequest) return res.status(404).json({ success: false, message: "Request not found" });

    paymentRequest.status = status;
    paymentRequest.reviewNotes = reviewNotes;
    paymentRequest.reviewedBy = req.user.userId;
    paymentRequest.reviewedAt = new Date();

    await paymentRequest.save();

    res.status(200).json({ success: true, paymentRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
 
export const deletePaymentRequest = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Only admin can delete payment requests" });
    }

    const { requestId } = req.params;

    const request = await PaymentRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    await request.deleteOne();

    res.status(200).json({ success: true, message: "Payment request deleted successfully" });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePaymentRequest = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { requestId } = req.params;

    const paymentRequest = await PaymentRequest.findById(requestId);
    if (!paymentRequest) {
      return res.status(404).json({ success: false, message: "Payment request not found" });
    }

    if (paymentRequest.submittedBy.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Not authorized to update this request" });
    }

    if (paymentRequest.status !== "pending") {
      return res.status(400).json({ 
       
        message: `Payment request has already been ${paymentRequest.status} by admin and cannot be updated.` 
      });
    }

    const excludedFields = ["status", "reviewedBy", "reviewedAt"];

    Object.keys(req.body).forEach(key => {
      if (!excludedFields.includes(key)) {
        paymentRequest[key] = req.body[key];
      }
    });

    await paymentRequest.save();

    res.status(200).json({ success: true, paymentRequest });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


