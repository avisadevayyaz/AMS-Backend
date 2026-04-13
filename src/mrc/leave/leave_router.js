import express from "express";
import {
  applyLeave,
  getUserLeaves,
  getAllLeaves,
  cancelLeave,
  reviewLeave,
  deleteLeave,updateLeave,
} from "./leave_controller.js";

import { authenticateToken, requireHR,requireAdmin } from "../../middleware/auth.js";


const leaveRouter = express.Router();

leaveRouter.post("/apply_leave",authenticateToken, applyLeave);//completed
leaveRouter.post("/get_user_leave", getUserLeaves);//completed
leaveRouter.post("/get_all_user_leave",authenticateToken,requireHR,  getAllLeaves);//completed
leaveRouter.post("/cancel_user_leave/:leaveId", authenticateToken, cancelLeave);//completed
leaveRouter.post("/review_leave",authenticateToken, reviewLeave);//completed
leaveRouter.get("/delete_leave/:leaveId",authenticateToken,requireHR,  deleteLeave);//completed
leaveRouter.post("/update_leave/:leaveId",authenticateToken,  updateLeave);//completed



export default leaveRouter;
