import mongoose from "mongoose";

const studySessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    topic: { type: String, required: true, index: true },
    status: { type: String, enum: ["active", "completed", "abandoned"], default: "active" },
    startedAt: { type: Date, default: Date.now },
    endedAt: Date,
    durationSeconds: Number,
    behavioralMetrics: {
      typingSpeedWpm: Number,
      averagePauseMs: Number,
      backspaceRate: Number,
      rewriteFrequency: Number,
      focusScore: Number,
      hesitationIndex: Number,
      confidenceScore: Number,
      struggleScore: Number
    },
    predictedCognitiveState: String,
    adaptiveRecommendation: String,
    mentorHint: String,
    cognitiveStressInsight: String,
    retentionPlan: mongoose.Schema.Types.Mixed,
    conceptGraph: mongoose.Schema.Types.Mixed,
    predictionSource: String,
    predictionConfidence: Number,
    modelVersion: String
  },
  { timestamps: true }
);

studySessionSchema.index({ userId: 1, startedAt: -1 });

export const StudySession = mongoose.model("StudySession", studySessionSchema);
