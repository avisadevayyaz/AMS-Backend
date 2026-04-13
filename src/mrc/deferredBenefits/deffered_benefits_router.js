import express from "express";
import {
 getMyDeferredCuts,getAllDeferredCuts
} from "./deffered_benefits_controller.js";

import {
  authenticateToken,
  requireHR,
  requireAdmin,
} from "../../middleware/auth.js";

const defferedRouter = express.Router();

defferedRouter.get(
  "/get_my_deffered_record",
  authenticateToken,
  getMyDeferredCuts
);


defferedRouter.post(
  "/get_all_deffered_record",
  authenticateToken, requireHR,
  getAllDeferredCuts
);


export default defferedRouter;
