import React from "react";
import { Activity, BarChart3, BrainCircuit, Home, Layers3, LineChart, PenLine } from "lucide-react";
import { Button } from "./ui/Button";
import { cn } from "../lib/utils";

const nav = [
  { id: "landing", label: "Home", icon: Home },
  { id: "topics", label: "Topics", icon: Layers3 },
  { id: "study", label: "Study", icon: PenLine },
  { id: "quiz", label: "Quiz", icon: Activity },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "timeline", label: "Timeline", icon: LineChart }
];

export const AppNav = ({ view, setView }) => (
  <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1020]/75 backdrop-blur-xl">
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
      <button className="flex items-center gap-3" onClick={() => setView("landing")}>
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-neuro-violet to-neuro-cyan shadow-glow">
          <BrainCircuit className="h-5 w-5" />
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-bold text-white">CogniSphere</span>
          <span className="block text-xs text-slate-400">Cognitive OS</span>
        </span>
      </button>
      <div className="hidden items-center rounded-lg border border-white/10 bg-white/[0.06] p-1 lg:flex">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-slate-400 transition",
                view === item.id && "bg-white/10 text-white shadow-cyan"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>
      <Button className="hidden sm:inline-flex" onClick={() => setView("study")}>Launch Session</Button>
    </div>
    <div className="flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
      {nav.map((item) => (
        <button
          key={item.id}
          onClick={() => setView(item.id)}
          className={cn(
            "shrink-0 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-slate-300",
            view === item.id && "border-neuro-cyan/60 text-white"
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  </nav>
);
