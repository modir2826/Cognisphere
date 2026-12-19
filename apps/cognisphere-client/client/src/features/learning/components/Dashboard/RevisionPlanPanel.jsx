import React from "react";
import { CalendarClock, RotateCcw } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";

const RevisionPlanPanel = ({ revisionPlan }) => {
  const plan = revisionPlan || {
    revisionQueue: ["DBMS", "SQL", "Normalization"],
    forgottenTopics: ["SQL"],
    nextRevisionAt: new Date(Date.now() + 45 * 60000).toISOString(),
    forgettingRisk: 0.62
  };

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-neuro-cyan">Smart revision plan</p>
          <h3 className="mt-1 text-xl font-bold text-white">Retention-aware recall scheduling</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-slate-300">
          <CalendarClock className="mr-2 inline h-3.5 w-3.5" /> Forgetting curve
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Revision queue</p>
          <div className="mt-3 space-y-2">
            {plan.revisionQueue?.map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                <RotateCcw className="h-4 w-4 text-neuro-cyan" /> {item}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Next revision</p>
          <p className="mt-2 text-lg font-bold text-white">
            {plan.nextRevisionAt ? new Date(plan.nextRevisionAt).toLocaleString() : "Soon"}
          </p>
          <p className="mt-3 text-sm text-slate-400">Forgetting risk: <strong className="text-white">{Math.round((plan.forgettingRisk || 0) * 100)}%</strong></p>
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-white/10 bg-gradient-to-r from-neuro-warning/10 to-neuro-violet/10 p-4 text-sm text-slate-300">
        Forgotten concepts: {plan.forgottenTopics?.length ? plan.forgottenTopics.join(", ") : "none detected yet"}
      </div>
    </GlassCard>
  );
};

export default RevisionPlanPanel;