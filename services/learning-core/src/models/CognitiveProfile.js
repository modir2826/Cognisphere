import mongoose from "mongoose";

const topicScoreSchema = new mongoose.Schema(
  {
    topic: String,
    mastery: { type: Number, default: 50 },
    attempts: { type: Number, default: 0 },
    lastPracticedAt: Date
  },
  { _id: false }
);

const cognitiveProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    baselines: {
      averageTypingSpeedWpm: { type: Number, default: 32 },
      hesitationIndex: { type: Number, default: 0.45 },
      focusScore: { type: Number, default: 0.72 },
      rewriteFrequency: { type: Number, default: 0.1 },
      backspaceRate: { type: Number, default: 0.08 }
    },
    typingBaseline: { type: Number, default: 32 },
    hesitationBaseline: { type: Number, default: 0.45 },
    focusPatterns: [
      {
        sessionId: String,
        focus: Number,
        hesitation: Number,
        load: Number,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    confidenceTrend: { type: Number, default: 62 },
    confidenceTrends: [Number],
    attentionSpanMinutes: { type: Number, default: 18 },
    learningSpeed: { type: Number, default: 0.62 },
    learningPersona: { type: String, default: "Analytical Learner" },
    revisionFrequency: { type: Number, default: 0 },
    fatigueTrends: [
      {
        sessionId: String,
        risk: Number,
        stress: Number,
        topic: String,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    conceptMasteryGraph: {
      nodes: [mongoose.Schema.Types.Mixed],
      edges: [mongoose.Schema.Types.Mixed]
    },
    strongTopics: [topicScoreSchema],
    weakTopics: [topicScoreSchema],
    topicMastery: { type: Map, of: Number, default: {} },
    quizPerformanceHistory: [
      {
        sessionId: String,
        topic: String,
        score: Number,
        avgConfidence: Number,
        weakSubtopics: [String],
        fakeUnderstandingCount: Number,
        hesitationCount: Number,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    growthTimeline: [
      {
        sessionId: String,
        topic: String,
        confidence: Number,
        hesitation: Number,
        focus: Number,
        mastery: Number,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    retentionSignals: {
      forgottenTopics: [String],
      revisionQueue: [String],
      nextRevisionAt: Date,
      forgettingRisk: { type: Number, default: 0.5 }
    },
    coachInsights: [String]
  },
  { timestamps: true }
);

export const CognitiveProfile = mongoose.model("CognitiveProfile", cognitiveProfileSchema);
