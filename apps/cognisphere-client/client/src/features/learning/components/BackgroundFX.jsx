import React from "react";
import { motion } from "framer-motion";

const dots = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  left: `${(index * 29) % 100}%`,
  top: `${(index * 47) % 100}%`,
  delay: (index % 7) * 0.35
}));

export const BackgroundFX = () => (
  <>
    <div className="noise" />
    <div className="pointer-events-none fixed inset-0 z-0 bg-neuro-grid bg-[length:56px_56px] opacity-30" />
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 9, repeat: Infinity }}
        className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-neuro-violet/25 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute right-0 top-10 h-96 w-96 rounded-full bg-neuro-cyan/20 blur-3xl"
      />
      {dots.map((dot) => (
        <motion.span
          key={dot.id}
          className="absolute h-1 w-1 rounded-full bg-white/70 shadow-cyan"
          style={{ left: dot.left, top: dot.top }}
          animate={{ y: [-8, 12, -8], opacity: [0.15, 0.85, 0.15] }}
          transition={{ duration: 5 + (dot.id % 5), delay: dot.delay, repeat: Infinity }}
        />
      ))}
    </div>
  </>
);
