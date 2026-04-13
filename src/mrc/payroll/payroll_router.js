import { Router } from "express";
import {
    generatePayrollForEmployee,getMyPayrolls,
    // createPayroll,
    getPayrolls,
    getPayrollById,
    updatePayroll,
    deletePayroll
} from "./payroll_controller.js";
import { authenticateToken, requireAdmin,requireHR } from "../../middleware/auth.js";

const payrollRouter = Router();

payrollRouter

.post("/generate", generatePayrollForEmployee)  
// .post("/create",authenticateToken,requireAdmin, createPayroll)
.post("/get_all",authenticateToken,requireHR, getPayrolls)
.get("/get_by_id/:payrollId",authenticateToken,requireHR, getPayrollById)
.post("/update",authenticateToken,requireHR,updatePayroll)
.get('/delete/:id',authenticateToken,requireHR,deletePayroll)
.post('/get/my_payroll',authenticateToken,getMyPayrolls)



export default payrollRouter;
