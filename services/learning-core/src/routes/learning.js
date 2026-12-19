import express from "express";
import { AIPrediction } from "../models/AIPrediction.js";
import { BehavioralLog } from "../models/BehavioralLog.js";
import { CognitiveProfile } from "../models/CognitiveProfile.js";
import { QuizResult } from "../models/QuizResult.js";
import { StudySession } from "../models/StudySession.js";
import { TrainingDatasetEvent } from "../models/TrainingDatasetEvent.js";
import { optionalAuth } from "../middleware/auth.js";
import { getOrCreateProfile, updateProfileFromSession } from "../services/profileService.js";
import { getGuestUser } from "../services/userService.js";
import { predictWithMlService } from "../services/mlService.js";
import { evaluateInterviewAnswer, storeInterviewAnswer } from "../services/interviewService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildRecommendation, buildRevisionPlan, classifyState, explainPrediction, getConceptGraph, mentorResponse, summarizeClassAnalytics } from "../utils/cognitive.js";

export const learningRouter = express.Router();
learningRouter.use(optionalAuth);

const actor = async (req) => req.user || getGuestUser();

learningRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "cognisphere-mongoose-api" });
});

learningRouter.get("/concepts/:topic", asyncHandler(async (req, res) => {
  const graph = getConceptGraph(req.params.topic);
  return res.json(graph);
}));

learningRouter.post("/mentor", asyncHandler(async (req, res) => {
  const { sessionId, topic, features = {}, quizAnalytics = {}, state = "Guessing" } = req.body;
  const user = await actor(req);
  const profile = await getOrCreateProfile(user._id);
  const mentor = mentorResponse({ topic, state, profile, features, quizAnalytics });

  if (sessionId) {
    await StudySession.findOneAndUpdate(
      { sessionId },
      { mentorHint: mentor.hint, cognitiveStressInsight: mentor.stressInsight, adaptiveRecommendation: mentor.explanation },
      { upsert: false }
    );
  }

  return res.json(mentor);
}));

learningRouter.post("/revision/plan", asyncHandler(async (req, res) => {
  const { topic, features = {}, quizAnalytics = {} } = req.body;
  const user = await actor(req);
  const profile = await getOrCreateProfile(user._id);
  return res.json(buildRevisionPlan({ profile, topic, quizAnalytics, features }));
}));

learningRouter.post("/session", asyncHandler(async (req, res) => {
  const { sessionId, topic } = req.body;
  if (!sessionId || !topic) return res.status(400).json({ error: "sessionId and topic are required" });
  const user = await actor(req);
  await StudySession.findOneAndUpdate(
    { sessionId },
    { sessionId, topic, userId: user._id, startedAt: new Date(), status: "active" },
    { upsert: true, new: true }
  );
  await getOrCreateProfile(user._id);
  return res.status(201).json({ message: "session created", sessionId, userId: user._id });
}));

learningRouter.post("/behavior", asyncHandler(async (req, res) => {
  const { sessionId, topic, features = {}, records = [] } = req.body;
  if (!sessionId) return res.status(400).json({ error: "sessionId is required" });
  const user = await actor(req);
  const profile = await getOrCreateProfile(user._id);
  const state = classifyState(features, profile);

  await StudySession.findOneAndUpdate(
    { sessionId },
    {
      sessionId,
      userId: user._id,
      topic,
      behavioralMetrics: features,
      predictedCognitiveState: state,
      adaptiveRecommendation: buildRecommendation(state, profile.weakTopics)
    },
    { upsert: true, new: true }
  );

  if (records.length) {
    await BehavioralLog.insertMany(records.slice(-250).map((record) => ({
      sessionId,
      userId: user._id,
      topic,
      eventType: record.rewriteEvents ? "rewrite" : record.backspaces ? "backspace" : record.pauseMs > 1000 ? "typing_pause" : "snapshot",
      pauseMs: record.pauseMs,
      backspaces: record.backspaces,
      rewriteEvents: record.rewriteEvents,
      focusLossEvents: record.focusLossEvents,
      charsAdded: record.charsAdded,
      elapsedMs: record.elapsedMs,
      raw: record
    })));
  }

  return res.json({ message: "behavior saved", sessionId, predictedState: state });
}));

