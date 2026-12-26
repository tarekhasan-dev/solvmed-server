import { Router, Response } from "express";
import { isValidObjectId, Types } from "mongoose";
import Appointment, { type AppointmentStatus } from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import { chamberDays, chamberInfo } from "../utils/chamber.js";
import { authenticate, authorizeRoles, type AuthenticatedRequest } from "../middleware/auth.middleware.js";
const router = Router();
const slots = ["10:00 AM", "11:00 AM", "12:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "07:00 PM", "08:00 PM"];
const active: AppointmentStatus[] = ["Pending", "Confirmed"];
const day = (offset: number) => new Date(Date.now() + 6 * 3_600_000 + offset * 86_400_000).toISOString().slice(0, 10);
router.post("/", authenticate, authorizeRoles("patient"), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const doctorId = String(req.body?.doctorId ?? "");
    const date = String(req.body?.date ?? "");
    const timeSlot = String(req.body?.timeSlot ?? "");
    const symptoms = String(req.body?.symptoms ?? "").trim().slice(0, 500);
    const appointmentDate = new Date(`${date}T00:00:00.000Z`);
    if (!isValidObjectId(doctorId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(appointmentDate.getTime()) || date < day(1) || date > day(60) || !slots.includes(timeSlot)) {
      res.status(400).json({ success: false, message: "Please choose a valid date and time." });
      return;
    }
    if (!chamberDays(doctorId).includes(appointmentDate.getUTCDay()) || !chamberInfo(doctorId).slots.includes(timeSlot)) {
      res.status(400).json({ success: false, message: "The doctor does not sit at this day or time." });
      return;
    }const doctor = await Doctor.findOne({ _id: doctorId, isVerified: true });
    if (!doctor || !(await User.exists({ _id: doctor.user, isActive: true }))) {
      res.status(404).json({ success: false, message: "Doctor not found." });
      return;
    }
    const same = { doctor: new Types.ObjectId(doctorId), appointmentDate, timeSlot, status: { $in: active } };
    const taken = { success: false, message: "This time is already booked. Please choose another." };
    if (await Appointment.exists(same)) {
      res.status(409).json(taken);
      return;
    }
    const created = await Appointment.create({
      patient: new Types.ObjectId(req.user!.userId),
      doctor: new Types.ObjectId(doctorId),
      appointmentDate,
      timeSlot,
      consultationFee: doctor.consultationFee,
      symptoms,
    });
    const first = await Appointment.findOne(same).sort({ _id: 1 });
    if (first && String(first._id) !== String(created._id)) {
      await created.deleteOne();
      res.status(409).json(taken);
      return;
    }
    res.status(201).json({ success: true, message: "Appointment requested." });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({ success: false, message: "Could not book. Please try again." });
  }
});
export default router;