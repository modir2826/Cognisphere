import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./feature.css";
import { Activity, BarChart3, BrainCircuit, Home, Layers3, LineChart, PenLine } from "lucide-react";
import { BackgroundFX } from "./components/BackgroundFX";
import HomePage from "./pages/Home";
import TopicDashboard from "./pages/TopicDashboard";
import StudySession from "./pages/StudySession";
import Quiz from "./pages/Quiz";
import AnalyticsDashboard from "./pages/Dashboard";
import MicroTimeline from "./pages/MicroTimeline";
import { useTypingBehavior } from "./hooks/useTypingBehavior";
import { api } from "./services/api";
import { calculateFeatureSet, classifyCognitiveState } from "./utils/featureExtractor";
import { adaptiveRecommendation, evaluatePrediction } from "./utils/metrics";
import {
  buildPersonalizedRecommendation,
  loadStudentProfile,
  predictPersonalizedState,
  saveStudentProfile,
  updateStudentProfile
} from "./utils/studentProfileEngine";

const tabs = [
  ["landing", "Overview", Home], ["topics", "Topics", Layers3],
  ["study", "Study", PenLine], ["quiz", "Quiz", Activity],
  ["analytics", "Analytics", BarChart3], ["timeline", "Timeline", LineChart]
];

export default function LearningExperience() {
  const navigate = useNavigate();
  const { view: routeView } = useParams();
  const [view, setViewState] = useState(routeView || "landing");
  const setView = (nextView) => {
    setViewState(nextView);
    navigate(`/learn/${nextView}`, { replace: false });
  };
  useEffect(() => {
    setViewState(routeView || "landing");
  }, [routeView]);
  const [topic, setTopic] = useState("DBMS Normalization");
  const [report, setReport] = useState(null);
  const [studentProfile, setStudentProfile] = useState(loadStudentProfile);
  const [learningHistory, setLearningHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cognisphere.quizHistory") || "[]"); }
    catch { return []; }
  });
  const behavior = useTypingBehavior();
  const sessionId = useMemo(() => `session-${Date.now()}`, []);
  const liveFeatures = useMemo(() => calculateFeatureSet(behavior.records, 0), [behavior.records]);
  const liveCognitiveState = useMemo(
    () => predictPersonalizedState(liveFeatures, studentProfile), [liveFeatures, studentProfile]
  );

  const startSession = async (selectedTopic = "DBMS Normalization") => {
    setTopic(selectedTopic);
    setView("study");
    await api.createSession({ sessionId, topic: selectedTopic });
  };

  const handleQuizSubmit = async (quizScore, answers) => {
    const features = calculateFeatureSet(behavior.records, quizScore);
    const genericState = classifyCognitiveState(features);
    const fallbackPredictedState = predictPersonalizedState(features, studentProfile) || genericState;
    const fallbackEval = evaluatePrediction(fallbackPredictedState, quizScore);
    const fallbackRecommendation = buildPersonalizedRecommendation(studentProfile, fallbackPredictedState) || adaptiveRecommendation(fallbackPredictedState);

    await api.saveBehavior({ sessionId, topic, features, records: behavior.records });
    await api.submitQuiz({ sessionId, answers, quizScore, predictedState: fallbackPredictedState, topic });
    const nextHistory = [
      ...learningHistory,
      ...(answers?.analytics?.details || []).map((detail) => ({
        ...detail, topic, topicKey: answers?.quizProfile?.topicKey, createdAt: new Date().toISOString()
      }))
    ].slice(-60);
    setLearningHistory(nextHistory);
    localStorage.setItem("cognisphere.quizHistory", JSON.stringify(nextHistory));
    const nextProfile = updateStudentProfile({ profile: studentProfile, topic, features, quizAnalytics: answers?.analytics });
    setStudentProfile(nextProfile);
    saveStudentProfile(nextProfile);

    const prediction = await api.predict({
      sessionId, quizScore,
      rawBehavior: {
        typing_speed_wpm: features.typingSpeedWpm,
        avg_pause_ms: features.averagePauseMs,
        backspace_rate: features.backspaceRate,
        rewrite_frequency: features.rewriteFrequency,
        focus_loss_events: behavior.totals.focusLossEvents,
        tab_switch_count: behavior.totals.focusLossEvents,
        question_time_sec: 60
      }
    });

    const [mentor, conceptGraph, revisionPlan, classAnalytics] = await Promise.all([
      api.mentor({ sessionId, topic, features, quizAnalytics: answers?.analytics, state: prediction?.cognitive_state || fallbackPredictedState }),
      api.conceptGraph(topic),
      api.revisionPlan({ topic, features, quizAnalytics: answers?.analytics }),
      api.classAnalytics()
    ]);
    const predictedState = prediction?.cognitive_state || fallbackPredictedState;
    const evalResult = evaluatePrediction(predictedState, quizScore);
    setReport({
      ...(prediction ? evalResult : fallbackEval), predictedState,
      recommendation: prediction?.adaptive_action || fallbackRecommendation,
      features, quizScore, burnoutRisk: prediction?.burnout_risk,
      timeToMaster: prediction?.time_to_master_min,
      fakeUnderstandingFlag: prediction?.fake_understanding === 1 ? true : evalResult.fakeUnderstandingFlag,
      quizAnalytics: answers?.analytics, quizProfile: answers?.quizProfile,
      studentProfile: nextProfile, genericState, mentor, conceptGraph, revisionPlan, classAnalytics
    });
    setView("analytics");
  };

  return (
    <section className="relative isolate min-h-screen overflow-x-hidden bg-neuro-bg text-neuro-text">
      <BackgroundFX />
      <div className="relative z-10">

        {view === "landing" && <HomePage onExplore={() => setView("topics")} onStart={() => startSession()} />}
        {view === "topics" && <TopicDashboard onStart={startSession} />}
        {view === "study" && <StudySession topic={topic} behavior={behavior} onNext={() => setView("quiz")} />}
        {view === "quiz" && <Quiz sessionId={sessionId} topic={topic} explanation={behavior.text} cognitiveState={liveCognitiveState} features={liveFeatures} learningHistory={learningHistory} studentProfile={studentProfile} onQuizSubmit={handleQuizSubmit} />}
        {view === "analytics" && <AnalyticsDashboard report={report || { studentProfile }} onRestart={() => setView("topics")} />}
        {view === "timeline" && <MicroTimeline />}
      </div>
    </section>
  );
}
