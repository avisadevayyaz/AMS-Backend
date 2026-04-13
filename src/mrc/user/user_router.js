import express from "express";
const userRouter = express.Router();
import { authenticateToken, requireHR } from "../../middleware/auth.js";
import { refreshToken } from "../../services/auth_service.js";
import {
  signup,
  login,
  getAllUsers,
  getUserById,
  updateUser,
  updatePassword,
  deleteUser,
  verifyOTP,
  resendOTP,
  sendOTP,
  addEmployee,
  userExist,
  updateRemoteMarkAttendance,
  resetPassword,
} from "./user_controller.js";

userRouter.get("/delete_user/:id", authenticateToken, requireHR, deleteUser);
userRouter.post(
  "/update_remote_bulk_status",
  authenticateToken,
  requireHR,
  updateRemoteMarkAttendance
);
userRouter.post("/get_all_users", authenticateToken, requireHR, getAllUsers);
userRouter.post("/add-employee", authenticateToken, requireHR, addEmployee);
userRouter.get("/get_user/:id", authenticateToken, getUserById);
userRouter.post("/update_user", authenticateToken, updateUser);
userRouter.post("/update_password", updatePassword);
userRouter.post("/reset_password", resetPassword);
userRouter.post("/refresh_token", refreshToken);
userRouter.post("/verify_otp", verifyOTP);
userRouter.post("/resend_otp", resendOTP);
userRouter.get("/user_exists", userExist);
userRouter.post("/send_otp", sendOTP);
userRouter.post("/signup", signup);
userRouter.post("/login", login);

export default userRouter;
