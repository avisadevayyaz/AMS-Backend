import express from "express";
const departmentRouter = express.Router();
import { createDepartment, deleteDepartment, getDepartmentById, getDepartments, updateDepartment } from "./department_controller.js";
import { authenticateToken, requireHR } from "../../middleware/auth.js";

departmentRouter.get("/delete/:id", authenticateToken, requireHR, deleteDepartment);
departmentRouter.post("/update", authenticateToken, requireHR, updateDepartment);
departmentRouter.post("/create", authenticateToken, requireHR, createDepartment);
departmentRouter.get("/get/:id", authenticateToken, getDepartmentById);
departmentRouter.post("/get_all", authenticateToken, getDepartments);

export default departmentRouter;