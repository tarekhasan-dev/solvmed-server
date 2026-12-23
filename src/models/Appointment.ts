import mongoose, { Schema, Document, Model, Types } from "mongoose";
export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"
  | "Rejected";
export type PaymentStatus =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Refunded";
export interface IAppointment extends Document {
  patient: Types.ObjectId;
  doctor: Types.ObjectId;
  appointmentDate: Date;
  timeSlot: string;
  consultationFee: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  paymentTransactionId?: string;
  symptoms: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
const appointmentSchema = new Schema<IAppointment>(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    appointmentDate: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
      trim: true,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled", "Rejected"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },
    paymentTransactionId: {
      type: String,
      default: "",
    },
    symptoms: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
appointmentSchema.index({
  doctor: 1,
  appointmentDate: 1,
  timeSlot: 1,
  status: 1,
});
const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", appointmentSchema);
export default Appointment;
