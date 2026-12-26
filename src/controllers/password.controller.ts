import { Request, Response } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import { isStrong } from "../utils/password.js";
const hash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
const LIFETIME = 30 * 60 * 1000;
const sendLink = async (to: string, link: string): Promise<void> => {
  const { SMTP_USER, SMTP_PASS, NODE_ENV } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    if (NODE_ENV !== "production") console.log("Password reset link:", link);
    else console.error("SMTP is not configured");
    return;
  }
  const mail = nodemailer.createTransport({ service: "gmail", auth: { user: SMTP_USER, pass: SMTP_PASS } });
  await mail.sendMail({ from: `SolvMed <${SMTP_USER}>`, to, subject: "Reset your SolvMed password", text: `Open this link within 30 minutes to set a new password:\n${link}\n\nIf you did not ask for this, ignore this email.` });
};
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email) {
      res.status(400).json({ success: false, message: "Email is required." });
      return;
    }
    const user = await User.findOne({ email, isActive: true }).select("+resetTokenExpires");
    const recent = user?.resetTokenExpires && user.resetTokenExpires.getTime() - Date.now() > LIFETIME - 60_000;
    if (user && !recent) {
      const token = crypto.randomBytes(32).toString("hex");
      await User.updateOne({ _id: user._id }, { resetTokenHash: hash(token), resetTokenExpires: new Date(Date.now() + LIFETIME) });
      const link = `${process.env.CLIENT_URL || "http://localhost:3000"}/reset-password#${token}`;
      void sendLink(user.email, link).catch((error) => console.error("Reset email error:", error));
    }
    res.status(200).json({ success: true, message: "If an account exists for this email, a reset link has been sent." });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ success: false, message: "Request failed. Please try again." });
  }
};
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, password } = req.body ?? {};
    if (typeof token !== "string" || typeof password !== "string" || !isStrong(password)) {
      res.status(400).json({ success: false, message: "Use at least 16 characters with upper and lowercase letters, a number and a symbol, or a passphrase of 4 or more words." });
      return;
    }
    const user = await User.findOneAndUpdate(
      { resetTokenHash: hash(token), resetTokenExpires: { $gt: new Date() }, isActive: true },
      { $set: { password: await bcrypt.hash(password, 12) }, $unset: { resetTokenHash: 1, resetTokenExpires: 1 } }
    );
    if (!user) {
      res.status(400).json({ success: false, message: "This link is invalid or has expired." });
      return;
    }
    res.status(200).json({ success: true, message: "Password updated. You can sign in now." });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, message: "Reset failed. Please try again." });
  }
};