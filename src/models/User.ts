import mongoose, { Schema, Document, Model } from "mongoose";
export type UserRole = "patient" | "doctor" | "admin";
export type UserGender =
  | "Male"
  | "Female"
  | "Other"
  | "Prefer not to say"
  | "";
export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  profileImage?: string;
  phone?: string;
  dob?: string;
  gender?: UserGender;
  occupation?: string;
  address?: string;
  resetTokenHash?: string;
  resetTokenExpires?: Date;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      default: "patient",
      required: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    dob: {
      type: String,
      default: "",
      trim: true,
    },
    gender: {
      type: String,
      enum: ["", "Male", "Female", "Other", "Prefer not to say"],
      default: "",
    },
    occupation: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    address: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);
export default User;
