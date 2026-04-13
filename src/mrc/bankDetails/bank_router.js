import express from "express";
import {
  addBankInfo,
  getUserBankInfo,
  getAllBankAccounts,
  updateBankInfo,
  deleteBankInfo,
} from "./bank_controller.js";
import { authenticateToken, requireHR } from "../../middleware/auth.js";


const bankRouter = express.Router();

bankRouter.post("/add_bank_info", authenticateToken, addBankInfo);
bankRouter.get("/get_bank_info", authenticateToken, getUserBankInfo);
bankRouter.get("/get_all_banks_info", authenticateToken,requireHR, getAllBankAccounts);
bankRouter.post("/update_bank_info", authenticateToken, updateBankInfo);
bankRouter.get("/delete_/:bankinfo", authenticateToken,requireHR, deleteBankInfo);

export default bankRouter;
