import { Hospital } from "../model/Hospital.db.js";
import { ModelTrainingJob } from "../model/ModelTrainingJob.db.js";
import { ModelVersion } from "../model/ModelVersion.db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const applyTrainingDates = (payload, status) => {
  if (status === "RUNNING") {
    payload.startedAt = new Date();
    payload.completedAt = undefined;
  }

  if (status === "COMPLETED" || status === "FAILED") {
    payload.completedAt = new Date();
  }
};

export const createTrainingJob = asyncHandler(async (req, res) => {
  const { description, hospitalsIncluded = [], status = "NOT_STARTED" } = req.body;

  if (hospitalsIncluded.length) {
    const count = await Hospital.countDocuments({ _id: { $in: hospitalsIncluded } });

    if (count !== hospitalsIncluded.length) {
      throw new ApiError(400, "One or more hospitals are invalid");
    }
  }

  const payload = {
    startedByAdmin: req.user._id,
    description,
    hospitalsIncluded,
    status
  };

  applyTrainingDates(payload, status);

  const job = await ModelTrainingJob.create(payload);
  const populatedJob = await ModelTrainingJob.findById(job._id)
    .populate("startedByAdmin", "fullname username email")
    .populate("hospitalsIncluded");

  return res
    .status(201)
    .json(new ApiResponse(201, populatedJob, "Training job created successfully"));
});

export const getTrainingJobs = asyncHandler(async (req, res) => {
  const jobs = await ModelTrainingJob.find()
    .populate("startedByAdmin", "fullname username email")
    .populate("hospitalsIncluded")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, jobs, "Training jobs fetched successfully"));
});

export const updateTrainingJob = asyncHandler(async (req, res) => {
  const allowedFields = ["description", "hospitalsIncluded", "status", "failureReason"];
  const payload = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });

  if (payload.status) {
    applyTrainingDates(payload, payload.status);
  }

  const job = await ModelTrainingJob.findByIdAndUpdate(
    req.params.jobId,
    payload,
    { new: true, runValidators: true }
  )
    .populate("startedByAdmin", "fullname username email")
    .populate("hospitalsIncluded");

  if (!job) {
    throw new ApiError(404, "Training job not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, job, "Training job updated successfully"));
});

export const createModelVersion = asyncHandler(async (req, res) => {
  const { trainingJobId, versionName, accuracy, loss, status = "DRAFT", notes } = req.body;

  if (!trainingJobId || !versionName) {
    throw new ApiError(400, "Training job and version name are required");
  }

  const trainingJob = await ModelTrainingJob.findById(trainingJobId);

  if (!trainingJob) {
    throw new ApiError(404, "Training job not found");
  }

  const modelVersion = await ModelVersion.create({
    trainingJob: trainingJobId,
    versionName,
    accuracy,
    loss,
    status,
    notes
  });

  const populatedVersion = await ModelVersion.findById(modelVersion._id).populate("trainingJob");

  return res
    .status(201)
    .json(new ApiResponse(201, populatedVersion, "Model version created successfully"));
});

export const getModelVersions = asyncHandler(async (req, res) => {
  const versions = await ModelVersion.find()
    .populate("trainingJob")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, versions, "Model versions fetched successfully"));
});

export const updateModelVersion = asyncHandler(async (req, res) => {
  const allowedFields = ["versionName", "accuracy", "loss", "status", "notes"];
  const payload = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });

  const modelVersion = await ModelVersion.findByIdAndUpdate(
    req.params.versionId,
    payload,
    { new: true, runValidators: true }
  ).populate("trainingJob");

  if (!modelVersion) {
    throw new ApiError(404, "Model version not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, modelVersion, "Model version updated successfully"));
});