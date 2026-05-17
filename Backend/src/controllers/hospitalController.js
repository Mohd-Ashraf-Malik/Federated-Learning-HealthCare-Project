import { Hospital } from "../model/Hospital.db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createHospital = asyncHandler(async (req, res) => {
  const { name, branchCode, location, address, contactNumber } = req.body;

  if (!name || !branchCode || !location) {
    throw new ApiError(400, "Name, branch code and location are required");
  }

  const hospital = await Hospital.create({
    name,
    branchCode,
    location,
    address,
    contactNumber
  });

  return res
    .status(201)
    .json(new ApiResponse(201, hospital, "Hospital created successfully"));
});

export const getHospitals = asyncHandler(async (req, res) => {
  const hospitals = await Hospital.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, hospitals, "Hospitals fetched successfully"));
});

export const getHospitalById = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.params.hospitalId);

  if (!hospital) {
    throw new ApiError(404, "Hospital not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, hospital, "Hospital fetched successfully"));
});

export const updateHospital = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "branchCode", "location", "address", "contactNumber", "isActive"];
  const payload = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });

  const hospital = await Hospital.findByIdAndUpdate(
    req.params.hospitalId,
    payload,
    { new: true, runValidators: true }
  );

  if (!hospital) {
    throw new ApiError(404, "Hospital not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, hospital, "Hospital updated successfully"));
});

export const disableHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findByIdAndUpdate(
    req.params.hospitalId,
    { isActive: false },
    { new: true }
  );

  if (!hospital) {
    throw new ApiError(404, "Hospital not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, hospital, "Hospital disabled successfully"));
});