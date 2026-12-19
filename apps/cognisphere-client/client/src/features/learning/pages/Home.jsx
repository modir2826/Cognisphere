import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Gauge, GraduationCap, Sparkles, Zap } from "lucide-react";
import { NeuralNetwork } from "../components/NeuralNetwork";
import { Button } from "../components/ui/Button";
import { GlassCard } from "../components/ui/GlassCard";

const features = [
  { icon: Brain, title: "Behavior Intelligence", text: "Transforms pauses, rewrites, and focus changes into friendly learning signals." },
  { icon: Gauge, title: "Adaptive Metrics", text: "Shows confusion, fatigue, confidence, and load as live cognitive states." },
  { icon: Zap, title: "Instant Intervention", text: "Guides learners before fake understanding turns into weak recall." }
];

const steps = ["Observe micro-behaviors", "Infer cognitive state", "Adapt topic path"];

const Home = ({ onExplore, onStart }) => (
  <section className="relative min-h-[calc(100vh-88px)] overflow-hidden px-4 py-16 lg:px-8">
    <NeuralNetwork />
    <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2 text-sm text-slate-300 backdrop-blur-xl">
          <Sparkles className="h-4 w-4 text-neuro-cyan" />
          AI-powered cognitive behavior analysis
        </div>
        <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-normal text-white md:text-7xl">
          Understand <span className="bg-gradient-to-r from-neuro-cyan via-white to-neuro-violet bg-clip-text text-transparent">HOW</span> students learn.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
          AI-powered cognitive behavior analysis for adaptive learning.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button onClick={onStart}>
            Start cognitive session <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="secondary" onClick={onExplore}>Explore dashboard</Button>
        </div>
      </motion.div>

      <GlassCard className="scanline relative overflow-hidden p-6">
        <div className="absolute right-4 top-4 rounded-full border border-neuro-success/30 bg-neuro-success/10 px-3 py-1 text-xs text-neuro-success">
          Live inference
        </div>
        <div className="mt-10 grid gap-4">
          {["Confusion", "Fatigue", "Confidence", "Fake Understanding"].map((state, index) => (
            <motion.div
              key={state}
              className="rounded-lg border border-white/10 bg-black/20 p-4"
              animate={{ x: [0, index % 2 ? 8 : -8, 0] }}
              transition={{ duration: 4 + index, repeat: Infinity }}
            >
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{state}</span>
                <span className="text-white">{[28, 41, 76, 18][index]}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-neuro-violet to-neuro-cyan"
                  style={{ width: `${[28, 41, 76, 18][index]}%` }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>

    <div className="relative z-10 mx-auto mt-16 grid max-w-7xl gap-4 md:grid-cols-3">
      {features.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <GlassCard key={feature.title} delay={index * 0.08}>
            <Icon className="mb-5 h-7 w-7 text-neuro-cyan" />
            <h3 className="text-lg font-bold text-white">{feature.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{feature.text}</p>
          </GlassCard>
        );
      })}
    </div>

    <div className="relative z-10 mx-auto mt-16 max-w-7xl">
      <GlassCard>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-neuro-cyan">
              <GraduationCap className="h-4 w-4" /> How it works
            </div>
            <h2 className="mt-3 text-3xl font-bold text-white">From unconscious behavior to adaptive learning path.</h2>
          </div>
          <div className="grid flex-1 gap-3 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step} className="rounded-lg border border-white/10 bg-white/[0.06] p-4">
                <span className="text-xs text-slate-500">0{index + 1}</span>
                <p className="mt-2 font-semibold text-white">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  </section>
);

export default Home;
