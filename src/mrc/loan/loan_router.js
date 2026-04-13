import express from "express";
import {
  applyLoan,
  getLoans,
  reviewLoan,
  cancelLoan,deleteLoan
} from "./loan_controller.js";

import { authenticateToken, requireAdmin } from "../../middleware/auth.js";

const loanRouter = express.Router();

loanRouter.post("/apply_loan", authenticateToken, applyLoan);// completed
loanRouter.post("/get_all_loan", authenticateToken,requireAdmin, getLoans);//completed
loanRouter.post("/review_loan", authenticateToken, reviewLoan);// completed
loanRouter.post("/cancel_loan", authenticateToken, cancelLoan);
loanRouter.post("/delete_loan", authenticateToken,requireAdmin, deleteLoan);


export default loanRouter;
