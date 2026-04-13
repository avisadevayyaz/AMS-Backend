import { Router } from "express";
import { createHoliday, deleteHoliday, getHolidayById, getHolidays, getHolidaysByMonth, updateHoliday } from "./holiday_controller.js"
import { authenticateToken, requireAdmin } from "../../middleware/auth.js";

const holidayRouter = Router();

holidayRouter

.post("/create",authenticateToken,requireAdmin, createHoliday)        
.post("/get_all",authenticateToken, getHolidays)          
.get("/get_by_id/:id",authenticateToken, getHolidayById)      
.post("/update",authenticateToken,requireAdmin, updateHoliday)       
.get("/delete/:id",authenticateToken,requireAdmin, deleteHoliday)   
.post("/get_Holidays_ByMonth",getHolidaysByMonth)

export default holidayRouter;
