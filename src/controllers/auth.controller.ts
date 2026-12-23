import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import User from "../models/User.js";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";
const generateToken = (userId: string, role: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  const options: SignOptions = {
    expiresIn: "7d",
  };
  return jwt.sign({ sub: userId, role }, secret, options);
};
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password, role, profileImage } = req.body;
    if (!name || !email || !password || !role) {
      res.status(400).json({
        success: false,
        message: "Name, email, password and role are required.",
      });
      return;
    }
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid input data.",
      });
      return;
    }
    if (!["patient", "doctor"].includes(role)) {
      res.status(400).json({
        success: false,
        message: "Only patient and doctor registration is allowed.",
      });
      return;
    }
    if (name.trim().length < 2) {
      res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters.",
      });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
      return;
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      res.status(400).json({
        success: false,
        message: "Password must contain uppercase and lowercase letters.",
      });
      return;
    }
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      profileImage:
        typeof profileImage === "string" ? profileImage.trim() : "",
    });
    const token = generateToken(user._id.toString(), user.role);
    res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");
    if (!user || !user.password) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
      return;
    }
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }
    const token = generateToken(user._id.toString(), user.role);
    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};
export const getMe = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }
    const user = await User.findById(userId);
    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "User account not found or inactive.",
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Profile retrieval error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve profile.",
    });
  }
};
