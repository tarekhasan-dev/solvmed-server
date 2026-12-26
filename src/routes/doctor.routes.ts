import { Router } from "express";
import { isValidObjectId } from "mongoose";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import { chamberDays, chamberInfo } from "../utils/chamber.js";
import { searchDoctors } from "../controllers/doctor.controller.js";
const router = Router();
router.get("/", searchDoctors);
router.get("/:id", async (req, res) => {
  try {
    const id = String(req.params.id);
    const doctor = isValidObjectId(id) ? await Doctor.findOne({ _id: id, isVerified: true }) : null;
    const account = doctor ? await User.findOne({ _id: doctor.user, isActive: true }) : null;
    if (!doctor || !account) {
      res.status(404).json({ success: false, message: "Doctor not found." });
      return;
    }
    res.json({
      success: true,
      doctor: {
        name: account.name,
        photo: account.profileImage,
        department: doctor.department,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experience: doctor.experience,
        location: doctor.location,
        bio: doctor.bio,
        fee: doctor.consultationFee,
        chamberDays: chamberDays(id),
        chamber: chamberInfo(id, doctor.location),
      },
    });
  } catch (error) {
    console.error("Doctor details error:", error);
    res.status(500).json({ success: false, message: "Could not load doctor." });
  }
});
export default router;