import mongoose from "mongoose";

const { Schema, model } = mongoose;

const paymentInfoSchema = new Schema(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    planId: {
      type: Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },

    subscriptionStartDate: {
      type: Date,
      required: true,
    },
    subscriptionEndDate: {
      type: Date,
      required: true,
    },
    nextBillingDate: {
      type: Date,
      required: true,
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    sessionId: {
      type: String,
      required: true,
      unique: true,
    },

    amount: {
      type: Number,
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      sparse: true,
    },
    paymentDate: {
      type: Date,
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
      sparse: true,
    },

    subscriptionId: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "cancelled", "refunded", "expired"],
      default: "active",
    },

    isTrial: {
      type: Boolean,
      default: false,
    },
    trialEndsAt: {
      type: Date,
      default: null,
    },

    isRefunded: {
      type: Boolean,
      default: false,
    },
    refundedAt: {
      type: Date,
    },
    refundTransactionId: {
      type: String,
      default: null,
    },
    refundReason: {
      type: String,
      default: null,
    },

    autoRenewal: {
      type: Boolean,
      default: true,
    },
    renewalHistory: [
      {
        renewedAt: { type: Date, required: true },
        nextBillingDate: { type: Date, required: true },
        transactionId: { type: String, required: true },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const PaymentInfo = model("PaymentInfo", paymentInfoSchema);

export default PaymentInfo;
