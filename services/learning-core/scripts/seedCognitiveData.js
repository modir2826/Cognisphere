import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/db.js";
import { User } from "../src/models/User.js";
import { CognitiveProfile } from "../src/models/CognitiveProfile.js";
import { StudySession } from "../src/models/StudySession.js";
import { getConceptGraph, buildRevisionPlan } from "../src/utils/cognitive.js";

const now = new Date();

const defaultRetentionSignals = (profile, topic = "DBMS") => {
  const revisionPlan = buildRevisionPlan({
    profile,
    topic,
    quizAnalytics: { weakSubtopics: profile.weakTopics?.slice(0, 2).map((item) => item.topic) || [], fakeUnderstandingCount: 0 },
    features: { struggleScore: 0.2 }
  });
  return revisionPlan;
};

const migrateProfile = async (profile) => {
  const weakTopic = profile.weakTopics?.[0]?.topic || "DBMS";
  profile.typingBaseline = profile.typingBaseline || profile.baselines?.averageTypingSpeedWpm || 32;
  profile.hesitationBaseline = profile.hesitationBaseline || profile.baselines?.hesitationIndex || 0.45;
  profile.focusPatterns = Array.isArray(profile.focusPatterns) ? profile.focusPatterns : [];
  profile.confidenceTrends = Array.isArray(profile.confidenceTrends) ? profile.confidenceTrends : [];
  profile.revisionFrequency = profile.revisionFrequency || 0;
  profile.fatigueTrends = Array.isArray(profile.fatigueTrends) ? profile.fatigueTrends : [];
  profile.conceptMasteryGraph = profile.conceptMasteryGraph || getConceptGraph(weakTopic);
  profile.retentionSignals = profile.retentionSignals || defaultRetentionSignals(profile, weakTopic);
  profile.coachInsights = Array.isArray(profile.coachInsights) && profile.coachInsights.length
    ? profile.coachInsights
    : ["Your cognitive baseline is ready for personalized revision." ];
  await profile.save();
};

const seed = async () => {
  await connectDatabase();
  const users = await User.find({}).select("_id role email name").lean();
  let touched = 0;

  for (const user of users) {
    let profile = await CognitiveProfile.findOne({ userId: user._id });
    if (!profile) {
      profile = await CognitiveProfile.create({
        userId: user._id,
        typingBaseline: 32,
        hesitationBaseline: 0.45,
        focusPatterns: [],
        confidenceTrends: [],
        revisionFrequency: 0,
        fatigueTrends: [],
        conceptMasteryGraph: getConceptGraph("DBMS"),
        retentionSignals: defaultRetentionSignals({ weakTopics: [] }, "DBMS"),
        coachInsights: ["Complete one study session to generate your cognitive fingerprint."]
      });
      touched += 1;
      continue;
    }
    await migrateProfile(profile);
    touched += 1;
  }

  const sessions = await StudySession.find({}).limit(500);
  for (const session of sessions) {
    if (!session.retentionPlan) {
      session.retentionPlan = defaultRetentionSignals({ weakTopics: [] }, session.topic || "DBMS");
    }
    if (!session.conceptGraph) {
      session.conceptGraph = getConceptGraph(session.topic || "DBMS");
    }
    await session.save();
  }

  console.log(`Seeded or migrated ${touched} cognitive profiles and ${sessions.length} study sessions.`);
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});