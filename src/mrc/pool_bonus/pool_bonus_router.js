import express from "express";
import {
  generateUserPoolBonus,
  getAllPoolBonusHistory,
getPoolBonusSummary,getUserPoolBonusDetails,
getUserPoolBonusHistoryDetails,
updatePoolBonusStatus
} from "./pool_bonus_controller.js";
import {
  authenticateToken,
  requireHR,
  requireAdmin,
} from "../../middleware/auth.js";

const poolBonusRouter = express.Router();

poolBonusRouter.post("/get_pool_bonus_details",authenticateToken,requireHR, getPoolBonusSummary);
poolBonusRouter.get("/get_user_pool_bonus_details",authenticateToken,requireHR, getUserPoolBonusDetails);
poolBonusRouter.post("/generate_poolBonus",authenticateToken,requireHR,generateUserPoolBonus)
poolBonusRouter.post("/get_poolBonus_history",authenticateToken,requireHR,requireAdmin,getAllPoolBonusHistory)
poolBonusRouter.post("/update_status",authenticateToken,requireHR,requireAdmin,updatePoolBonusStatus)
poolBonusRouter.get("/get_poolBonus_history_details",authenticateToken,requireHR,requireAdmin,getUserPoolBonusHistoryDetails)



export default poolBonusRouter;
