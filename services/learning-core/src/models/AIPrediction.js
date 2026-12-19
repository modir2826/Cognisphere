import mongoose from "mongoose";

const aiPredictionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    topic: String,
    predictedState: { type: String, required: true },
    predictionConfidence: { type: Number, default: 0.7 },
    explainableReasons: [String],
    adaptiveRecommendation: String,
    rawBehavior: mongoose.Schema.Types.Mixed,
    quizScore: Number,
    modelVersion: { type: String, default: "personalized-rule-v1" }
  },
  { timestamps: true }
);

aiPredictionSchema.index({ userId: 1, createdAt: -1 });

export const AIPrediction = mongoose.model("AIPrediction", aiPredictionSchema);
