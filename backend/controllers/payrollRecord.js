import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import PayrollRecord from "../models/payrollRecordModal.js";
import { decryptData, encryptData } from "../utils/encrypt.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import path from "path";
import ejs from "ejs";
import puppeteer from "puppeteer";
import fs from "fs";

export const createPayrollRecord = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  const { employeeId, country, data } = req.body;

  if (!employeeId || !country || !data) {
    return next(new ErrorHandler("Missing required fields", 400));
  }

  const encryptedData = encryptData(data);

  let calculatedFinalSalary = 0;

  try {
    const totalEarnings =
      data.earnings?.reduce((sum, item) => sum + Number(item.amount || 0), 0) ||
      0;
    const totalDeductions =
      data.deductions?.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ) || 0;
    calculatedFinalSalary = totalEarnings - totalDeductions;
  } catch (error) {
    return next(new ErrorHandler("Invalid payroll data format", 400));
  }

  const encryptedFinalSalary = encryptData(calculatedFinalSalary);

  const newRecord = await PayrollRecord.create({
    companyId: user.companyId,
    managerId: user._id,
    employeeId,
    country,
    data: encryptedData,
    finalSalary: encryptedFinalSalary,
  });

  res.status(201).json({
    success: true,
    message: "Payroll created successfully",
    payrollRecordId: newRecord._id,
  });
});

export const getPayrollRecords = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  const records = await PayrollRecord.find({
    companyId: user.companyId,
  }).populate("employeeId", "jobInfo.name jobInfo.employeeId");

  const decryptedRecords = records.map((record) => {
    const finalSalary = decryptData(record.finalSalary);
    const emp = record.employeeId;

    return {
      payrollId: record._id,
      employeeName: emp.jobInfo.name || "N/A",
      employeeId: emp.jobInfo.employeeId || "N/A",
      country: record.country,
      finalSalary: finalSalary,
    };
  });

  res.status(200).json({
    success: true,
    data: decryptedRecords,
  });
});

export const deletePayrollRecord = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  const { payrollId } = req.params;

  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  const record = await PayrollRecord.findOne({
    _id: payrollId,
    companyId: user.companyId,
  });

  if (!record) {
    return next(new ErrorHandler("Payroll record not found", 404));
  }

  await record.deleteOne();

  res.status(200).json({
    success: true,
    message: "Payroll record deleted successfully",
  });
});

export const downloadSalarySlip = CatchAsyncError(async (req, res, next) => {
  const { id: payrollId } = req.params;

  const payrollData = await PayrollRecord.findById(payrollId)
    .populate("employeeId", "jobInfo.name jobInfo.employeeId")
    .lean();

  if (!payrollData) {
    return next(new ErrorHandler("Payroll slip not found", 404));
  }

  let decryptedData = {};
  try {
    decryptedData = decryptData(payrollData.data);
    decryptedData.finalSalary = decryptData(payrollData.finalSalary);
  } catch (err) {
    console.error("Error decrypting payroll data:", err);
    return next(new ErrorHandler("Error decrypting payroll data", 500));
  }

  const employeeDetails = payrollData.employeeId || {};
  const renderData = {
    employeeName: employeeDetails.jobInfo?.name || "Unknown",
    employeeId: employeeDetails.jobInfo?.employeeId || "Unknown",
    country: payrollData.country || "Unknown",
    earnings: decryptedData.earnings || [],
    deductions: decryptedData.deductions || [],
    finalSalary: decryptedData.finalSalary,
  };

  const templatePath = path.resolve("views", "salary-slip.ejs");
  let html = "";
  try {
    html = await ejs.renderFile(templatePath, renderData);
  } catch (err) {
    console.error("Error rendering EJS:", err);
    return next(new ErrorHandler("Error rendering salary slip HTML", 500));
  }

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });
    await browser.close();

    if (!pdfBuffer || !pdfBuffer.length) {
      return next(new ErrorHandler("Failed to generate PDF", 500));
    }

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=salarySlip-${renderData.employeeId}.pdf`,
      "Content-Length": pdfBuffer.length,
    });

    return res.end(pdfBuffer);
  } catch (err) {
    if (browser) await browser.close();
    console.error("Error in PDF generation:", err);
    return next(new ErrorHandler("Error generating PDF file", 500));
  }
});


