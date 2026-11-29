import express from "express";
import {
  allCountry,
  createPayrollStructure,
  getAllPayrollStructure,
  getPayrollStructureByCountry,
  searchCountry,
} from "../controllers/payroll.js";
import { isManagerAuthenticated } from "../middleware/auth.js";
import {
  createPayrollRecord,
  deletePayrollRecord,
  getPayrollRecords,
} from "../controllers/payrollRecord.js";

const countryRouter = express.Router();

countryRouter.get("/all-country", isManagerAuthenticated, allCountry);

countryRouter.get("/search/countries", searchCountry);

countryRouter.post(
  "/payroll-structure",
  isManagerAuthenticated,
  createPayrollStructure
);

countryRouter.get("/all-payroll-structure", getAllPayrollStructure);

countryRouter.get(
  "/payroll-structure/:countryName",
  getPayrollStructureByCountry
);

countryRouter.post(
  "/create-payroll",
  isManagerAuthenticated,
  createPayrollRecord
);

countryRouter.get("/all-payroll", isManagerAuthenticated, getPayrollRecords);

countryRouter.delete("/delete-payroll-records/:payrollId",isManagerAuthenticated,deletePayrollRecord);


export default countryRouter;