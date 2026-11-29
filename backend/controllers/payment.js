import stripe from "stripe";
import ErrorHandler from "../utils/ErrorHandler.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import planModel from "../models/planModel.js";
import dotenv from "dotenv";
import PaymentInfo from "../models/paymentModal.js";
import mongoose from "mongoose";

dotenv.config();

const stripeInstance = stripe(process.env.STRIPE_SECRET_KEY);

const stripePriceIds = {
  basic: {
    monthly: process.env.BASIC_MONTHLY_PRICE,
    yearly: process.env.BASIC_YEARLY_PRICE,
  },
  standard: {
    monthly: process.env.STANDARD_MONTHLY_PRICE,
    yearly: process.env.STANDARD_YEARLY_PRICE,
  },
  premium: {
    monthly: process.env.PREMIUM_MONTHLY_PRICE,
    yearly: process.env.PREMIUM_YEARLY_PRICE,
  },
};

export const createCheckoutSession = CatchAsyncError(async (req, res, next) => {
  const { planId, billingCycle, isTrial } = req.body;
  const companyId = req.admin._id;

  if (!planId || !billingCycle) {
    return next(new ErrorHandler("Missing required fields", 400));
  }

  const plan = await planModel.findById(planId);
  if (!plan) {
    return next(new ErrorHandler("Invalid plan ID", 404));
  }

  const planNameLower = plan.planName.toLowerCase();

  if (billingCycle !== "monthly" && billingCycle !== "yearly") {
    return next(new ErrorHandler("Invalid billing cycle value", 400));
  }

  const priceId = stripePriceIds[planNameLower]?.[billingCycle];
  if (!priceId) {
    return next(
      new ErrorHandler(
        "Stripe Price ID not found for this plan and billing cycle",
        500
      )
    );
  }

  const trialDays = isTrial && plan.trialAvailable ? plan.trialDays : undefined;

  const session = await stripeInstance.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    subscription_data: {
      trial_period_days: trialDays,
      metadata: {
        companyId: companyId.toString(),
        planId: planId.toString(),
        isTrial: isTrial ? "true" : "false",
        billingCycle,
      },
    },
    success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/payment-cancel`,
  });

  res.status(200).json({
    success: true,
    url: session.url,
  });
});

export const stripeWebhook = async (req, res, next) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripeInstance.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        console.log("Checkout Session Completed");

        const subscription = await stripeInstance.subscriptions.retrieve(
          session.subscription
        );

        console.log("subscription object:", subscription);
        console.log(
          "subscription.current_period_end:",
          subscription.current_period_end
        );

        const { companyId, planId, isTrial, billingCycle } =
          subscription.metadata;

        if (
          !mongoose.Types.ObjectId.isValid(planId) ||
          !mongoose.Types.ObjectId.isValid(companyId)
        ) {
          throw new ErrorHandler(
            "Invalid planId or companyId in subscription metadata",
            400
          );
        }

        const planObjId = new mongoose.Types.ObjectId(planId);
        const companyObjId = new mongoose.Types.ObjectId(companyId);

        const plan = await planModel.findById(planObjId);
        if (!plan) throw new ErrorHandler("Plan not found", 404);

        const amount = subscription.items.data[0].price.unit_amount / 100;
        const currency = subscription.items.data[0].price.currency;

        const now = new Date();
        const trialDays = isTrial === "true" ? plan.trialDays : 0;
        const subscriptionStartDate = now;
        const subscriptionEndDate = new Date(now);
        subscriptionEndDate.setDate(
          subscriptionEndDate.getDate() +
            (trialDays || (billingCycle === "monthly" ? 30 : 365))
        );

        const rawTimestamp =
          subscription.current_period_end ??
          subscription.trial_end ??
          Math.floor(Date.now() / 1000) +
            (billingCycle === "monthly" ? 30 * 24 * 3600 : 365 * 24 * 3600);

        const nextBillingDate = new Date(rawTimestamp * 1000);
        if (nextBillingDate.toString() === "Invalid Date") {
          throw new ErrorHandler("Invalid next billing date", 400);
        }

        await PaymentInfo.create({
          companyId: companyObjId,
          planId: planObjId,
          subscriptionStartDate,
          subscriptionEndDate,
          nextBillingDate,
          billingCycle,
          amount,
          currency,
          transactionId: session.payment_intent || `txn_${Date.now()}`,
          paymentDate: now,
          invoiceNumber: session.invoice || `inv_${Date.now()}`,
          subscriptionId: session.subscription,
          sessionId: session.id,
          status: "active",
          isTrial: isTrial === "true",
          trialEndsAt: isTrial === "true" ? subscriptionEndDate : null,
          autoRenewal: !subscription.cancel_at_period_end,
        });

        break;
      }

      case "customer.subscription.deleted": {
        const deletedSubscription = event.data.object;

        await PaymentInfo.findOneAndUpdate(
          { subscriptionId: deletedSubscription.id },
          { status: "cancelled" }
        );

        console.log("Subscription Cancelled");
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object;

        const renewedAt = new Date(invoice.created * 1000);
        const renewedSub = await PaymentInfo.findOne({
          subscriptionId: invoice.subscription,
        });

        if (renewedSub) {
          renewedSub.renewalHistory = renewedSub.renewalHistory || [];

          const periodEndTimestamp = invoice.lines?.data?.[0]?.period?.end;

          let nextBillingDate = null;
          if (periodEndTimestamp && !isNaN(periodEndTimestamp)) {
            nextBillingDate = new Date(periodEndTimestamp * 1000);
          } else {
            console.warn(
              "Invalid nextBillingDate from invoice, skipping update."
            );
            nextBillingDate = null;
          }

          const transactionId = invoice.payment_intent || `txn_${Date.now()}`;

          renewedSub.renewalHistory.push({
            renewedAt,
            nextBillingDate,
            transactionId,
          });

          renewedSub.nextBillingDate = nextBillingDate;
          renewedSub.paymentDate = renewedAt;
          renewedSub.amount = invoice.amount_paid / 100;

          await renewedSub.save();
        }

        console.log("Invoice Payment Succeeded");
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error("Error handling webhook event:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getPaymentInfo = CatchAsyncError(async (req, res, next) => {
  const sessionId = req.query.session_id;
  if (!sessionId) {
    return next(new ErrorHandler("Session ID is required", 400));
  }

  const paymentInfo = await PaymentInfo.findOne({ sessionId }).populate({
    path: "planId",
    select: "planName",
  });

  if (!paymentInfo) {
    return next(new ErrorHandler("Payment info not found", 404));
  }

  res.status(200).json({
    success: true,
    paymentInfo,
  });
});

export const getAllPaymentInfo = CatchAsyncError(async (req, res, next) => {
  const paymentInfos = await PaymentInfo.find({})
    .populate({
      path: "planId",
      select: "planName",
    })
    .populate({
      path: "companyId",
      select: "name",
    });

  res.status(200).json({
    success: true,
    paymentInfos,
  });
});

export const getCompanyPayments = CatchAsyncError(async (req, res, next) => {
  const companyId = req.admin._id;

  if (!companyId) {
    return next(new ErrorHandler('Invalid company ID', 400));
  }

  const payments = await PaymentInfo.find({ companyId }).sort({ paymentDate: -1 });

  res.status(200).json({
    success: true,
    payments,
  });
});

export const processRefund = async (req, res, next) => {
  try {
    const { paymentId, refundReason } = req.body;

    if (!paymentId || !refundReason) {
      return res
        .status(400)
        .json({ message: "Payment ID and refund reason are required" });
    }

    const payment = await PaymentInfo.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    if (payment.isRefunded) {
      return res.status(400).json({ message: "Payment already refunded" });
    }

    if (payment.status !== "active") {
      return res.status(400).json({
        message: `Cannot refund payment with status ${payment.status}`,
      });
    }

    const refund = await stripeInstance.refunds.create({
      payment_intent: payment.transactionId,
      reason: "requested_by_customer",
    });

    payment.status = "refunded";
    payment.isRefunded = true;
    payment.refundedAt = new Date();
    payment.refundTransactionId = refund.id;
    payment.refundReason = refundReason;

    await payment.save();

    res.status(200).json({
      success: true,
      message: "Refund processed successfully",
      refundDetails: refund,
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};
