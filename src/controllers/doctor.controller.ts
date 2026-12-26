import { Request, Response } from "express";
import type { PipelineStage } from "mongoose";
import Doctor from "../models/Doctor.js";
import { chamberInfo } from "../utils/chamber.js";
const conditions: Record<string, string> = {
  "chest pain": "Cardiology", "blood pressure": "Cardiology", heart: "Cardiology",
  migraine: "Neurology", headache: "Neurology", seizure: "Neurology",
  child: "Pediatrics", vaccine: "Pediatrics",
  acne: "Dermatology", skin: "Dermatology", allergy: "Dermatology",
  "joint pain": "Orthopedics", "back pain": "Orthopedics", fracture: "Orthopedics",
  fever: "General Medicine", cough: "General Medicine", diabetes: "General Medicine",
};
const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 100) : "");
const like = (value: string) => new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
export const searchDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = text(req.query.search);
    const department = text(req.query.department);
    const location = text(req.query.location);
    const min = Number(text(req.query.minFee) || NaN);
    const max = Number(text(req.query.maxFee) || NaN);
    const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
    const limit = Math.min(24, Math.max(1, Math.floor(Number(req.query.limit)) || 9));
    const match: Record<string, unknown> = { isVerified: true };
    if (department) match.department = department;
    if (location) match.location = like(location);
    const fee: Record<string, number> = {};
    if (!Number.isNaN(min)) fee.$gte = min;
    if (!Number.isNaN(max)) fee.$lte = max;
    if (Object.keys(fee).length) match.consultationFee = fee;
    const sorts: Record<string, Record<string, 1 | -1>> = {
      rating: { averageRating: -1, _id: 1 },
      fee_asc: { consultationFee: 1, _id: 1 },
      fee_desc: { consultationFee: -1, _id: 1 },
      experience: { experience: -1, _id: 1 },
    };
    const base: PipelineStage[] = [
      { $match: match },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "account" } },
      { $unwind: "$account" },
      { $match: { "account.isActive": true } },
    ];
    if (search) {
      const term = like(search);
      const related = Object.entries(conditions).filter(([key]) => search.toLowerCase().includes(key)).map(([, dept]) => dept);
      base.push({
        $match: {
          $or: [
            { "account.name": term }, { department: term }, { specialization: term }, { bio: term },
            ...(related.length ? [{ department: { $in: related } }] : []),
          ],
        },
      });
    }
    const [doctors, count] = await Promise.all([
      Doctor.aggregate([
        ...base,
        { $sort: sorts[text(req.query.sort)] ?? sorts.rating },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: { name: "$account.name", photo: "$account.profileImage", department: 1, location: 1, experience: 1, fee: "$consultationFee", rating: "$averageRating" } },
      ]),
      Doctor.aggregate([...base, { $count: "total" }]),
    ]);
    const total: number = count[0]?.total ?? 0;
    res.status(200).json({ success: true, doctors: doctors.map((d) => ({ ...d, chamber: chamberInfo(String(d._id), d.location) })), total, page, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) {
    console.error("Doctor search error:", error);
    res.status(500).json({ success: false, message: "Could not load doctors." });
  }
};