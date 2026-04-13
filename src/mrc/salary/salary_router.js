import express from "express";
import {
  createSalary,
  getAllSalaries,
  getSalaryByUserId,updateSalary,deleteSalary
} from "./salary_controller.js";

import {
  authenticateToken,
 
  requireHR,
} from "../../middleware/auth.js";

const salaryRouter = express.Router();

salaryRouter.post("/add_salary", authenticateToken, requireHR, createSalary);
salaryRouter.post(
  "/get_all_salaries",
  authenticateToken,
    requireHR,
  getAllSalaries
);

salaryRouter.get("/get_user_salary", authenticateToken, getSalaryByUserId);
salaryRouter.post("/update_user_salary", authenticateToken,requireHR, updateSalary);
salaryRouter.post("/delete_user_salary", authenticateToken,requireHR, deleteSalary);




export default salaryRouter;
