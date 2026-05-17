import mongoose from "mongoose";

const patientRecordSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true,
            index: true
        },
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            required: true,
            index: true
        },
        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        symptoms: {
            type: [String],
            default: []
        },
        diagnosis: {
            type: String,
            required: true,
            trim: true
        },
        treatment: {
            type: String,
            trim: true
        },
        testResults: {
            type: String,
            trim: true
        },
        notes: {
            type: String,
            trim: true
        },
        recordDate: {
            type: Date,
            default: Date.now,
            index: true
        }
    },
    { timestamps: true }
);

patientRecordSchema.index({ patient: 1, recordDate: -1 });
patientRecordSchema.index({ hospital: 1, recordDate: -1 });

export const PatientRecord = mongoose.model("PatientRecord", patientRecordSchema);