import express from "express";
const adminDashboardRouter = express.Router();
import { getDashboardSummary ,getCompleteUserReport,getMonthlyAttendanceStats,getPayrollDashboardSummary,getLoanDashboardSummary,getEmployeeDashboard} from "./adminDashboard_controller.js";
import { authenticateToken, requireAdmin } from "../../middleware/auth.js";

adminDashboardRouter.post("/get_dashboard_summary", authenticateToken, requireAdmin, getDashboardSummary);
adminDashboardRouter.post("/get_user_dashboard_summary", authenticateToken,getCompleteUserReport );
adminDashboardRouter.post("/get_monthly_attendance_summary", authenticateToken,requireAdmin,getMonthlyAttendanceStats );
adminDashboardRouter.post("/get_monthly_salary_summary",authenticateToken,requireAdmin,getPayrollDashboardSummary );
adminDashboardRouter.get("/get_loan_payment_summary",authenticateToken,requireAdmin,getLoanDashboardSummary );
adminDashboardRouter.post("/get_employee_summary",authenticateToken,getEmployeeDashboard );






export default adminDashboardRouter;