learningRouter.post("/quiz/evaluate", asyncHandler(async (req, res) => {
  const { sessionId, answers = {}, quizScore = 0, topic } = req.body;
  if (!sessionId) return res.status(400).json({ error: "sessionId is required" });
  const user = await actor(req);
  const session = await StudySession.findOne({ sessionId });
  const quizAnalytics = answers.analytics || {};

  const result = await QuizResult.create({
    sessionId,
    userId: user._id,
    topic: topic || session?.topic,
    quizScore,
    confidenceRatings: answers.confidence || {},
    answers,
    correctness: quizAnalytics.details || [],
    topicPerformance: {
      weakSubtopics: quizAnalytics.weakSubtopics || [],
      avgConfidence: quizAnalytics.avgConfidence,
      avgResponseTime: quizAnalytics.avgResponseTime,
      fakeUnderstandingCount: quizAnalytics.fakeUnderstandingCount,
      hesitationCount: quizAnalytics.hesitationCount
    }
  });

  if (session?.behavioralMetrics) {
    const profile = await updateProfileFromSession({
      userId: user._id,
      sessionId,
      topic: session.topic,
      features: session.behavioralMetrics,
      quizAnalytics,
      quizScore
    });
    await TrainingDatasetEvent.create({
      userId: user._id,
      sessionId,
      topic: session.topic,
      features: session.behavioralMetrics,
      quizScore,
      predictedState: session.predictedCognitiveState,
      actualState: quizScore >= 80 ? "Clear" : quizScore >= 55 ? "Confused" : "Fatigued",
      labels: {
        fakeUnderstanding: (quizAnalytics.fakeUnderstandingCount || 0) > 0,
        fatigueRisk: session.predictedCognitiveState === "Fatigued",
        confusionRisk: session.predictedCognitiveState === "Confused"
      },
      sourceCollections: ["StudySession", "BehavioralLog", "QuizResult", "CognitiveProfile"]
    });
    return res.json({ message: "quiz evaluated", quizScore, quizResultId: result._id, cognitiveProfile: profile });
  }

  return res.json({ message: "quiz evaluated", quizScore, quizResultId: result._id });
}));

learningRouter.post("/quiz/evaluate-interview", asyncHandler(async (req, res) => {
  const { 
    sessionId, 
    questionId, 
    transcribedText, 
    typedText, 
    mergedAnswer, 
    recordingDuration, 
    recordingAttempts, 
    speechToTextConfidence,
    editCount,
    difficulty,
    subtopic,
    responseTime
  } = req.body;

  if (!sessionId || !questionId || !mergedAnswer) {
    return res.status(400).json({ error: "sessionId, questionId, and mergedAnswer are required" });
  }

  const user = await actor(req);
  
  try {
    // Prepare answer data
    const answerData = {
      transcribedText,
      typedText,
      mergedAnswer,
      recordingDuration,
      recordingAttempts,
      speechToTextConfidence,
      editCount,
      subtopic,
      difficulty,
      responseTime
    };

    // Get the question from questionBank (in production, this would be from database)
    // For now, we'll use a simple heuristic evaluation
    const questionData = {
      referenceAnswer: "Technical answer with key concepts",
      expectedKeywords: ["algorithm", "data structure", "optimization", "performance"],
      evaluationMetric: "hybrid"
    };

    // Evaluate the answer
    const evaluationResult = await evaluateInterviewAnswer(answerData, questionData);

    // Store the answer in QuizResult
    await storeInterviewAnswer(user._id, sessionId, null, questionId, answerData, evaluationResult, QuizResult);

    return res.json({
      message: "interview answer evaluated",
      score: evaluationResult.score,
      semanticSimilarity: evaluationResult.semanticSimilarity,
      keywordCoverage: evaluationResult.keywordCoverage,
      keywordMatches: evaluationResult.keywordMatches,
      feedback: evaluationResult.feedback,
      metadata: evaluationResult.metadata
    });
  } catch (error) {
    console.error("Error evaluating interview answer:", error);
    return res.status(500).json({ error: "Failed to evaluate interview answer", details: error.message });
  }
}));

