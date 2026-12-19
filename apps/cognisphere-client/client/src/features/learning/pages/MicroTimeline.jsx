import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Edit3, Gauge, Keyboard, Pause, Play, Zap } from "lucide-react";
import { timeline } from "../data/neuroData";
import { GlassCard } from "../components/ui/GlassCard";

const icons = {
  warning: Zap,
  cyan: Edit3,
  danger: Gauge,
  success: Keyboard,
  violet: Activity
};

const tones = {
  warning: "text-neuro-warning border-neuro-warning/30 bg-neuro-warning/10",
  cyan: "text-neuro-cyan border-neuro-cyan/30 bg-neuro-cyan/10",
  danger: "text-neuro-danger border-neuro-danger/30 bg-neuro-danger/10",
  success: "text-neuro-success border-neuro-success/30 bg-neuro-success/10",
  violet: "text-neuro-violet border-neuro-violet/30 bg-neuro-violet/10"
};

const MicroTimeline = () => {
  const [activeTone, setActiveTone] = useState("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const tonesList = useMemo(() => ["all", ...new Set(timeline.map((event) => event.tone))], []);
  const filtered = useMemo(
    () => timeline.filter((event) => activeTone === "all" || event.tone === activeTone),
    [activeTone]
  );

  useEffect(() => {
    if (!playing || !filtered.length) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((value) => (value + 1) % filtered.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [playing, filtered.length]);

  useEffect(() => {
    setActiveIndex(0);
  }, [activeTone]);

  const activeEvent = filtered[activeIndex] || filtered[0] || timeline[0];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <GlassCard className="overflow-hidden">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm text-neuro-cyan">Interactive cognitive timeline</p>
            <h1 className="mt-1 text-3xl font-bold text-white">Behavior events during study</h1>
            <p className="mt-2 text-sm text-slate-400">Scrub through focus changes, hesitation spikes, confusion moments, and fatigue growth.</p>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm text-slate-200 transition hover:border-neuro-cyan/40"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? "Pause playback" : "Resume playback"}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {tonesList.map((tone) => (
            <button
              key={tone}
              type="button"
              onClick={() => setActiveTone(tone)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${activeTone === tone ? "border-neuro-cyan bg-neuro-cyan/15 text-white" : "border-white/10 bg-white/[0.05] text-slate-400 hover:border-white/25"}`}
            >
              {tone === "all" ? "All events" : tone}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="absolute left-8 right-8 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {filtered.map((event, index) => {
                const Icon = icons[event.tone];
                const isActive = filtered[activeIndex]?.time === event.time;
                return (
                  <motion.button
                    key={event.time}
                    type="button"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setActiveIndex(index);
                      setPlaying(false);
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${isActive ? `${tones[event.tone]} shadow-cyan` : "border-white/10 bg-[#0b1120] text-slate-300 hover:border-white/25"}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-white">{event.time}</span>
                      <span className={`grid h-9 w-9 place-items-center rounded-lg border ${tones[event.tone]}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-white">{event.title}</h3>
                    <p className="mt-2 text-xs leading-6 text-slate-400">{event.detail}</p>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <GlassCard className="border-neuro-cyan/20">
            <p className="text-sm text-neuro-cyan">Current event</p>
            <AnimatePresence mode="wait">
              {activeEvent && (
                <motion.div
                  key={activeEvent.time}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="mt-4"
                >
                  <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${tones[activeEvent.tone]}`}>
                    {activeEvent.tone}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-white">{activeEvent.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{activeEvent.detail}</p>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Interpretation</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      This event becomes part of the learner's cognitive fingerprint and can trigger adaptive hints, revision scheduling, or fatigue-aware pacing.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                    <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1">Event {filtered.findIndex((item) => item.time === activeEvent.time) + 1} of {filtered.length}</span>
                    <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1">{playing ? "Auto-playing" : "Manual mode"}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        </div>
      </GlassCard>
    </section>
  );
};

export default MicroTimeline;
