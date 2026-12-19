import mongoose from "mongoose";

const trainingDatasetEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    sessionId: { type: String, index: true },
    topic: String,
    features: mongoose.Schema.Types.Mixed,
    quizScore: Number,
    predictedState: String,
    actualState: String,
    labels: {
      fakeUnderstanding: Boolean,
      fatigueRisk: Boolean,
      confusionRisk: Boolean
    },
    sourceCollections: [String],
    readyForTraining: { type: Boolean, default: true }
  },
  { timestamps: true }
);

trainingDatasetEventSchema.index({ readyForTraining: 1, createdAt: -1 });

export const TrainingDatasetEvent = mongoose.model("TrainingDatasetEvent", trainingDatasetEventSchema);
