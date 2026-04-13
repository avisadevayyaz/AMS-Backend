import { sendEmail } from "../../config/nodemailer.js";
import emailTemplates from "../../utils/emailTemplates.js";
import Salary from "../salary/salary_model.js";
import SalaryIncrement from "./increment_model.js";


export const getSalaryIncrements = async (req, res) => {
  try {
    const { salaryId } = req.params;

    const increments = await SalaryIncrement.find({ salaryId }).sort({
      createdAt: -1,
    });

    res.status(200).json({ salaryId, increments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


export const getLatestSalaryIncrements = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.body;
    console.log("req", req.body);
    const pageNumber = parseInt(page) || 1;
    const pageSize = parseInt(limit) || 10;

    const pipeline = [
      { $sort: { salaryId: 1, createdAt: -1 } },
      {
        $group: {
          _id: "$salaryId",
          latestIncrement: { $first: "$$ROOT" },
        },
      },
      {
        $lookup: {
          from: "salaries",
          localField: "_id",
          foreignField: "_id",
          as: "salary",
        },
      },
      { $unwind: "$salary" },
      {
        $project: {
          _id: 0,
          salaryId: "$_id",
          latestIncrement: 1,
          userId: "$salary.userId",
          basicSalary: "$salary.basicSalary",
        },
      },
      { $sort: { "latestIncrement.createdAt": -1 } },
      { $skip: (pageNumber - 1) * pageSize },
      { $limit: pageSize },
    ];

    const latestIncrements = await SalaryIncrement.aggregate(pipeline);

    const totalAggregation = await SalaryIncrement.aggregate([
      { $group: { _id: "$salaryId" } },
      { $count: "total" },
    ]);
    const total = totalAggregation[0]?.total || 0;

    return res.status(200).json({
      success: true,
      data: latestIncrements,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const addSalaryIncrement = async (req, res) => {
  try {
    const {
      salaryId,
      percentage,
      incrementAmount,
      effectiveMonth,
      effectiveYear,
    } = req.body;

    if (!effectiveYear || !effectiveMonth) {
      return res.status(400).json({ message: "Please provide month and year" });
    }

    if (!salaryId || !salaryId.length) {
      return res.status(400).json({ message: "Please provide salaryId" });
    }

    if ((!percentage && !incrementAmount) || (percentage && incrementAmount)) {
      return res.status(400).json({
        message:
          "Please provide either percentage OR incrementAmount (only one)",
      });
    }

    const monthYear = `${effectiveMonth}-${effectiveYear}`;

    const applyIncrementCalculation = (salary) => {
      const internet = salary.allowances?.internet || 0;
      const transport = salary.allowances?.transport || 0;
      const other = salary.allowances?.other || 0;

      const oldSalaryWithAllowances =
        salary.basicSalary + internet + transport + other;

      const finalIncrementAmount = incrementAmount
        ? Math.round(Number(incrementAmount))
        : Math.round((oldSalaryWithAllowances * Number(percentage)) / 100);

      const calculatedPercentage = percentage
        ? Number(percentage)
        : Math.round((finalIncrementAmount / oldSalaryWithAllowances) * 100);

      const totalAllowances = internet + transport + other;
      const hasAllowances = totalAllowances > 0;

      let newBasicSalary,
        newInternet = internet,
        newTransport = transport,
        newOther = other;

      if (!hasAllowances) {
        newBasicSalary = salary.basicSalary + finalIncrementAmount;
      } else {
        const basicIncrement = Math.round(finalIncrementAmount * 0.75);
        const allowancesIncrement = finalIncrementAmount - basicIncrement;

        newBasicSalary = salary.basicSalary + basicIncrement;

        newInternet = Math.round(
          internet + (internet / totalAllowances) * allowancesIncrement
        );

        newTransport = Math.round(
          transport + (transport / totalAllowances) * allowancesIncrement
        );

        newOther = Math.round(
          other + (other / totalAllowances) * allowancesIncrement
        );
      }

      const newSalaryWithAllowances =
        newBasicSalary + newInternet + newTransport + newOther;

      return {
        newBasicSalary,
        newInternet,
        newTransport,
        newOther,
        incrementAmount: finalIncrementAmount,
        percentage: calculatedPercentage, 
        oldSalaryWithAllowances,
        newSalaryWithAllowances,
      };
    };

    const salaries = await Salary.find({
      _id: { $in: salaryId },
    }).populate("userId", "name email");

    if (!salaries.length) {
      return res
        .status(404)
        .json({ message: "No salaries found for the provided IDs" });
    }

    const bulkOps = [];
    const incrementLogs = [];

    for (const salary of salaries) {
      const calc = applyIncrementCalculation(salary);

      bulkOps.push({
        updateOne: {
          filter: { _id: salary._id },
          update: {
            $set: {
              basicSalary: calc.newBasicSalary,
              "allowances.internet": calc.newInternet,
              "allowances.transport": calc.newTransport,
              "allowances.other": calc.newOther,
            },
          },
        },
      });

      incrementLogs.push({
        salaryId: salary._id,
        amount: calc.incrementAmount,
        oldSalaryWithAllowances: calc.oldSalaryWithAllowances,
        newSalaryWithAllowances: calc.newSalaryWithAllowances,
        percentage: calc.percentage, 
        effectiveMonth,
        effectiveYear,
        monthYear,
        newTotalSalary: calc.newSalaryWithAllowances,
      });

      if (salary.userId?.email) {
        const template = emailTemplates.salaryIncrement({
          userName: salary.userId.name,
          percentage: calc.percentage,
          incrementAmount: calc.incrementAmount,
          newSalary: calc.newSalaryWithAllowances,
          effectiveMonth,
          effectiveYear,
        });

        await sendEmail({
          to: salary.userId.email,
          subject: template.subject,
          html: template.html,
        });
      }
    }

    await Salary.bulkWrite(bulkOps);
    await SalaryIncrement.insertMany(incrementLogs);

    return res.status(201).json({
      message: "Increment applied successfully",
      count: incrementLogs.length,
    });
  } catch (error) {
    console.error("Increment Error:", error);
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};