learningRouter.post("/prediction", asyncHandler(async (req, res) => {
  const { sessionId, rawBehavior = {}, quizScore = 0 } = req.body;
  if (!sessionId) return res.status(400).json({ error: "sessionId is required" });
  const user = await actor(req);
  const profile = await getOrCreateProfile(user._id);
  const session = await StudySession.findOne({ sessionId });
  let mlPrediction = null;
  try {
    mlPrediction = await predictWithMlService({ rawBehavior, quizScore });
  } catch (error) {
    console.error("ML prediction bridge failed", error);
  }

  const fallbackFeatures = {
    typingSpeedWpm: rawBehavior.typing_speed_wpm,
    averagePauseMs: rawBehavior.avg_pause_ms,
    backspaceRate: rawBehavior.backspace_rate,
    rewriteFrequency: rawBehavior.rewrite_frequency,
    focusScore: Math.max(0, 1 - (rawBehavior.focus_loss_events || 0) * 0.18),
    hesitationIndex: Math.min(2, (rawBehavior.avg_pause_ms || 0) / 1000 * 0.6 + (rawBehavior.backspace_rate || 0) * 4),
    confidenceScore: Math.max(0, Math.min(1, 1 - ((rawBehavior.avg_pause_ms || 0) / 2200))),
    struggleScore: Math.min(1, (rawBehavior.rewrite_frequency || 0) * 0.5 + (rawBehavior.backspace_rate || 0) * 1.5)
  };
  const features = mlPrediction?.features
    ? {
        typingSpeedWpm: mlPrediction.features.typing_speed_wpm ?? fallbackFeatures.typingSpeedWpm,
        averagePauseMs: mlPrediction.features.avg_pause_ms ?? fallbackFeatures.averagePauseMs,
        backspaceRate: mlPrediction.features.backspace_rate ?? fallbackFeatures.backspaceRate,
        rewriteFrequency: mlPrediction.features.rewrite_frequency ?? fallbackFeatures.rewriteFrequency,
        focusScore: mlPrediction.features.focus_score ?? fallbackFeatures.focusScore,
        hesitationIndex: mlPrediction.features.hesitation_index ?? fallbackFeatures.hesitationIndex,
        confidenceScore: mlPrediction.features.confidence_score ?? fallbackFeatures.confidenceScore,
        struggleScore: mlPrediction.features.struggle_score ?? fallbackFeatures.struggleScore
      }
    : fallbackFeatures;
  const predictedState = mlPrediction?.cognitive_state || classifyState(features, profile);
  const explanation = {
    confidence: mlPrediction?.prediction_confidence ?? explainPrediction(predictedState, features, profile).confidence,
    reasons: mlPrediction?.explainable_reasons || explainPrediction(predictedState, features, profile).reasons
  };
  const adaptiveRecommendation = mlPrediction?.adaptive_action || buildRecommendation(predictedState, profile.weakTopics);
  const burnoutRisk = mlPrediction?.burnout_risk ?? (predictedState === "Fatigued" ? 1 : 0);
  const fakeUnderstanding = mlPrediction?.fake_understanding ?? (predictedState === "Overconfident" && quizScore < 60 ? 1 : 0);

  await AIPrediction.create({
    sessionId,
    userId: user._id,
    topic: session?.topic,
    predictedState,
    predictionConfidence: explanation.confidence,
    explainableReasons: explanation.reasons,
    adaptiveRecommendation,
    rawBehavior,
    quizScore,
    modelVersion: mlPrediction ? "ml-service-v1" : "heuristic-fallback-v1"
  });

  await StudySession.findOneAndUpdate(
    { sessionId },
    {
      predictedCognitiveState: predictedState,
      adaptiveRecommendation,
      mentorHint: mlPrediction?.adaptive_action || adaptiveRecommendation,
      cognitiveStressInsight: mlPrediction?.explainable_reasons?.[0] || explanation.reasons[0],
      retentionPlan: buildRevisionPlan({ profile, topic: session?.topic || "", quizAnalytics: { fakeUnderstandingCount: fakeUnderstanding }, features }),
      conceptGraph: getConceptGraph(session?.topic || ""),
      predictionConfidence: explanation.confidence,
      modelVersion: mlPrediction ? "ml-service-v1" : "heuristic-fallback-v1",
      behavioralMetrics: { ...(session?.behavioralMetrics || {}), ...features },
      predictionSource: mlPrediction ? "ml-service" : "heuristic"
    }
  );

  return res.json({
    cognitive_state: predictedState,
    prediction_confidence: explanation.confidence,
    explainable_reasons: explanation.reasons,
    adaptive_action: adaptiveRecommendation,
    burnout_risk: burnoutRisk,
    fake_understanding: fakeUnderstanding,
    time_to_master_min: mlPrediction?.time_to_master_min || (predictedState === "Clear" ? 18 : predictedState === "Confused" ? 42 : 30),
    model_source: mlPrediction ? "ml-service" : "heuristic"
  });
}));

learningRouter.get("/profiles/:userId", asyncHandler(async (req, res) => {
  const profile = await CognitiveProfile.findOne({ userId: req.params.userId });
  if (!profile) return res.status(404).json({ error: "Profile not found" });
  return res.json(profile);
}));

learningRouter.get("/analytics/student/:userId", asyncHandler(async (req, res) => {
  const [profile, sessions, quizzes, predictions] = await Promise.all([
    CognitiveProfile.findOne({ userId: req.params.userId }),
    StudySession.find({ userId: req.params.userId }).sort({ startedAt: -1 }).limit(20),
    QuizResult.find({ userId: req.params.userId }).sort({ submittedAt: -1 }).limit(20),
    AIPrediction.find({ userId: req.params.userId }).sort({ createdAt: -1 }).limit(20)
  ]);
  return res.json({ profile, sessions, quizzes, predictions, revisionPlan: buildRevisionPlan({ profile, topic: sessions[0]?.topic || "", quizAnalytics: quizzes[0]?.topicPerformance || {} }) });
}));

learningRouter.get("/analytics/class", asyncHandler(async (_req, res) => {
  const [sessions, quizzes, predictions] = await Promise.all([
    StudySession.find({}).sort({ startedAt: -1 }).limit(200).lean(),
    QuizResult.find({}).sort({ submittedAt: -1 }).limit(200).lean(),
    AIPrediction.find({}).sort({ createdAt: -1 }).limit(200).lean()
  ]);
  return res.json(summarizeClassAnalytics({ sessions, quizzes, predictions }));
}));

learningRouter.get("/datasets/training", asyncHandler(async (_req, res) => {
  const events = await TrainingDatasetEvent.find({ readyForTraining: true }).sort({ createdAt: -1 }).limit(1000).lean();
  return res.json({
    count: events.length,
    generatedAt: new Date().toISOString(),
    dataset: events
  });
}));
