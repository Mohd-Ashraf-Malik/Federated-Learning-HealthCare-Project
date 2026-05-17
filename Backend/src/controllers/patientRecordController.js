import { Patient } from "../model/Patient.db.js";
import { PatientRecord } from "../model/PatientRecord.db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const populateRecord = (query) => {
  return query
    .populate("patient", "name patientCode age gender bloodGroup phone")
    .populate("hospital", "name branchCode location")
    .populate("doctor", "fullname username email role");
};

export const createPatientRecord = asyncHandler(async (req, res) => {
  const { patientId, symptoms = [], diagnosis, treatment, testResults, notes, recordDate } = req.body;

  if (!patientId || !diagnosis) {
    throw new ApiError(400, "Patient and diagnosis are required");
  }

  const patient = await Patient.findById(patientId);

  if (!patient) {
    throw new ApiError(404, "Patient not found");
  }

  const record = await PatientRecord.create({
    patient: patient._id,
    hospital: patient.hospital,
    doctor: req.user._id,
    symptoms: Array.isArray(symptoms)
      ? symptoms.filter(Boolean)
      : String(symptoms).split(",").map((item) => item.trim()).filter(Boolean),
    diagnosis,
    treatment,
    testResults,
    notes,
    recordDate: recordDate || Date.now()
  });

  const populatedRecord = await populateRecord(PatientRecord.findById(record._id));

  return res
    .status(201)
    .json(new ApiResponse(201, populatedRecord, "Patient record created successfully"));
});

export const getPatientRecords = asyncHandler(async (req, res) => {
  const { patientId, hospitalId, doctorId } = req.query;
  const query = {};

  if (patientId) query.patient = patientId;
  if (hospitalId) query.hospital = hospitalId;
  if (doctorId) query.doctor = doctorId;

  const records = await populateRecord(
    PatientRecord.find(query).sort({ recordDate: -1, createdAt: -1 })
  );

  return res
    .status(200)
    .json(new ApiResponse(200, records, "Patient records fetched successfully"));
});

export const getPatientRecordById = asyncHandler(async (req, res) => {
  const record = await populateRecord(PatientRecord.findById(req.params.recordId));

  if (!record) {
    throw new ApiError(404, "Patient record not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, record, "Patient record fetched successfully"));
});

export const updatePatientRecord = asyncHandler(async (req, res) => {
  const allowedFields = ["symptoms", "diagnosis", "treatment", "testResults", "notes", "recordDate"];
  const payload = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });

  if (payload.symptoms && !Array.isArray(payload.symptoms)) {
    payload.symptoms = String(payload.symptoms)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const record = await populateRecord(
    PatientRecord.findByIdAndUpdate(
      req.params.recordId,
      payload,
      { new: true, runValidators: true }
    )
  );

  if (!record) {
    throw new ApiError(404, "Patient record not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, record, "Patient record updated successfully"));
});

export const deletePatientRecord = asyncHandler(async (req, res) => {
  const record = await PatientRecord.findByIdAndDelete(req.params.recordId);

  if (!record) {
    throw new ApiError(404, "Patient record not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, record, "Patient record deleted successfully"));
});