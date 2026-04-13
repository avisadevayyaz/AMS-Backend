import express from "express";
import {
  upsertDailyTask,
  getDailyTask,
  reviewDailyTask,
  getMonthlyTasks,getDailyTasksByUsers
} from "./daily_task_controller.js";
import { authenticateToken, requireHR } from "../../middleware/auth.js";


const dailyTasksRouter = express.Router();

dailyTasksRouter.post("/add", authenticateToken, upsertDailyTask);//completed

dailyTasksRouter.post("/get", getDailyTask);// completed

dailyTasksRouter.post("/monthly", getMonthlyTasks);// completed
dailyTasksRouter.post("/daily_all_tasks",authenticateToken, requireHR, getDailyTasksByUsers);// completed


dailyTasksRouter.post("/review", authenticateToken, reviewDailyTask);

export default dailyTasksRouter;
