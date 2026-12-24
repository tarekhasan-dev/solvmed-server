import { Router } from "express";
import {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
  deactivateAccount,
} from "../controllers/auth.controller.js";
import {
  authenticate,
  authorizeRoles,
} from "../middleware/auth.middleware.js";
const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);
router.put("/me", authenticate, updateMe);
router.post("/change-password", authenticate, changePassword);
router.post("/deactivate", authenticate, deactivateAccount);
router.get(
  "/admin-check",
  authenticate,
  authorizeRoles("admin"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted.",
    });
  }
);
router.get(
  "/doctor-check",
  authenticate,
  authorizeRoles("doctor"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Doctor access granted.",
    });
  }
);
router.get(
  "/patient-check",
  authenticate,
  authorizeRoles("patient"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Patient access granted.",
    });
  }
);
export default router;
