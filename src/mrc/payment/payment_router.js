import express from "express";
import {
  createPaymentRequest,
  getMyPaymentRequests,
  getPaymentRequests,
  reviewPaymentRequest,deletePaymentRequest,updatePaymentRequest
} from "./payment_controller.js";

import { authenticateToken, requireAdmin } from "../../middleware/auth.js";

const paymentRouter = express.Router();

paymentRouter.post("/submit_payment", authenticateToken, createPaymentRequest);// completed
paymentRouter.get("/get_user_payments", authenticateToken, getMyPaymentRequests);//completed
paymentRouter.post("/get_all_payments", authenticateToken,requireAdmin, getPaymentRequests);//approved
paymentRouter.post("/review_payment", authenticateToken,requireAdmin, reviewPaymentRequest);//completed
paymentRouter.post("/delete_payment", authenticateToken,requireAdmin, deletePaymentRequest);
paymentRouter.post("/update_payment/:requestId", authenticateToken, updatePaymentRequest);



export default paymentRouter;
