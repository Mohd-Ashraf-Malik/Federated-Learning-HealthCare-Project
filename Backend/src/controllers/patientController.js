import { Hospital } from "../model/Hospital.db.js";
import { Patient } from "../model/Patient.db.js";
import { PatientRecord } from "../model/PatientRecord.db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const buildPatientQuery = ({ search, hospitalId }) => {
  const query = {};

  if (hospitalId) {
    query.hospital = hospitalId;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { patientCode: { $regex: search, $options: "i" } }
    ];
  }

  return query;
};

export const createPatient = asyncHandler(async (req, res) => {
  const { hospitalId, patientCode, name, age, gender, phone, bloodGroup } = req.body;

  if (!hospitalId || !patientCode || !name || age === undefined || !gender) {
    throw new ApiError(400, "Hospital, patient code, name, age and gender are required");
  }

  const hospital = await Hospital.findById(hospitalId);

  if (!hospital || !hospital.isActive) {
    throw new ApiError(404, "Active hospital not found");
  }

  const patient = await Patient.create({
    hospital: hospitalId,
    patientCode,
    name,
    age,
    gender,
    phone,
    bloodGroup,
    createdBy: req.user._id
  });

  const populatedPatient = await Patient.findById(patient._id).populate("hospital");

  return res
    .status(201)
    .json(new ApiResponse(201, populatedPatient, "Patient created successfully"));
});

export const getPatients = asyncHandler(async (req, res) => {
  const query = buildPatientQuery(req.query);
  const patients = await Patient.find(query)
    .populate("hospital")
    .populate("createdBy", "fullname username email role")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, patients, "Patients fetched successfully"));
});

export const getPatientById = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.patientId)
    .populate("hospital")
    .populate("createdBy", "fullname username email role");

  if (!patient) {
    throw new ApiError(404, "Patient not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, patient, "Patient fetched successfully"));
});

export const updatePatient = asyncHandler(async (req, res) => {
  const allowedFields = ["hospitalId", "patientCode", "name", "age", "gender", "phone", "bloodGroup"];
  const payload = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });

  if (payload.hospitalId) {
    const hospital = await Hospital.findById(payload.hospitalId);

    if (!hospital || !hospital.isActive) {
      throw new ApiError(404, "Active hospital not found");
    }

    payload.hospital = payload.hospitalId;
    delete payload.hospitalId;
  }

  const patient = await Patient.findByIdAndUpdate(
    req.params.patientId,
    payload,
    { new: true, runValidators: true }
  ).populate("hospital");

  if (!patient) {
    throw new ApiError(404, "Patient not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, patient, "Patient updated successfully"));
});

export const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.patientId);

  if (!patient) {
    throw new ApiError(404, "Patient not found");
  }

  await PatientRecord.deleteMany({ patient: patient._id });

  return res
    .status(200)
    .json(new ApiResponse(200, patient, "Patient deleted successfully"));
});