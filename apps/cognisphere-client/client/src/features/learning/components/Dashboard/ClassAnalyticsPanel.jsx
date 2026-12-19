import React from "react";
import { BarChart3, Users } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";

const ClassAnalyticsPanel = ({ classAnalytics }) => {
  const analytics = classAnalytics || {
    classReadyPercent: 74,
    engagementSummary: { highFocus: 18, overload: 6, confusion: 9 },
    confusionTrends: [
      { state: "Clear", count: 18 },
      { state: "Confused", count: 9 },
      { state: "Fatigued", count: 6 }
    ],
    topicDifficultyHeatmap: [
      { topic: "DBMS", difficulty: 82 },
      { topic: "OS", difficulty: 68 },
      { topic: "CN", difficulty: 49 }
    ],
    performanceClusters: [
      { name: "Clear", value: 18 },
      { name: "Confused", value: 9 },
      { name: "Fatigued", value: 6 }
    ]
  };

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-neuro-cyan">Multi-student analytics</p>
          <h3 className="mt-1 text-xl font-bold text-white">Class-wide cognitive intelligence</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-slate-300">
          <Users className="mr-2 inline h-3.5 w-3.5" /> Cohort view
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Prepared</p>
          <p className="mt-2 text-3xl font-black text-white">{analytics.classReadyPercent}%</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Confusion trend</p>
          <p className="mt-2 text-3xl font-black text-white">{analytics.engagementSummary?.confusion || 0}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Overload</p>
          <p className="mt-2 text-3xl font-black text-white">{analytics.engagementSummary?.overload || 0}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white"><BarChart3 className="h-4 w-4 text-neuro-cyan" /> Topic difficulty heatmap</p>
          <div className="space-y-2">
            {analytics.topicDifficultyHeatmap?.map((item) => (
              <div key={item.topic} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-300">{item.topic}</span>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-white">{item.difficulty}% difficulty</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="mb-3 text-sm font-semibold text-white">Performance clusters</p>
          <div className="space-y-3">
            {analytics.performanceClusters?.map((cluster) => (
              <div key={cluster.name}>
                <div className="mb-1 flex justify-between text-xs text-slate-400">
                  <span>{cluster.name}</span>
                  <span>{cluster.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-neuro-cyan to-neuro-violet" style={{ width: `${Math.min(100, cluster.value * 4)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
};

export default ClassAnalyticsPanel;