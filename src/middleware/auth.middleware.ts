import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: "patient" | "doctor" | "admin";
  };
}
export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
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
      !decoded.sub ||
      !["patient", "doctor", "admin"].includes(
        String(decoded.role)
      )
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }
    req.user = {
      userId: String(decoded.sub),
      role: decoded.role as "patient" | "doctor" | "admin",
    };
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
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
