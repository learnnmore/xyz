import express from "express";
import {
  createCheckoutSession,
  getAllPaymentInfo,
  getCompanyPayments,
  getPaymentInfo,
  processRefund,
} from "../controllers/payment.js";
import { authorizeRoles, isAdminAuthenticated } from "../middleware/auth.js";

const paymentRouter = express.Router();

paymentRouter.post(
  "/create-checkout-session",
  isAdminAuthenticated,
  authorizeRoles("company"),
  createCheckoutSession
);

paymentRouter.get(
  "/payment-info",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getPaymentInfo
);


paymentRouter.get(
  "/all-payment-info",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getAllPaymentInfo
);

paymentRouter.get(
  "/company-payment-info",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getCompanyPayments
);

paymentRouter.post(
  "/refund",
  isAdminAuthenticated,
  authorizeRoles("company"),
  processRefund
);

export default paymentRouter;
