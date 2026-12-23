import mongoose, { Schema, Document, Model, Types } from "mongoose";
export interface IAvailability extends Document {
  doctor: Types.ObjectId;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const availabilitySchema = new Schema<IAvailability>(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    dayOfWeek: {
      type: String,
      enum: [
        "Saturday",
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
      ],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    slotDuration: {
      type: Number,
      required: true,
      min: 5,
      default: 30,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
availabilitySchema.index({ doctor: 1, dayOfWeek: 1 });
const Availability: Model<IAvailability> =
  mongoose.models.Availability ||
  mongoose.model<IAvailability>("Availability", availabilitySchema);
export default Availability;
