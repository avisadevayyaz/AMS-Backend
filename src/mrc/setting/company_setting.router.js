import express from "express";
import {
updateCompanySettingsByScreen,getCompanySettings,
} from "./company_setting.controller.js";

import { authenticateToken,requireAdmin } from "../../middleware/auth.js";


const companySettingRouter = express.Router();

// companySettingRouter.post("/add_commanySettings",authenticateToken,requireAdmin, createCompanySettings);
companySettingRouter.post("/update_commanySettings",authenticateToken,requireAdmin, updateCompanySettingsByScreen);

companySettingRouter.get("/get_company_settings",authenticateToken, getCompanySettings);



export default companySettingRouter;
