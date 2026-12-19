import mongoose from "mongoose";

const behavioralLogSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    topic: { type: String, index: true },
    eventType: {
      type: String,
      enum: ["typing_pause", "backspace", "rewrite", "tab_switch", "typing_speed_change", "snapshot"],
      default: "snapshot"
    },
    timestamp: { type: Date, default: Date.now, index: true },
    pauseMs: Number,
    backspaces: Number,
    rewriteEvents: Number,
    focusLossEvents: Number,
    typingSpeedWpm: Number,
    charsAdded: Number,
    elapsedMs: Number,
    raw: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

behavioralLogSchema.index({ userId: 1, sessionId: 1, timestamp: 1 });

export const BehavioralLog = mongoose.model("BehavioralLog", behavioralLogSchema);
