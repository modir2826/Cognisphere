import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { AlertTriangle, BrainCircuit, Gauge, Lightbulb, Sparkles, TrendingUp, UserRound } from "lucide-react";
import { heatmap, statePie, trendData } from "../data/neuroData";
import { Button } from "../components/ui/Button";
import { GlassCard } from "../components/ui/GlassCard";
import ConceptGraphPanel from "../components/Dashboard/ConceptGraphPanel";
import MentorAssistantPanel from "../components/Dashboard/MentorAssistantPanel";
import RevisionPlanPanel from "../components/Dashboard/RevisionPlanPanel";
import ClassAnalyticsPanel from "../components/Dashboard/ClassAnalyticsPanel";

const chartText = { fill: "#94A3B8", fontSize: 12 };

const Dashboard = ({ report, onRestart }) => {
  const efficiency = report?.quizScore ? Math.max(52, Math.min(94, report.quizScore + 12)) : 82;
  const quizAnalytics = report?.quizAnalytics;
  const profile = report?.studentProfile;
  const weakArea = quizAnalytics?.weakSubtopics?.[0] || report?.quizProfile?.weakSubtopics?.[0] || "DBMS theory";
  const growthData = profile?.growthTimeline?.length ? profile.growthTimeline : [
    { label: "S1", confidence: 62, hesitation: 0.7, focus: 58, mastery: 50 },
    { label: "S2", confidence: 68, hesitation: 0.6, focus: 64, mastery: 58 },
    { label: "S3", confidence: 73, hesitation: 0.48, focus: 71, mastery: 66 }
  ];
  const subjectRows = Object.entries(profile?.topicMastery || { dbms: 54, os: 48, ds: 78 }).map(([subject, mastery]) => ({
    subject: subject.toUpperCase(),
    mastery
  }));

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm text-neuro-cyan">AI Analytics Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-white">Cognitive learning intelligence</h1>
          <p className="mt-2 text-sm text-slate-400">Human-friendly insights from behavioral signals and quiz calibration.</p>
        </div>
        <Button variant="secondary" onClick={onRestart}>Start New Session</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Predicted State", report?.predictedState || "Focused", BrainCircuit],
          ["Learning Efficiency", `${efficiency}%`, Gauge],
          ["Weak Area", weakArea, AlertTriangle],
          ["Learner Persona", profile?.persona || "Analytical Learner", UserRound]
        ].map(([label, value, Icon]) => (
          <GlassCard key={label}>
            <Icon className="mb-4 h-6 w-6 text-neuro-cyan" />
            <p className="text-sm text-slate-400">{label}</p>
            <h3 className="mt-1 text-2xl font-bold text-white">{value}</h3>
          </GlassCard>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <ConceptGraphPanel conceptGraph={report?.conceptGraph} topic={report?.quizProfile?.topic || "DBMS"} />
        <MentorAssistantPanel mentor={report?.mentor} predictedState={report?.predictedState} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <RevisionPlanPanel revisionPlan={report?.revisionPlan} />
        <ClassAnalyticsPanel classAnalytics={report?.classAnalytics} />
      </div>

      {profile && (
        <GlassCard className="mt-6">
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h3 className="flex items-center gap-2 font-bold text-white"><Sparkles className="h-5 w-5 text-neuro-cyan" /> Student Cognitive Profile</h3>
              <p className="mt-1 text-sm text-slate-400">Personal baselines learned from this student's historical sessions.</p>
            </div>
            <div className="rounded-lg border border-neuro-violet/30 bg-neuro-violet/10 px-4 py-2 text-sm font-semibold text-neuro-violet">
              {profile.sessions} session{profile.sessions === 1 ? "" : "s"} learned
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              ["Typing speed", `${Math.round(profile.averageTypingSpeed)} WPM`],
              ["Hesitation baseline", profile.hesitationBaseline],
              ["Focus level", `${Math.round(profile.focusLevel * 100)}%`],
              ["Confidence trend", `${Math.round(profile.confidenceTrend)}%`],
              ["Learning speed", `${Math.round(profile.learningSpeed * 100)}%`],
              ["Attention span", `${profile.attentionSpan} min`]
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-black/20 p-4">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-2 text-xl font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/[0.05] p-4">
              <p className="mb-3 text-sm font-semibold text-white">Strong subjects</p>
              <p className="text-sm text-slate-400">
                {profile.strongSubjects?.length ? profile.strongSubjects.map((item) => `${item.key.toUpperCase()} ${item.mastery}%`).join(", ") : "Still calibrating strengths"}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.05] p-4">
              <p className="mb-3 text-sm font-semibold text-white">Weak subjects</p>
              <p className="text-sm text-slate-400">
                {profile.weakSubjects?.length ? profile.weakSubjects.map((item) => `${item.key.toUpperCase()} ${item.mastery}%`).join(", ") : "No persistent weak subject yet"}
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {quizAnalytics && (
        <GlassCard className="mt-6">
          <h3 className="mb-4 font-bold text-white">Adaptive Quiz Analytics</h3>
          <div className="grid gap-3 md:grid-cols-4">
            {[
              ["Quiz score", `${quizAnalytics.score}%`],
              ["Avg confidence", `${quizAnalytics.avgConfidence}%`],
              ["Fake understanding flags", quizAnalytics.fakeUnderstandingCount],
              ["Hesitation patterns", quizAnalytics.hesitationCount]
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-black/20 p-4">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(quizAnalytics.details || []).slice(0, 4).map((item) => (
              <div key={item.questionId} className="rounded-lg border border-white/10 bg-white/[0.05] p-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="font-semibold text-white">{item.subtopic}</span>
                  <span className={item.correct ? "text-neuro-success" : "text-neuro-danger"}>{item.correct ? "Correct" : "Needs review"}</span>
                </div>
                <p className="mt-2 text-slate-400">
                  Confidence {item.confidence}% - Response {Math.round(item.responseTime / 1000)}s - Retries {item.retries}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.3fr]">
        <GlassCard className="min-h-[330px]">
          <h3 className="mb-4 font-bold text-white">Cognitive State Pie Chart</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statePie} dataKey="value" innerRadius={64} outerRadius={96} paddingAngle={5}>
                {statePie.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="min-h-[330px]">
          <h3 className="mb-4 font-bold text-white">Learning Trend Graph</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="focus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="minute" tick={chartText} axisLine={false} tickLine={false} />
              <YAxis tick={chartText} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
              <Area type="monotone" dataKey="focus" stroke="#06B6D4" fill="url(#focus)" strokeWidth={3} />
              <Line type="monotone" dataKey="confidence" stroke="#7C3AED" strokeWidth={3} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <GlassCard>
          <h3 className="mb-4 font-bold text-white">Cognitive Growth Tracking</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={growthData}>
              <defs>
                <linearGradient id="growthConfidence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="label" tick={chartText} axisLine={false} tickLine={false} />
              <YAxis tick={chartText} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
              <Area type="monotone" dataKey="confidence" stroke="#7C3AED" fill="url(#growthConfidence)" strokeWidth={3} />
              <Line type="monotone" dataKey="focus" stroke="#06B6D4" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="mastery" stroke="#10B981" strokeWidth={3} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 font-bold text-white">Topic Mastery Progression</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={subjectRows}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="subject" tick={chartText} axisLine={false} tickLine={false} />
              <YAxis tick={chartText} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
              <Bar dataKey="mastery" fill="#06B6D4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <GlassCard>
          <h3 className="mb-4 flex items-center gap-2 font-bold text-white"><TrendingUp className="h-5 w-5 text-neuro-success" /> Focus Timeline</h3>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={trendData}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="minute" tick={chartText} axisLine={false} tickLine={false} />
              <YAxis tick={chartText} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="focus" stroke="#10B981" strokeWidth={3} />
              <Line type="monotone" dataKey="load" stroke="#EF4444" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 font-bold text-white">Topic Heatmap</h3>
          <div className="grid gap-2">
            {heatmap.map(([topic, ...scores]) => (
              <div key={topic} className="grid grid-cols-[80px_repeat(4,1fr)] items-center gap-2">
                <span className="text-sm text-slate-400">{topic}</span>
                {scores.map((score, index) => (
                  <span
                    key={`${topic}-${index}`}
                    className="h-9 rounded-md border border-white/10"
                    style={{ background: `rgba(${score > 70 ? "16,185,129" : score > 50 ? "6,182,212" : "239,68,68"}, ${score / 120})` }}
                    title={`${score}%`}
                  />
                ))}
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="mt-6">
        <h3 className="mb-4 flex items-center gap-2 font-bold text-white"><Lightbulb className="h-5 w-5 text-neuro-warning" /> AI Insights Panel</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ...(profile?.coachInsights || [
              "You hesitate more during theoretical topics.",
              "Focus drops after 18 minutes.",
              "You are overconfident in DBMS."
            ]),
            report?.recommendation || "Review weak concepts with short recall checks."
          ].map((insight) => (
            <div key={insight} className="rounded-lg border border-white/10 bg-black/20 p-4 text-sm leading-6 text-slate-300">
              {insight}
            </div>
          ))}
        </div>
      </GlassCard>
    </section>
  );
};

export default Dashboard;
