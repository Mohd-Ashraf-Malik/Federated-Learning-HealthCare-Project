import mongoose from "mongoose";

const modelTrainingJobSchema = new mongoose.Schema(
    {
        startedByAdmin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        status: {
            type: String,
            enum: ["NOT_STARTED", "RUNNING", "COMPLETED", "FAILED"],
            default: "NOT_STARTED",
            index: true
        },
        description: {
            type: String,
            trim: true
        },
        hospitalsIncluded: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Hospital"
            }
        ],
        startedAt: {
            type: Date
        },
        completedAt: {
            type: Date
        },
        failureReason: {
            type: String,
            trim: true
        }
    },
    { timestamps: true }
);

modelTrainingJobSchema.index({ status: 1, createdAt: -1 });

export const ModelTrainingJob = mongoose.model("ModelTrainingJob", modelTrainingJobSchema);