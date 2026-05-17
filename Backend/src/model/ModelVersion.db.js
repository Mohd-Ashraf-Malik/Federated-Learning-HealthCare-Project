import mongoose from "mongoose";

const modelVersionSchema = new mongoose.Schema(
    {
        trainingJob: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ModelTrainingJob",
            required: true,
            index: true
        },
        versionName: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        accuracy: {
            type: Number,
            min: 0,
            max: 1
        },
        loss: {
            type: Number,
            min: 0
        },
        status: {
            type: String,
            enum: ["DRAFT", "ACTIVE", "ARCHIVED", "FAILED"],
            default: "DRAFT",
            index: true
        },
        notes: {
            type: String,
            trim: true
        }
    },
    { timestamps: true }
);

export const ModelVersion = mongoose.model("ModelVersion", modelVersionSchema);