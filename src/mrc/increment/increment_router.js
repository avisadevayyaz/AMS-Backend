import express from "express";
import {
  addSalaryIncrement,
  getSalaryIncrements,
  getLatestSalaryIncrements,
} from "./increment_controller.js";

import {
  authenticateToken,
  requireHR,
  requireAdmin,
} from "../../middleware/auth.js";

const incrementRouter = express.Router();

incrementRouter.post(
  "/create_increment",
  authenticateToken,
  requireHR,
  addSalaryIncrement
);
incrementRouter.get(
  "/get_increment/:salaryId",
  authenticateToken,

  getSalaryIncrements
);
incrementRouter.post(
  "/get_all_increments",
  authenticateToken,
  requireHR,
  getLatestSalaryIncrements
);
export default incrementRouter;
