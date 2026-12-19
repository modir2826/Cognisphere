export const topics = [
  { title: "Arrays", domain: "Data Structures", progress: 84, status: "Clear", tone: "success" },
  { title: "DBMS", domain: "Normalization", progress: 47, status: "Confused", tone: "warning" },
  { title: "Operating Systems", domain: "Memory + Scheduling", progress: 38, status: "Weak", tone: "danger" },
  { title: "Computer Networks", domain: "OSI + TCP/IP", progress: 63, status: "Reinforcing", tone: "cyan" },
  { title: "Machine Learning", domain: "Model Basics", progress: 72, status: "Growing", tone: "violet" },
  { title: "Algorithms", domain: "Complexity", progress: 55, status: "Unstable", tone: "warning" }
];

export const metricSeed = [
  { label: "Typing Speed", value: 78, color: "#06B6D4" },
  { label: "Focus Level", value: 86, color: "#10B981" },
  { label: "Hesitation", value: 34, color: "#F59E0B" },
  { label: "Confidence", value: 68, color: "#7C3AED" },
  { label: "Cognitive Load", value: 57, color: "#EF4444" }
];

export const feedbackStream = [
  "Good conceptual flow detected",
  "High hesitation detected around definitions",
  "Confidence dropping during edge cases",
  "Rewrite burst suggests active correction",
  "AI detected cognitive fatigue"
];

export const statePie = [
  { name: "Focused", value: 38, fill: "#10B981" },
  { name: "Confused", value: 24, fill: "#F59E0B" },
  { name: "Fatigued", value: 18, fill: "#EF4444" },
  { name: "Confident", value: 20, fill: "#7C3AED" }
];

export const trendData = [
  { minute: "0m", focus: 78, confidence: 62, load: 48 },
  { minute: "5m", focus: 84, confidence: 68, load: 44 },
  { minute: "10m", focus: 81, confidence: 73, load: 52 },
  { minute: "15m", focus: 69, confidence: 58, load: 63 },
  { minute: "20m", focus: 61, confidence: 51, load: 72 },
  { minute: "25m", focus: 74, confidence: 66, load: 56 }
];

export const timeline = [
  { time: "1:20", title: "Hesitation spike", detail: "Long pause before explaining indexing.", tone: "warning" },
  { time: "2:05", title: "Correction burst", detail: "Rapid rewrites improved conceptual precision.", tone: "cyan" },
  { time: "3:10", title: "Focus drop", detail: "Attention drift detected after dense theory.", tone: "danger" },
  { time: "4:45", title: "Rapid typing moment", detail: "Strong recall during practical example.", tone: "success" },
  { time: "6:30", title: "Confidence mismatch", detail: "High certainty with low quiz alignment.", tone: "violet" }
];

export const heatmap = [
  ["Arrays", 88, 73, 66, 91],
  ["DBMS", 46, 35, 52, 41],
  ["OS", 38, 44, 31, 49],
  ["CN", 69, 58, 72, 64],
  ["ML", 75, 62, 68, 79]
];
