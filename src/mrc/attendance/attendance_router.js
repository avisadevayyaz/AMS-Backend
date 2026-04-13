import express from "express";
import { authenticateToken, requireAdmin,requireHR } from "../../middleware/auth.js";

import {
    markAttendance,
    createAttendance,
    getAttendanceById,
    updateAttendance,
    deleteAttendance,
    saveMonthlyAttendance,
    getAttendanceSummary,
    getDailyPunchCount,
    getMonthlyUserSummary,
    getUserAttendance,generateMonthlyAttendance
} from "./attendance_controller.js";

const attendanceRouter = express.Router();



attendanceRouter.post("/import_file",authenticateToken, saveMonthlyAttendance)
.get("/get_Attendance_Summary",authenticateToken,requireHR,getAttendanceSummary)
.post("/mark_attendance",authenticateToken,markAttendance)  
.post("/get_monthly_employee",authenticateToken, getMonthlyUserSummary)
.post("/create",authenticateToken, createAttendance)
.get("/attendance_id/:id/:month/:year",authenticateToken, getAttendanceById)
.post("/update",authenticateToken,requireHR, updateAttendance)
.post("/delete/:id",authenticateToken, deleteAttendance)
.post("/get_user_punch",authenticateToken,getDailyPunchCount)
.post("/get_user_attendance",authenticateToken,getUserAttendance)
.post("/create_user_attendance",generateMonthlyAttendance)


export default attendanceRouter;
