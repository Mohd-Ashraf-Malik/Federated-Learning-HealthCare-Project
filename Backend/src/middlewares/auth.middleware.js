import jwt from "jsonwebtoken";
import { User } from "../model/User.db.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  try {
    const decodedToken = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET || "demo-access-token-secret"
    );

    const user = await User.findById(decodedToken?._id).select("-password -refreshToken");

    if (!user || !user.isActive) {
      throw new ApiError(401, "Invalid access token");
    }

    req.user = user;
    next();
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }
});

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user?.role)) {
      throw new ApiError(403, "You are not allowed to perform this action");
    }

    next();
  };
};

export const requireAdmin = authorizeRoles("ADMIN");
export const requireDoctorOrAdmin = authorizeRoles("DOCTOR", "ADMIN");