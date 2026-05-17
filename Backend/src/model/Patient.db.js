import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
    {
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            required: true,
            index: true
        },
        patientCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        age: {
            type: Number,
            required: true,
            min: 0,
            max: 130
        },
        gender: {
            type: String,
            enum: ["MALE", "FEMALE", "OTHER"],
            required: true,
            uppercase: true,
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        bloodGroup: {
            type: String,
            enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    },
    { timestamps: true }
);

patientSchema.index({ hospital: 1, patientCode: 1 });
patientSchema.index({ name: "text", patientCode: "text" });

export const Patient = mongoose.model("Patient", patientSchema);