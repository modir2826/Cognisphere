export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, Number(value || 0)));

export const classifyState = (features = {}, profile = null) => {
  const focusScore = Number(features.focusScore ?? 0.5);
  const hesitationIndex = Number(features.hesitationIndex ?? 0);
  const confidenceScore = Number(features.confidenceScore ?? 0.5);
  const struggleScore = Number(features.struggleScore ?? 0);
  const typingSpeedWpm = Number(features.typingSpeedWpm ?? features.typing_speed_wpm ?? 0);
  const averagePauseMs = Number(features.averagePauseMs ?? features.avg_pause_ms ?? 0);

  if (profile) {
    const typingRatio = typingSpeedWpm / Math.max(profile.baselines?.averageTypingSpeedWpm || 1, 1);
    const hesitationRatio = hesitationIndex / Math.max(profile.baselines?.hesitationIndex || 0.05, 0.05);
    const focusDrop = (profile.baselines?.focusScore || 0.7) - focusScore;
    if (focusDrop > 0.28 && hesitationRatio > 1.2) return "Fatigued";
    if (hesitationRatio > 1.35 && struggleScore > 0.38) return "Confused";
    if (confidenceScore > 0.78 && struggleScore > 0.35) return "Overconfident";
    if (typingRatio > 0.92 && hesitationRatio < 0.9 && focusScore >= (profile.baselines?.focusScore || 0.7) - 0.08) return "Clear";
  }

  if (focusScore < 0.4 && averagePauseMs > 1400) return "Fatigued";
  if (confidenceScore < 0.45 && struggleScore > 0.5) return "Confused";
  if (confidenceScore > 0.7 && struggleScore < 0.2 && typingSpeedWpm > 28) return "Clear";
  if (confidenceScore > 0.75 && struggleScore > 0.4) return "Overconfident";
  return "Guessing";
};

export const explainPrediction = (state, features = {}, profile = null) => {
  const reasons = [];
  if (profile) reasons.push("Compared current behavior against the student's personalized cognitive baseline.");
  if ((features.hesitationIndex || 0) > (profile?.baselines?.hesitationIndex || 0.55)) reasons.push("Hesitation exceeded the expected personal range.");
  if ((features.focusScore || 0.5) < (profile?.baselines?.focusScore || 0.65)) reasons.push("Focus dropped below the student's baseline.");
  if ((features.confidenceScore || 0.5) > 0.75 && (features.struggleScore || 0) > 0.35) reasons.push("High confidence appeared alongside struggle signals.");
  if (!reasons.length) reasons.push("Behavior remained close to the current learned baseline.");
  return {
    state,
    confidence: state === "Clear" ? 0.82 : state === "Confused" ? 0.74 : state === "Fatigued" ? 0.78 : 0.68,
    reasons
  };
};

export const buildRecommendation = (state, weakTopics = []) => {
  const weak = weakTopics[0]?.topic || weakTopics[0]?.name || "the weakest concept";
  if (state === "Fatigued") return `Suggest a short reset, then continue with a lighter recap of ${weak}.`;
  if (state === "Confused") return `Review ${weak} with examples before raising difficulty.`;
  if (state === "Overconfident") return "Use challenge questions to calibrate confidence against accuracy.";
  if (state === "Clear") return "Increase difficulty with scenario-based transfer questions.";
  return "Provide guided practice until the student's baseline stabilizes.";
};

