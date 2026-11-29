import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import PayrollInput from "../models/payrollModal.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const allCountry = CatchAsyncError(async (req, res, next) => {
  const filePath = path.join(__dirname, "../utils/countryData.json");
  const countryDataBuffer = await fs.readFile(filePath);

  const countryData = JSON.parse(countryDataBuffer.toString());
  const totalCountryData = countryData.length;

  if (countryData.length === 0) {
    return next(new ErrorHandler("Country Data is Empty", 404));
  }

  res.status(200).json({
    success: true,
    totalCountryData,
    countryData,
  });
});

export const searchCountry = CatchAsyncError(async (req, res, next) => {
  const query = req.query.query;

  if (!query || query.trim() === "") {
    return next(new ErrorHandler("Query parameter is required", 400));
  }

  const filePath = path.resolve("utils/countryData.json");
  const data = await fs.readFile(filePath, "utf-8");
  const countries = JSON.parse(data);

  const results = countries.filter((country) =>
    country.name.toLowerCase().includes(query.toLowerCase())
  );

  res.status(200).json({
    success: true,
    results,
  });
});

export const createPayrollStructure = CatchAsyncError(
  async (req, res, next) => {
    const { countryName, schemaName, fields, createdBy } = req.body;

    if (!countryName || !schemaName || !fields || fields.length === 0) {
      return next(new ErrorHandler("Please provide all required fields", 400));
    }

    const existing = await PayrollInput.findOne({ countryName, schemaName });

    if (existing) {
      return next(
        new ErrorHandler(
          "Payroll schema already exists for this country and name",
          409
        )
      );
    }

    const newSchema = await PayrollInput.create({
      countryName,
      schemaName,
      fields,
      createdBy,
    });

    res.status(201).json({
      success: true,
      message: "Payroll schema created successfully",
      data: newSchema,
    });
  }
);

export const getAllPayrollStructure = CatchAsyncError(
  async (req, res, next) => {
    const payrollStructure = await PayrollInput.find().sort({ createdAt: -1 });

    if (payrollStructure.length === 0) {
      return next(new ErrorHandler("No Payroll Schemas found", 404));
    }

    res.status(200).json({
      success: true,
      count: payrollStructure.length,
      data: payrollStructure,
    });
  }
);

export const getPayrollStructureByCountry = CatchAsyncError(
  async (req, res, next) => {
    const { countryName } = req.params;

    const payrollSchema = await PayrollInput.findOne({
      countryName
    });

    if (!payrollSchema) {
      return next(
        new ErrorHandler(
          `Payroll schema not found for country code: ${countryName}`,
          404
        )
      );
    }

    res.status(200).json({
      success: true,
      data: payrollSchema,
    });
  }
);
