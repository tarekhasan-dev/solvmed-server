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
const getPublicUser = (user: InstanceType<typeof User>) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage || "",
  phone: user.phone || "",
  dob: user.dob || "",
  gender: user.gender || "",
  occupation: user.occupation || "",
  address: user.address || "",
  isVerified: user.isVerified,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});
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
      user: getPublicUser(user),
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
      user: getPublicUser(user),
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
      user: getPublicUser(user),
    });
  } catch (error) {
    console.error("Profile retrieval error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve profile.",
    });
  }
};
export const updateMe = async (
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
    const {
      name,
      email,
      phone,
      dob,
      gender,
      occupation,
      address,
      profileImage,
    } = req.body ?? {};
    if (typeof name !== "string" || typeof email !== "string") {
      res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
      return;
    }
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedName.length < 2 || normalizedName.length > 100) {
      res.status(400).json({
        success: false,
        message: "Name must contain 2 to 100 characters.",
      });
      return;
    }
    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }
    if (phone !== undefined && (
      typeof phone !== "string" || phone.trim().length > 30
    )) {
      res.status(400).json({
        success: false,
        message: "Phone number must be a valid string of up to 30 characters.",
      });
      return;
    }
    if (dob !== undefined && (
      typeof dob !== "string" ||
      (dob !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(dob))
    )) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid date of birth.",
      });
      return;
    }
    const allowedGenders = [
      "",
      "Male",
      "Female",
      "Other",
      "Prefer not to say",
    ];
    if (gender !== undefined && (
      typeof gender !== "string" || !allowedGenders.includes(gender)
    )) {
      res.status(400).json({
        success: false,
        message: "Please select a valid gender.",
      });
      return;
    }
    if (occupation !== undefined && (
      typeof occupation !== "string" || occupation.trim().length > 100
    )) {
      res.status(400).json({
        success: false,
        message: "Occupation cannot exceed 100 characters.",
      });
      return;
    }
    if (address !== undefined && (
      typeof address !== "string" || address.trim().length > 500
    )) {
      res.status(400).json({
        success: false,
        message: "Address cannot exceed 500 characters.",
      });
      return;
    }
    if (profileImage !== undefined) {
      if (typeof profileImage !== "string") {
        res.status(400).json({
          success: false,
          message: "Profile image must be a valid JPEG image.",
        });
        return;
      }
      if (profileImage !== "") {
        const imageMatch = profileImage.match(
          /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/
        );
        if (!imageMatch || profileImage.length > 1000000) {
          res.status(400).json({
            success: false,
            message: "Invalid image format or image is too large.",
          });
          return;
        }
        const imageBuffer = Buffer.from(imageMatch[1], "base64");
        if (
          imageBuffer.length === 0 ||
          imageBuffer.length > 750 * 1024 ||
          imageBuffer[0] !== 0xff ||
          imageBuffer[1] !== 0xd8 ||
          imageBuffer[2] !== 0xff
        ) {
          res.status(400).json({
            success: false,
            message: "Invalid JPEG image or image exceeds the 750 KB limit.",
          });
          return;
        }
      }
    }
    const user = await User.findById(userId);
    if (!user || !user.isActive) {
      res.status(404).json({
        success: false,
        message: "User account not found or inactive.",
      });
      return;
    }
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "This email address is already in use.",
      });
      return;
    }
    user.name = normalizedName;
    user.email = normalizedEmail;
    if (phone !== undefined) user.phone = phone.trim();
    if (dob !== undefined) user.dob = dob;
    if (gender !== undefined) user.gender = gender;
    if (occupation !== undefined) user.occupation = occupation.trim();
    if (address !== undefined) user.address = address.trim();
    if (profileImage !== undefined) user.profileImage = profileImage;
    await user.save();
    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: getPublicUser(user),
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
        message: "This email address is already in use.",
      });
      return;
    }
    console.error("Profile update error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
};
export const changePassword = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { currentPassword, newPassword } = req.body ?? {};
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        message: "New password must contain at least 6 characters.",
      });
      return;
    }
    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword)
    ) {
      res.status(400).json({
        success: false,
        message: "New password must contain uppercase and lowercase letters.",
      });
      return;
    }
    if (currentPassword === newPassword) {
      res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
      return;
    }
    const user = await User.findById(userId).select("+password");
    if (!user || !user.isActive || !user.password) {
      res.status(404).json({
        success: false,
        message: "User account not found or inactive.",
      });
      return;
    }
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isCurrentPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
      return;
    }
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.status(200).json({
      success: true,
      message: "Password updated successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Password change error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update password.",
    });
  }
};
export const deactivateAccount = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { currentPassword } = req.body ?? {};
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }
    if (typeof currentPassword !== "string" || !currentPassword) {
      res.status(400).json({
        success: false,
        message: "Please enter your current password.",
      });
      return;
    }
    const user = await User.findById(userId).select("+password");
    if (!user || !user.isActive || !user.password) {
      res.status(404).json({
        success: false,
        message: "User account not found or inactive.",
      });
      return;
    }
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Your current password is incorrect.",
      });
      return;
    }
    if (user.role === "admin") {
      const activeAdminCount = await User.countDocuments({
        role: "admin",
        isActive: true,
      });
      if (activeAdminCount <= 1) {
        res.status(403).json({
          success: false,
          message: "The last active administrator cannot deactivate their account.",
        });
        return;
      }
    }
    user.isActive = false;
    await user.save();
    res.status(200).json({
      success: true,
      message: "Your account has been deactivated successfully.",
    });
  } catch (error) {
    console.error("Account deactivation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to deactivate your account.",
    });
  }
};
