/**
 * NEUROLEARN INTERVIEW QUESTIONS + SPEECH-TO-TEXT IMPLEMENTATION GUIDE
 * ======================================================================
 * 
 * This document provides a comprehensive guide to the newly implemented
 * interview question feature with speech-to-text capabilities.
 * 
 * FEATURES IMPLEMENTED:
 * =====================
 * 
 * 1. INTERVIEW QUESTION TYPE
 *    - New question type: "Interview" (in addition to MCQ, True/False, Scenario, Conceptual)
 *    - Includes code templates for technical problems
 *    - Reference answers for semantic evaluation
 *    - Expected keywords for keyword matching
 * 
 * 2. SPEECH-TO-TEXT INPUT
 *    - Web Speech API integration (works in Chrome, Edge, Safari)
 *    - Real-time transcription with confidence scoring
 *    - Supports manual editing of transcribed text
 *    - Tracks number of recording attempts
 *    - Fallback text-only input for unsupported browsers
 * 
 * 3. DUAL-MODAL INPUT
 *    - Users can speak their answer (speech-to-text)
 *    - Users can type their answer manually
 *    - Both are captured separately and merged for evaluation
 *    - Speech confidence, duration, attempts, and edits tracked
 * 
 * 4. ANSWER EVALUATION
 *    - Hybrid scoring: 70% semantic similarity + 30% keyword matching
 *    - Semantic similarity calculated via text similarity heuristics
 *    - Keyword matching against expected concepts
 *    - Feedback generated based on score
 * 
 * 5. BEHAVIORAL TRACKING
 *    - Speech events tracked: start, stop, corrections, retries
 *    - Recording metadata: duration, attempts, edits, confidence
 *    - Stored with quiz results for cognitive profile analysis
 * 
 * FILES MODIFIED/CREATED:
 * =======================
 * 
 * FRONTEND:
 * ---------
 * 1. src/data/questionBank.js
 *    - Added ~6 interview questions across all topics
 *    - Each includes: codeTemplate, referenceAnswer, expectedKeywords
 *    - Topics: DBMS, OS, Data Structures, Networks, AI/ML
 * 
 * 2. src/components/SpeechToText.jsx (NEW)
 *    - Standalone speech-to-text component
 *    - Web Speech API integration with browser fallback detection
 *    - Real-time transcription display
 *    - Confidence indicator
 *    - Copy-to-clipboard functionality
 *    - Supports manual editing with edit count tracking
 * 
 * 3. src/components/InterviewQuestion.jsx (NEW)
 *    - Interview question display component
 *    - Integrates SpeechToText component
 *    - Shows code template (collapsible)
 *    - Dual input area (speech + keyboard)
 *    - Answer preview
 *    - Metadata display (confidence, duration, attempts, edits)
 *    - Submit button with validation
 * 
 * 4. src/pages/Quiz.jsx
 *    - Updated to support interview question type rendering
 *    - Conditional rendering for interview vs regular questions
 *    - Separate interview answer handling
 *    - Collects interviewAnswers alongside regular answers
 *    - Passes full metadata to backend
 * 
 * 5. src/utils/quizEngine.js
 *    - Updated generateAdaptiveQuiz() to include interview questions
 *    - Separates regular and interview questions
 *    - Includes 1-2 interview questions per quiz
 *    - Prioritizes advanced difficulty for interviews
 *    - Reduces interview count for fatigued/confused learners
 * 
 * 6. src/services/trackingService.js
 *    - Added speech tracking functions:
 *      * registerSpeechStart(questionId, subtopic)
 *      * registerSpeechEnd(metadata)
 *      * registerSpeechCorrection(text, questionId, subtopic)
 *      * registerSpeechRetry(questionId, subtopic)
 *    - Speech events stored separately from typing events
 *    - getSpeechHistory() returns all speech events
 * 
 * 7. src/services/api.js
 *    - Added submitInterviewAnswer(payload) endpoint
 *    - POST /quiz/evaluate-interview
 * 
 * BACKEND:
 * --------
 * 1. src/models/QuizResult.js
 *    - Added interviewAnswerSchema with fields:
 *      * questionId, subtopic, difficulty
 *      * transcribedText, typedText, mergedAnswer
 *      * recordingDuration, recordingAttempts, speechToTextConfidence
 *      * editCount, mlScore, keywordMatches, semanticSimilarity
 *    - Added interviewPerformanceSchema:
 *      * averageScore, totalAttempts, strongTopics, weakTopics
 *      * improvementTrend
 *    - Indexes on interviewAnswers.questionId for querying
 * 
 * 2. src/services/interviewService.js (NEW)
 *    - evaluateInterviewAnswer(answerData, questionData)
 *      * Calculates keyword matches
 *      * Calculates semantic similarity
 *      * Combines scores: hybrid (70% semantic + 30% keywords)
 *      * Returns: score, feedback, matched keywords, similarity
 *    - storeInterviewAnswer(userId, sessionId, quizId, questionId, answerData, result)
 *      * Stores answer in QuizResult.interviewAnswers array
 *      * Updates interviewPerformance metrics
 *      * Calculates improvement trend
 *    - generateFeedback(score) provides personalized feedback
 * 
 * 3. src/routes/learning.js
 *    - Added POST /quiz/evaluate-interview route
 *    - Request: { sessionId, questionId, transcribedText, typedText, mergedAnswer, recordingDuration, recordingAttempts, speechToTextConfidence, editCount, difficulty, subtopic, responseTime }
 *    - Response: { message, score, semanticSimilarity, keywordCoverage, keywordMatches, feedback, metadata }
 *    - Calls evaluateInterviewAnswer() from interviewService
 *    - Stores result in QuizResult
 * 
 * ML SERVICE:
 * -----------
 * - Interview evaluation uses local heuristics (no ML service calls yet)
 * - Future enhancement: Call BERT embeddings for semantic similarity
 * - Could extend /inference/predict.py with new endpoint for interview evaluation
 * 
 * 
 * TESTING CHECKLIST:
 * ===================
 * 
 * FRONTEND TESTS:
 * ---------------
 * [ ] SpeechToText Component
 *     - [ ] Web Speech API available in Chrome/Edge/Safari
 *     - [ ] "Start Recording" button enables microphone
 *     - [ ] Speech transcribed in real-time to textarea
 *     - [ ] Confidence score displayed (0-100%)
 *     - [ ] Stop button stops recording
 *     - [ ] Final transcription is displayed
 *     - [ ] "Reset" clears transcribed text
 *     - [ ] Manual editing increases edit count
 *     - [ ] Copy button copies transcript to clipboard
 *     - [ ] Browser fallback message shown in unsupported browsers
 * 
 * [ ] InterviewQuestion Component
 *     - [ ] Interview question displays correctly
 *     - [ ] Code template shown and collapsible
 *     - [ ] SpeechToText component renders
 *     - [ ] Manual text input area works
 *     - [ ] Combined answer preview shows merged text
 *     - [ ] Metadata display shows duration, attempts, edits
 *     - [ ] Submit button sends answer data
 *     - [ ] Clear button resets all inputs
 * 
 * [ ] Quiz Page
 *     - [ ] Quiz with mixed question types loads
 *     - [ ] Regular MCQ questions render normally
 *     - [ ] Interview questions render with SpeechToText
 *     - [ ] Progress bar updates correctly
 *     - [ ] Navigation between questions works
 *     - [ ] "Analyze Results" button works at end
 * 
 * [ ] Question Bank
 *     - [ ] Interview questions present in all topics
 *     - [ ] Each has codeTemplate, referenceAnswer, expectedKeywords
 *     - [ ] Quiz generation includes 1-2 interview questions
 * 
 * BACKEND TESTS:
 * ---------------
 * [ ] Interview Answer Submission
 *     - [ ] POST /quiz/evaluate-interview accepts payload
 *     - [ ] Validates required fields (sessionId, questionId, mergedAnswer)
 *     - [ ] Evaluates answer and returns score (0-100)
 *     - [ ] Returns semantic similarity score
 *     - [ ] Returns keyword matches with confidence
 *     - [ ] Generates personalized feedback
 *     - [ ] Stores answer in database
 * 
 * [ ] Answer Storage
 *     - [ ] QuizResult has interviewAnswers array
 *     - [ ] Interview answer data stored correctly:
 *       * transcribedText, typedText, mergedAnswer
 *       * recording metadata
 *       * evaluation scores
 *     - [ ] interviewPerformance metrics updated
 *     - [ ] Improvement trend calculated correctly
 * 
 * [ ] Interview Service
 *     - [ ] Keyword matching works
 *     - [ ] Semantic similarity calculated
 *     - [ ] Hybrid score combines both correctly
 *     - [ ] Feedback generated based on score tiers
 * 
 * END-TO-END TESTS:
 * -----------------
 * [ ] Full Quiz Flow
 *     1. Start quiz
 *     2. Answer 2-3 regular questions
 *     3. Answer 1-2 interview questions:
 *        - Speak answer
 *        - Optionally edit transcribed text
 *        - Submit answer
 *     4. View results
 *     5. Verify results page shows both regular and interview scores
 * 
 * [ ] Data Persistence
 *     - [ ] Interview answers saved to database
 *     - [ ] Can query user's interview answers
 *     - [ ] Can track interview performance over time
 *     - [ ] Can see improvement trend in user profile
 * 
 * 
 * EXAMPLE API CALLS:
 * ===================
 * 
 * CREATE INTERVIEW QUIZ:
 * 
 * Quiz generation (no API call, happens client-side):
 * - generateAdaptiveQuiz() returns quiz with 3-5 questions
 * - 1-2 will be interview type, rest will be regular
 * 
 * EVALUATE INTERVIEW ANSWER:
 * 
 * POST /api/quiz/evaluate-interview
 * {
 *   "sessionId": "session-123",
 *   "questionId": "dbms-design-interview-1",
 *   "transcribedText": "I would create separate tables for users and products...",
 *   "typedText": "I would create normalized schema with foreign keys...",
 *   "mergedAnswer": "I would create separate tables for users and products... I would create normalized schema with foreign keys...",
 *   "recordingDuration": 45,
 *   "recordingAttempts": 2,
 *   "speechToTextConfidence": 0.92,
 *   "editCount": 3,
 *   "difficulty": "advanced",
 *   "subtopic": "Database Design",
 *   "responseTime": 67000
 * }
 * 
 * RESPONSE:
 * {
 *   "message": "interview answer evaluated",
 *   "score": 78,
 *   "semanticSimilarity": 75,
 *   "keywordCoverage": 85,
 *   "keywordMatches": [
 *     { "keyword": "normalization", "found": true, "confidence": 0.95 },
 *     { "keyword": "foreign key", "found": true, "confidence": 0.95 },
 *     { "keyword": "indexes", "found": false, "confidence": 0 }
 *   ],
 *   "feedback": "Good response. You've covered most key concepts, but consider expanding on some areas for a more complete answer.",
 *   "metadata": {
 *     "recordingDuration": 45,
 *     "recordingAttempts": 2,
 *     "speechToTextConfidence": 92,
 *     "editCount": 3,
 *     "answerLength": 45
 *   }
 * }
 * 
 * 
 * BROWSER COMPATIBILITY:
 * ======================
 * 
 * Web Speech API Support:
 * - Chrome/Edge: Full support ✓
 * - Safari: Full support ✓
 * - Firefox: Limited support (currently experimental)
 * - Others: Text-only input fallback
 * 
 * Graceful degradation:
 * - If browser doesn't support Web Speech API
 * - SpeechToText component shows error message
 * - User can still use text-only input
 * - Interview questions remain fully functional
 * 
 * 
 * FUTURE ENHANCEMENTS:
 * ====================
 * 
 * 1. ML-POWERED EVALUATION
 *    - Use BERT embeddings for semantic similarity
 *    - Train models on correct vs incorrect answers
 *    - Improve accuracy and fairness of scoring
 * 
 * 2. INSTRUCTOR REVIEW WORKFLOW
 *    - Manual review for borderline cases (55-75 score range)
 *    - Instructor can override AI score
 *    - Feedback collection for model improvement
 * 
 * 3. MULTI-LANGUAGE SUPPORT
 *    - Web Speech API supports many languages
 *    - Allow users to select language before recording
 *    - Translate answers for evaluation if needed
 * 
 * 4. TYPING-BASED INTERVIEW MODE
 *    - For users who prefer typing over speaking
 *    - Same evaluation logic, different input method
 *    - Useful for quiet environments or accessibility
 * 
 * 5. RUBRIC-BASED SCORING
 *    - Define scoring rubrics for different question types
 *    - Award points for specific concepts/approaches
 *    - More nuanced evaluation than binary matching
 * 
 * 6. PEER REVIEW
 *    - Anonymized peer review of interview answers
 *    - Collaborative learning opportunity
 *    - Builds meta-cognitive skills
 * 
 * 
 * DEBUGGING TIPS:
 * ===============
 * 
 * If Speech-to-Text not working:
 * - Check browser compatibility (Chrome/Edge/Safari recommended)
 * - Verify microphone permissions granted
 * - Check browser console for errors
 * - Try in a different browser
 * 
 * If Interview answer not submitting:
 * - Verify sessionId is valid
 * - Check network tab for API error response
 * - Verify backend /quiz/evaluate-interview endpoint is running
 * - Check server logs for errors
 * 
 * If score seems incorrect:
 * - Verify expectedKeywords in question data
 * - Check referenceAnswer is meaningful
 * - Review semantic similarity calculation in interviewService.js
 * - Consider if answer is conceptually correct but not keyword-matching
 * 
 * 
 * METRICS TO MONITOR:
 * ===================
 * 
 * - Interview question completion rate (% of users who attempt them)
 * - Average interview score vs MCQ score
 * - Speech-to-text accuracy (confidence score distribution)
 * - Re-recording rate (attempts > 1)
 * - Manual edit rate (editCount > 0)
 * - Correlation between interview score and quiz score
 * - Time spent on interview vs MCQ questions
 * - User satisfaction with interview questions
 */
