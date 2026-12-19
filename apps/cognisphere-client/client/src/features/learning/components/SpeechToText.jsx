import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, RotateCcw, Copy, Check } from 'lucide-react';

const SpeechToText = ({ onTranscriptionComplete, initialText = '', language = 'en-US' }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState(initialText);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [editCount, setEditCount] = useState(0);
  const [browserSupported, setBrowserSupported] = useState(true);
  const [copied, setCopied] = useState(false);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const finalTranscriptRef = useRef('');

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setBrowserSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.language = language;

    recognition.onstart = () => {
      setIsListening(true);
      finalTranscriptRef.current = '';
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    };

    recognition.onresult = (event) => {
      let interim = '';
      let maxConfidence = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const conf = event.results[i][0].confidence;

        maxConfidence = Math.max(maxConfidence, conf);

        if (event.results[i].isFinal) {
          finalTranscriptRef.current += transcript + ' ';
        } else {
          interim += transcript;
        }
      }

      setInterimTranscript(interim);
      setConfidence(Math.round(maxConfidence * 100));
      setTranscript(finalTranscriptRef.current + interim);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
      clearInterval(timerRef.current);
      
      const finalText = finalTranscriptRef.current.trim();
      setTranscript(finalText);
      
      if (finalText && onTranscriptionComplete) {
        onTranscriptionComplete({
          transcribedText: finalText,
          confidence: confidence / 100,
          duration: recordingTime,
          attempts: attempts + 1,
          editCount
        });
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, [language, onTranscriptionComplete, attempts, confidence, editCount, recordingTime]);

  const startListening = () => {
    setAttempts(prev => prev + 1);
    setEditCount(0);
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const resetTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
    setRecordingTime(0);
    setEditCount(0);
    finalTranscriptRef.current = '';
  };

  const handleTranscriptChange = (e) => {
    const oldLength = transcript.length;
    const newLength = e.target.value.length;
    
    if (oldLength !== newLength) {
      setEditCount(prev => prev + 1);
    }
    
    setTranscript(e.target.value);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!browserSupported) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">
          Speech-to-Text is not supported in your browser. Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              onClick={startListening}
              disabled={isListening}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                isListening
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-cyan-600 text-white hover:bg-cyan-700 active:scale-95'
              }`}
            >
              <Mic size={18} />
              {isListening ? 'Recording...' : 'Start Recording'}
            </button>

            <button
              onClick={stopListening}
              disabled={!isListening}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                !isListening
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
              }`}
            >
              <MicOff size={18} />
              Stop
            </button>

            <button
              onClick={resetTranscript}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition bg-gray-200 text-gray-700 hover:bg-gray-300 active:scale-95"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-600">Time: {formatTime(recordingTime)}</p>
            <p className="text-sm text-gray-600">Attempts: {attempts}</p>
          </div>
        </div>

        {/* Confidence Indicator */}
        {(isListening || confidence > 0) && (
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Speech Confidence</span>
              <span className="text-sm font-medium text-cyan-600">{confidence}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-cyan-600 h-full transition-all duration-300"
                style={{ width: `${confidence}%` }}
              />
            </div>
          </div>
        )}

        {/* Transcript Display Area */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Your Answer
            {editCount > 0 && <span className="text-gray-500 text-xs ml-2">({editCount} edits)</span>}
          </label>
          <textarea
            value={transcript}
            onChange={handleTranscriptChange}
            placeholder="Your transcribed text will appear here. You can also edit it manually."
            className="w-full h-32 p-3 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          />
        </div>

        {/* Interim Results */}
        {interimTranscript && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs font-medium text-blue-700 mb-1">Listening...</p>
            <p className="text-sm text-blue-900 italic">{interimTranscript}</p>
          </div>
        )}

        {/* Copy Button */}
        <button
          onClick={copyToClipboard}
          disabled={!transcript}
          className={`flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg font-medium transition ${
            transcript
              ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {copied ? (
            <>
              <Check size={18} />
              Copied!
            </>
          ) : (
            <>
              <Copy size={18} />
              Copy to Clipboard
            </>
          )}
        </button>

        {/* Info */}
        <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
          <p>💡 Tip: Start recording, speak clearly, and click Stop when done. You can edit the transcribed text manually.</p>
        </div>
      </div>
    </div>
  );
};

export default SpeechToText;
