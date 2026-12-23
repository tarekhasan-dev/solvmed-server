import mongoose, { Schema, Document, Model, Types } from "mongoose";
export type PaymentMethod = "SSLCommerz" | "Stripe";
export type PaymentStatus =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Cancelled"
  | "Refunded";
export interface IPayment extends Document {
  patient: Types.ObjectId;
  appointment: Types.ObjectId;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  gatewayResponse?: Record<string, unknown>;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
const paymentSchema = new Schema<IPayment>(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    appointment: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "BDT",
      uppercase: true,
    },
    paymentMethod: {
      type: String,
      enum: ["SSLCommerz", "Stripe"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Cancelled", "Refunded"],
      default: "Pending",
    },
    gatewayResponse: {
      type: Schema.Types.Mixed,
      default: {},
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
const Payment: Model<IPayment> =
  mongoose.models.Payment ||
  mongoose.model<IPayment>("Payment", paymentSchema);
export default Payment;
