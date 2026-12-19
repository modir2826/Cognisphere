const makeSnapshot = ({
  elapsedMs,
  pauseMs,
  charsAdded,
  backspaces,
  rewriteEvents,
  focusLossEvents
}) => ({
  elapsedMs,
  pauseMs,
  charsAdded,
  backspaces,
  rewriteEvents,
  focusLossEvents,
  timestamp: new Date().toISOString()
});

const makeSpeechSnapshot = ({
  type,
  duration,
  confidence,
  editCount,
  attempts,
  questionId,
  subtopic
}) => ({
  type,
  duration,
  confidence,
  editCount,
  attempts,
  questionId,
  subtopic,
  timestamp: new Date().toISOString()
});

export const createTrackerSession = () => {
  const startedAt = Date.now();
  let lastKeyAt = startedAt;
  let buffer = "";
  let focusLossEvents = 0;
  let history = [];
  let speechHistory = [];

  const registerFocusLoss = () => {
    focusLossEvents += 1;
  };

  const registerInput = (nextText, keyEventMeta) => {
    const now = Date.now();
    const pauseMs = now - lastKeyAt;
    lastKeyAt = now;

    const charsAdded = Math.max(nextText.length - buffer.length, 0);
    const backspaces = keyEventMeta?.key === "Backspace" ? 1 : 0;
    const rewriteEvents = nextText.length < buffer.length ? 1 : 0;

    buffer = nextText;

    const snapshot = makeSnapshot({
      elapsedMs: now - startedAt,
      pauseMs,
      charsAdded,
      backspaces,
      rewriteEvents,
      focusLossEvents
    });

    history = [...history, snapshot];
    return snapshot;
  };

  // Speech tracking functions
  const registerSpeechStart = (questionId, subtopic) => {
    const speechStart = makeSpeechSnapshot({
      type: "speech_start",
      duration: 0,
      confidence: 0,
      editCount: 0,
      attempts: 0,
      questionId,
      subtopic
    });
    speechHistory = [...speechHistory, speechStart];
    return speechStart;
  };

  const registerSpeechEnd = ({ duration, confidence, editCount, attempts, questionId, subtopic }) => {
    const speechEnd = makeSpeechSnapshot({
      type: "speech_end",
      duration,
      confidence,
      editCount,
      attempts,
      questionId,
      subtopic
    });
    speechHistory = [...speechHistory, speechEnd];
    return speechEnd;
  };

  const registerSpeechCorrection = (correctionText, questionId, subtopic) => {
    const correction = makeSpeechSnapshot({
      type: "speech_correction",
      duration: 0,
      confidence: 0,
      editCount: 1,
      attempts: 0,
      questionId,
      subtopic
    });
    speechHistory = [...speechHistory, correction];
    return correction;
  };

  const registerSpeechRetry = (questionId, subtopic) => {
    const retry = makeSpeechSnapshot({
      type: "speech_retry",
      duration: 0,
      confidence: 0,
      editCount: 0,
      attempts: 1,
      questionId,
      subtopic
    });
    speechHistory = [...speechHistory, retry];
    return retry;
  };

  const getHistory = () => history;

  const getSpeechHistory = () => speechHistory;

  return {
    registerInput,
    registerFocusLoss,
    registerSpeechStart,
    registerSpeechEnd,
    registerSpeechCorrection,
    registerSpeechRetry,
    getHistory,
    getSpeechHistory
  };
};
