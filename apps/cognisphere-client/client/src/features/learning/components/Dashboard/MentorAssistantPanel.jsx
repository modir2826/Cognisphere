import React from "react";
import { Bot, MessageCircleQuestion, Sparkles } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";

const MentorAssistantPanel = ({ mentor, predictedState }) => {
  const current = mentor || {
    hint: "Try explaining the concept in your own words.",
    simplerExplanation: "Break the topic into one definition and one example.",
    motivation: "Small recall wins strengthen long-term learning.",
    confidencePrompt: "How confident are you in this answer?",
    stressInsight: "Your study rhythm is stable.",
    explanation: predictedState || "Guessing"
  };

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-neuro-cyan">AI mentor assistant</p>
          <h3 className="mt-1 text-xl font-bold text-white">Adaptive guidance for the current cognitive state</h3>
        </div>
        <span className="rounded-full border border-neuro-cyan/30 bg-neuro-cyan/10 px-3 py-1 text-xs text-neuro-cyan">
          <Bot className="mr-2 inline h-3.5 w-3.5" /> Mentor online
        </span>
      </div>
      <div className="space-y-3">
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Hint</p>
          <p className="mt-2 text-sm leading-6 text-white">{current.hint}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Simpler explanation</p>
          <p className="mt-2 text-sm leading-6 text-slate-300">{current.simplerExplanation}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Confidence prompt</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">{current.confidencePrompt}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Stress insight</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">{current.stressInsight}</p>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] p-4 text-sm text-slate-300">
        <MessageCircleQuestion className="h-4 w-4 text-neuro-violet" />
        {current.motivation || "The mentor layer keeps intervention short, specific, and confidence-aware."}
      </div>
      <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-neuro-success/30 bg-neuro-success/10 px-3 py-1 text-xs text-neuro-success">
        <Sparkles className="h-3.5 w-3.5" /> {current.explanation}
      </div>
    </GlassCard>
  );
};

export default MentorAssistantPanel;