const conceptMaps = {
  dbms: {
    label: "DBMS",
    nodes: ["DBMS", "SQL", "Normalization", "Transactions", "Indexing", "ER Modeling"],
    edges: [
      ["DBMS", "SQL"],
      ["DBMS", "Normalization"],
      ["DBMS", "Transactions"],
      ["SQL", "Transactions"],
      ["SQL", "Indexing"],
      ["Normalization", "ER Modeling"]
    ]
  },
  os: {
    label: "Operating Systems",
    nodes: ["OS", "Processes", "Scheduling", "Memory", "Deadlocks", "Synchronization"],
    edges: [
      ["OS", "Processes"],
      ["Processes", "Scheduling"],
      ["Processes", "Synchronization"],
      ["Scheduling", "Deadlocks"],
      ["Memory", "Deadlocks"]
    ]
  },
  ds: {
    label: "Data Structures",
    nodes: ["DS", "Arrays", "Stacks", "Queues", "Trees", "Graphs"],
    edges: [
      ["DS", "Arrays"],
      ["Arrays", "Stacks"],
      ["Stacks", "Queues"],
      ["Queues", "Trees"],
      ["Trees", "Graphs"]
    ]
  },
  cn: {
    label: "Computer Networks",
    nodes: ["CN", "OSI", "TCP/IP", "Routing", "DNS", "Congestion Control"],
    edges: [
      ["CN", "OSI"],
      ["CN", "TCP/IP"],
      ["TCP/IP", "Routing"],
      ["OSI", "DNS"],
      ["Routing", "Congestion Control"]
    ]
  },
  aiml: {
    label: "Machine Learning",
    nodes: ["ML", "Features", "Regression", "Classification", "Overfitting", "Evaluation"],
    edges: [
      ["ML", "Features"],
      ["Features", "Regression"],
      ["Regression", "Classification"],
      ["Classification", "Overfitting"],
      ["Overfitting", "Evaluation"]
    ]
  },
  general: {
    label: "General Learning",
    nodes: ["Topic", "Concepts", "Practice", "Recall", "Confidence"],
    edges: [["Topic", "Concepts"], ["Concepts", "Practice"], ["Practice", "Recall"], ["Recall", "Confidence"]]
  }
};

const buildNodes = (map, weakTopics = []) => map.nodes.map((node) => ({
  id: node,
  label: node,
  risk: weakTopics.some((topic) => node.toLowerCase().includes(String(topic).toLowerCase())) ? 1 : 0
}));

export const getConceptGraph = (topic = "") => {
  const key = topic.toLowerCase().includes("database") || topic.toLowerCase().includes("dbms")
    ? "dbms"
    : topic.toLowerCase().includes("operating")
      ? "os"
      : topic.toLowerCase().includes("network")
        ? "cn"
        : topic.toLowerCase().includes("machine") || topic.toLowerCase().includes("ml")
          ? "aiml"
          : topic.toLowerCase().includes("data") || topic.toLowerCase().includes("array")
            ? "ds"
            : "general";
  const map = conceptMaps[key] || conceptMaps.general;
  const prerequisitePath = map.nodes.slice(0, Math.min(4, map.nodes.length));
  return {
    topicKey: key,
    label: map.label,
    nodes: buildNodes(map, prerequisitePath.slice(1)),
    edges: map.edges.map(([source, target]) => ({ source, target })),
    prerequisitePath,
    revisionCue: `Review ${prerequisitePath[1] || prerequisitePath[0]} before returning to ${prerequisitePath[prerequisitePath.length - 1] || map.label}.`
  };
};

export const buildRevisionPlan = ({ profile = {}, topic = "", quizAnalytics = {}, features = {} }) => {
  const weakTopics = profile.weakTopics || [];
  const attentionSpanMinutes = Number(profile.attentionSpanMinutes || profile.attentionSpan || 20);
  const retentionRisk = Math.max(
    0,
    Math.min(
      1,
      0.35 + (weakTopics.length * 0.12) + ((quizAnalytics.fakeUnderstandingCount || 0) * 0.12) + ((features.struggleScore || 0) * 0.3)
    )
  );
  const queue = [
    topic,
    weakTopics[0]?.topic || weakTopics[0]?.name || "core concept",
    weakTopics[1]?.topic || "supporting idea"
  ].filter(Boolean);
  return {
    forgottenTopics: queue.slice(1, 3),
    revisionQueue: queue.slice(0, 3),
    nextRevisionAt: new Date(Date.now() + Math.max(15, 60 - attentionSpanMinutes) * 60000).toISOString(),
    forgettingRisk: Number(retentionRisk.toFixed(2))
  };
};

