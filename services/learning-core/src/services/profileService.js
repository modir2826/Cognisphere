import { CognitiveProfile } from "../models/CognitiveProfile.js";
import { derivePersona, getConceptGraph, buildRevisionPlan } from "../utils/cognitive.js";

const avg = (items, fallback = 0) => (items.length ? items.reduce((sum, item) => sum + item, 0) / items.length : fallback);
const blend = (oldValue, newValue, weight = 0.25) => (oldValue ? oldValue * (1 - weight) + newValue * weight : newValue);

export const getOrCreateProfile = async (userId) => {
  let profile = await CognitiveProfile.findOne({ userId });
  if (!profile) profile = await CognitiveProfile.create({ userId });
  return profile;
};

export const updateProfileFromSession = async ({ userId, sessionId, topic, features = {}, quizAnalytics = {}, quizScore = 0 }) => {
  const profile = await getOrCreateProfile(userId);
  const topicKey = topic.toLowerCase().replace(/\s+/g, "-");
  const currentMastery = profile.topicMastery.get(topicKey) || 50;
  const nextMastery = Math.round(blend(currentMastery, quizScore, 0.35));

  profile.baselines.averageTypingSpeedWpm = blend(profile.baselines.averageTypingSpeedWpm, features.typingSpeedWpm || profile.baselines.averageTypingSpeedWpm, 0.22);
  profile.baselines.hesitationIndex = blend(profile.baselines.hesitationIndex, features.hesitationIndex || profile.baselines.hesitationIndex, 0.22);
  profile.baselines.focusScore = blend(profile.baselines.focusScore, features.focusScore || profile.baselines.focusScore, 0.22);
  profile.baselines.rewriteFrequency = blend(profile.baselines.rewriteFrequency, features.rewriteFrequency || profile.baselines.rewriteFrequency, 0.22);
  profile.baselines.backspaceRate = blend(profile.baselines.backspaceRate, features.backspaceRate || profile.baselines.backspaceRate, 0.22);
  profile.typingBaseline = blend(profile.typingBaseline, features.typingSpeedWpm || profile.typingBaseline, 0.22);
  profile.hesitationBaseline = blend(profile.hesitationBaseline, features.hesitationIndex || profile.hesitationBaseline, 0.22);
  profile.focusPatterns.push({
    sessionId,
    focus: Math.round((features.focusScore || 0.5) * 100),
    hesitation: Math.round((features.hesitationIndex || 0) * 100),
    load: Math.round((1 - (features.focusScore || 0.5)) * 100)
  });
  profile.focusPatterns = profile.focusPatterns.slice(-40);
  profile.confidenceTrend = blend(profile.confidenceTrend, quizAnalytics.avgConfidence || features.confidenceScore * 100 || profile.confidenceTrend, 0.28);
  profile.confidenceTrends.push(Math.round(profile.confidenceTrend));
  profile.confidenceTrends = profile.confidenceTrends.slice(-40);
  profile.learningSpeed = blend(profile.learningSpeed, quizScore / 100, 0.22);
  profile.attentionSpanMinutes = Math.round(blend(profile.attentionSpanMinutes, Math.max(8, Math.min(45, (features.focusScore || 0.7) * 28)), 0.25));
  profile.revisionFrequency = blend(profile.revisionFrequency || 0, Math.min(1, (quizAnalytics.weakSubtopics?.length || 0) / 4 + (quizAnalytics.fakeUnderstandingCount || 0) / 3), 0.28);
  profile.topicMastery.set(topicKey, nextMastery);

  const subjectRows = Array.from(profile.topicMastery.entries()).map(([key, mastery]) => ({ topic: key, mastery, attempts: 1, lastPracticedAt: new Date() }));
  profile.strongTopics = subjectRows.filter((item) => item.mastery >= 76).sort((a, b) => b.mastery - a.mastery);
  profile.weakTopics = subjectRows.filter((item) => item.mastery < 62).sort((a, b) => a.mastery - b.mastery);
  profile.quizPerformanceHistory.push({
    sessionId,
    topic,
    score: quizScore,
    avgConfidence: quizAnalytics.avgConfidence || 0,
    weakSubtopics: quizAnalytics.weakSubtopics || [],
    fakeUnderstandingCount: quizAnalytics.fakeUnderstandingCount || 0,
    hesitationCount: quizAnalytics.hesitationCount || 0
  });
  profile.quizPerformanceHistory = profile.quizPerformanceHistory.slice(-25);
  profile.growthTimeline.push({
    sessionId,
    topic,
    confidence: quizAnalytics.avgConfidence || Math.round((features.confidenceScore || 0.5) * 100),
    hesitation: features.hesitationIndex || 0,
    focus: Math.round((features.focusScore || 0.5) * 100),
    mastery: nextMastery
  });
  profile.growthTimeline = profile.growthTimeline.slice(-12);
  profile.learningPersona = derivePersona(profile);
  profile.conceptMasteryGraph = getConceptGraph(topic);
  profile.retentionSignals = buildRevisionPlan({ profile, topic, quizAnalytics, features });

  const recent = profile.quizPerformanceHistory.slice(-5);
  const insights = [];
  if (profile.attentionSpanMinutes <= 20) insights.push(`Your focus decreases after ${profile.attentionSpanMinutes} minutes.`);
  if (profile.weakTopics.some((item) => ["dbms", "operating-systems"].includes(item.topic))) insights.push("You struggle more with theoretical concepts.");
  if (avg(recent.map((item) => item.avgConfidence), 0) - avg(recent.map((item) => item.score), 0) > 15) insights.push("Your confidence exceeds actual performance.");
  if (profile.growthTimeline.length >= 2 && profile.growthTimeline.at(-1).hesitation < profile.growthTimeline[0].hesitation) insights.push("Your hesitation is reducing over time.");
  if (profile.revisionFrequency > 0.5) insights.push("You are relying on revision more often, so short recall drills will help retention.");
  if (profile.retentionSignals?.forgettingRisk > 0.65) insights.push("Long-term retention is slipping on one or more concepts.");
  profile.coachInsights = insights.length ? insights : ["Your personal cognitive baseline is becoming more accurate with every session."];

  await profile.save();
  return profile;
};
