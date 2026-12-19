import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import SpeechToText from './SpeechToText';

const InterviewQuestion = ({ 
  question, 
  onAnswerSubmit, 
  isLoading = false,
  showSpeechOnly = false 
}) => {
  const [typedAnswer, setTypedAnswer] = useState('');
  const [speechData, setSpeechData] = useState(null);
  const [mergedAnswer, setMergedAnswer] = useState('');
  const [showCodeTemplate, setShowCodeTemplate] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Update merged answer when either speech or typed input changes
  useEffect(() => {
    const combined = [speechData?.transcribedText, typedAnswer]
      .filter(Boolean)
      .join('\n\n');
    setMergedAnswer(combined);
  }, [speechData, typedAnswer]);

  const handleTranscriptionComplete = (data) => {
    setSpeechData({
      transcribedText: data.transcribedText,
      confidence: data.confidence,
      duration: data.duration,
      attempts: data.attempts,
      editCount: data.editCount
    });
    setError('');
  };

  const handleSubmit = () => {
    if (!mergedAnswer.trim()) {
      setError('Please provide an answer (either via speech or text)');
      return;
    }

    setSubmitted(true);
    
    const answerPayload = {
      questionId: question.id,
      transcribedText: speechData?.transcribedText || '',
      typedText: typedAnswer,
      mergedAnswer,
      recordingDuration: speechData?.duration || 0,
      recordingAttempts: speechData?.attempts || 0,
      speechToTextConfidence: speechData?.confidence || 0,
      editCount: speechData?.editCount || 0,
      difficulty: question.difficulty,
      subtopic: question.subtopic
    };

    onAnswerSubmit(answerPayload);
  };

  const handleClearAnswer = () => {
    setTypedAnswer('');
    setSpeechData(null);
    setMergedAnswer('');
    setSubmitted(false);
    setError('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Difficulty Badge */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-800">{question.question}</h2>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          question.difficulty === 'basic' ? 'bg-green-100 text-green-800' :
          question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
        </span>
      </div>

      {/* Subtopic */}
      <p className="text-sm text-gray-600 mb-6 border-l-4 border-cyan-500 pl-3">
        Topic: <span className="font-medium">{question.subtopic}</span>
      </p>

      {/* Code Template (if provided) */}
      {question.codeTemplate && (
        <div className="mb-6 border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => setShowCodeTemplate(!showCodeTemplate)}
            className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between font-medium text-gray-700 transition"
          >
            <span className="flex items-center gap-2">
              📝 Code Template / Starting Point
            </span>
            {showCodeTemplate ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          
          {showCodeTemplate && (
            <div className="p-4 bg-gray-900 text-gray-100 font-mono text-sm overflow-x-auto">
              <pre className="whitespace-pre-wrap break-words">{question.codeTemplate}</pre>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
          <span className="text-red-700 text-sm">{error}</span>
        </div>
      )}

      {/* Dual Input Area */}
      <div className="space-y-6">
        {/* Speech-to-Text Component */}
        <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            🎤 Speech Input
            <span className="text-xs font-normal text-gray-600 bg-blue-100 px-2 py-1 rounded">Optional</span>
          </h3>
          <SpeechToText 
            onTranscriptionComplete={handleTranscriptionComplete}
            initialText={speechData?.transcribedText || ''}
            language="en-US"
          />
        </div>

        {/* Manual Text Input */}
        {!showSpeechOnly && (
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              ⌨️ Manual Input
              <span className="text-xs font-normal text-gray-600 bg-gray-100 px-2 py-1 rounded">Optional</span>
            </h3>
            <textarea
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              placeholder="Type your answer here or use speech input above..."
              className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-gray-700"
            />
          </div>
        )}

        {/* Merged Answer Preview */}
        {mergedAnswer && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">✓ Combined Answer Preview</h3>
            <div className="bg-white p-3 rounded border border-green-100 text-gray-700 text-sm whitespace-pre-wrap">
              {mergedAnswer}
            </div>
          </div>
        )}

        {/* Metadata Display */}
        {speechData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="text-center">
              <p className="text-xs text-gray-600">Speech Confidence</p>
              <p className="text-lg font-bold text-cyan-600">{Math.round(speechData.confidence * 100)}%</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-600">Recording Duration</p>
              <p className="text-lg font-bold text-cyan-600">{speechData.duration}s</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-600">Recording Attempts</p>
              <p className="text-lg font-bold text-cyan-600">{speechData.attempts}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-600">Manual Edits</p>
              <p className="text-lg font-bold text-cyan-600">{speechData.editCount}</p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex gap-3">
        <button
          onClick={handleSubmit}
          disabled={!mergedAnswer.trim() || isLoading}
          className={`flex-1 px-4 py-3 rounded-lg font-medium transition ${
            !mergedAnswer.trim() || isLoading
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-cyan-600 text-white hover:bg-cyan-700 active:scale-95'
          }`}
        >
          {isLoading ? 'Evaluating...' : 'Submit Answer'}
        </button>

        <button
          onClick={handleClearAnswer}
          disabled={isLoading}
          className={`px-4 py-3 rounded-lg font-medium transition ${
            isLoading
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 active:scale-95'
          }`}
        >
          Clear
        </button>
      </div>

      {/* Submitted Indicator */}
      {submitted && !isLoading && (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          ✓ Answer submitted successfully! Waiting for evaluation...
        </div>
      )}
    </div>
  );
};

export default InterviewQuestion;