export const mentorResponse = ({ topic = "", state = "Guessing", profile = {}, features = {}, quizAnalytics = {} }) => {
  const weakTopic = profile.weakTopics?.[0]?.topic || topic || "this concept";
  const focusDrop = (profile.baselines?.focusScore || 0.7) - (features.focusScore || 0.5);
  const explanation =
    state === "Fatigued"
      ? `You look cognitively overloaded on ${weakTopic}.`
      : state === "Confused"
        ? `You seem stuck on ${weakTopic}.`
        : state === "Overconfident"
          ? `Your confidence is running ahead of your accuracy on ${weakTopic}.`
          : state === "Clear"
            ? `You are handling ${weakTopic} well and ready for harder transfer questions.`
            : `You need one more guided pass on ${weakTopic}.`;

  return {
    tone: state,
    hint: state === "Confused" ? "Would you like a simpler example with one step at a time?" : state === "Fatigued" ? "Take a short break before continuing." : "Try explaining the concept in your own words.",
    simplerExplanation: `Start with the core idea of ${weakTopic} and then add one detail at a time.`,
    motivation: "Small recall wins strengthen your long-term cognitive baseline.",
    confidencePrompt: `How confident are you in ${weakTopic} right now?`,
    stressInsight: focusDrop > 0.2 || (quizAnalytics.hesitationCount || 0) > 1 ? `Cognitive stress increased during ${topic || weakTopic}.` : `Your study rhythm is stable for ${topic || weakTopic}.`,
    explanation
  };
};

export const summarizeClassAnalytics = ({ sessions = [], quizzes = [], predictions = [] }) => {
  const stateCounts = sessions.reduce((acc, session) => {
    const state = session.predictedCognitiveState || "Unknown";
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {});
  const topConfusionTopics = quizzes
    .flatMap((quiz) => (quiz.topicPerformance?.weakSubtopics || []).map((topic) => ({ topic, score: quiz.quizScore || 0 })))
    .reduce((acc, item) => {
      acc[item.topic] = acc[item.topic] || { topic: item.topic, hits: 0, avgScore: 0 };
      acc[item.topic].hits += 1;
      acc[item.topic].avgScore = (acc[item.topic].avgScore + item.score) / 2;
      return acc;
    }, {});

  const readiness = predictions.length
    ? Math.round(predictions.filter((prediction) => prediction.predictedState === "Clear").length / predictions.length * 100)
    : Math.round((sessions.filter((session) => session.predictedCognitiveState === "Clear").length / Math.max(sessions.length, 1)) * 100);

  return {
    classReadyPercent: readiness || 0,
    confusionTrends: Object.entries(stateCounts).map(([state, count]) => ({ state, count })),
    topicDifficultyHeatmap: Object.values(topConfusionTopics)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 6)
      .map((item) => ({ topic: item.topic, difficulty: Math.min(100, Math.round((100 - item.avgScore) + item.hits * 8)) })),
    engagementSummary: {
      highFocus: sessions.filter((session) => session.predictedCognitiveState === "Clear").length,
      overload: sessions.filter((session) => session.predictedCognitiveState === "Fatigued").length,
      confusion: sessions.filter((session) => session.predictedCognitiveState === "Confused").length
    },
    performanceClusters: [
      { name: "Clear", value: sessions.filter((session) => session.predictedCognitiveState === "Clear").length },
      { name: "Confused", value: sessions.filter((session) => session.predictedCognitiveState === "Confused").length },
      { name: "Fatigued", value: sessions.filter((session) => session.predictedCognitiveState === "Fatigued").length }
    ]
  };
};

export const derivePersona = (profile) => {
  const recent = profile.quizPerformanceHistory?.slice(-5) || [];
  const avgScore = recent.length ? recent.reduce((sum, item) => sum + item.score, 0) / recent.length : 70;
  const avgConfidence = recent.length ? recent.reduce((sum, item) => sum + item.avgConfidence, 0) / recent.length : profile.confidenceTrend;
  if ((profile.baselines?.averageTypingSpeedWpm || 0) >= 42 && avgScore < 70) return "Fast but Careless";
  if (avgConfidence - avgScore > 16) return "High Confidence / Low Accuracy";
  if ((profile.baselines?.hesitationIndex || 0) > 0.75 && avgScore >= 70) return "Hesitant Thinker";
  if ((profile.baselines?.averageTypingSpeedWpm || 0) < 26 && avgScore >= 76) return "Slow but Accurate";
  return "Analytical Learner";
};
