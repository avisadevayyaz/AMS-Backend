// import { testConnection as testEmailConnection } from './config/nodemailer.js';
import departmentRouter from './mrc/department/department_router.js';
import attendanceRouter from './mrc/attendance/attendance_router.js';
import holidayRouter from './mrc/holiday/holiday_router.js';
import payrollRouter from './mrc/payroll/payroll_router.js';
import userRouter from './mrc/user/user_router.js';
import leaveRouter from './mrc/leave/leave_router.js';
import connectDB from './config/db.js';
import dailyTasksRouter from './mrc/dailyTasks/daily_tasks_router.js';
import adminDashboardRouter from './mrc/dashboard/adminDashboard_router.js';
import paymentRouter from './mrc/payment/payment_router.js';
import loanRouter from './mrc/loan/loan_router.js';
import salaryRouter from './mrc/salary/salary_router.js';
import s3Router from './mrc/s3_bucket/s3_bucket_routes.js';
import companySettingRouter from './mrc/setting/company_setting.router.js';
import bankRouter from './mrc/bankDetails/bank_router.js';
import poolBonusRouter from './mrc/pool_bonus/pool_bonus_router.js';
import incrementRouter from './mrc/increment/increment_router.js';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import moment from 'moment';
import defferedRouter from './mrc/deferredBenefits/deffered_benefits_router.js';

const result = dotenv.config();

connectDB();

const app = express();

const corsOptions = {
    // origin: process.env.CORS_ORIGIN,
    optionsSuccessStatus: 204,
    preflightContinue: false,
    methods: "GET, POST",
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use('/department/api', departmentRouter);
app.use('/attendance/api', attendanceRouter);
app.use('/holiday/api',holidayRouter)
app.use('/payroll/api',payrollRouter)
app.use('/auth/api', userRouter);
app.use("/bonus/api",poolBonusRouter);
app.use("/increment/api",incrementRouter);
app.use("/leave/api",leaveRouter);
app.use("/s3/api",s3Router);
app.use("/dailytasks/api",dailyTasksRouter);
app.use("/deffered/api",defferedRouter);
app.use("/dashboard/api",adminDashboardRouter);
app.use("/payment/api",paymentRouter)
app.use("/bank/api",bankRouter);
app.use("/loan/api",loanRouter);

app.use("/salary/api",salaryRouter)
app.use("/company/api",companySettingRouter)

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
