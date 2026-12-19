import mongoose from "mongoose";

const questionAnalyticsSchema = new mongoose.Schema(
  {
    questionId: String,
    subtopic: String,
    type: String,
    difficulty: String,
    selected: mongoose.Schema.Types.Mixed,
    correct: Boolean,
    confidence: Number,
    responseTime: Number,
    retries: Number,
    hesitationPattern: Boolean,
    fakeUnderstanding: Boolean,
    confidenceMismatch: Number
  },
  { _id: false }
);

const interviewAnswerSchema = new mongoose.Schema(
  {
    questionId: String,
    subtopic: String,
    difficulty: String,
    transcribedText: String,
    typedText: String,
    mergedAnswer: String,
    recordingDuration: Number,
    recordingAttempts: Number,
    speechToTextConfidence: Number,
    editCount: Number,
    mlScore: Number,
    keywordMatches: [
      {
        keyword: String,
        found: Boolean,
        confidence: Number
      }
    ],
    semanticSimilarity: Number,
    responseTime: Number,
    submittedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const interviewPerformanceSchema = new mongoose.Schema(
  {
    averageScore: Number,
    totalAttempts: Number,
    strongTopics: [String],
    weakTopics: [String],
    improvementTrend: Number
  },
  { _id: false }
);

const quizResultSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    topic: { type: String, index: true },
    quizScore: { type: Number, required: true },
    confidenceRatings: { type: Map, of: Number, default: {} },
    answers: mongoose.Schema.Types.Mixed,
    correctness: [questionAnalyticsSchema],
    interviewAnswers: [interviewAnswerSchema],
    interviewPerformance: interviewPerformanceSchema,
    topicPerformance: {
      weakSubtopics: [String],
      avgConfidence: Number,
      avgResponseTime: Number,
      fakeUnderstandingCount: Number,
      hesitationCount: Number
    },
    submittedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

quizResultSchema.index({ userId: 1, submittedAt: -1 });
quizResultSchema.index({ "interviewAnswers.questionId": 1 });

export const QuizResult = mongoose.model("QuizResult", quizResultSchema);
