import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: "patient" | "doctor" | "admin";
  };
}
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please provide a valid token.",
      });
      return;
    }
    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({
        success: false,
        message: "Authentication configuration error.",
      });
      return;
    }
    const decoded = jwt.verify(token, secret);
    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      !["patient", "doctor", "admin"].includes(String(decoded.role))
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }
    const user = await User.findById(decoded.sub).select("role isActive");
    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Your account is unavailable or deactivated. Please log in again.",
      });
      return;
    }
    if (user.role !== decoded.role) {
      res.status(401).json({
        success: false,
        message: "Your account permissions have changed. Please log in again.",
      });
      return;
    }
    req.user = {
      userId: user._id.toString(),
      role: user.role,
    };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
      return;
    }
    console.error("Authentication error:", error);
    res.status(500).json({
      success: false,
      message: "Authentication service is temporarily unavailable.",
    });
  }
};
export const authorizeRoles = (
  ...allowedRoles: Array<"patient" | "doctor" | "admin">
) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
      return;
    }
    next();
  };
};
