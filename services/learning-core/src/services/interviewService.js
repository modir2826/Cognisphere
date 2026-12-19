// Interview Answer Evaluation Service
// Handles semantic evaluation, keyword matching, and score computation

const extractKeywords = (text) => {
  if (!text) return [];
  return text.toLowerCase().split(/\s+/).filter(word => word.length > 3);
};

const calculateKeywordMatches = (answerText, expectedKeywords) => {
  if (!expectedKeywords || expectedKeywords.length === 0) {
    return { matches: [], coverage: 0 };
  }

  const answerLower = answerText.toLowerCase();
  const matches = expectedKeywords.filter(keyword => 
    answerLower.includes(keyword.toLowerCase())
  );

  return {
    matches: matches.map(keyword => ({
      keyword,
      found: true,
      confidence: 0.95
    })),
    coverage: (matches.length / expectedKeywords.length) * 100
  };
};

const calculateSemanticSimilarity = (answer, referenceAnswer) => {
  // Simple heuristic-based similarity (in production, use BERT embeddings via ML service)
  if (!answer || !referenceAnswer) return 0;

  const answerWords = extractKeywords(answer);
  const refWords = extractKeywords(referenceAnswer);

  if (answerWords.length === 0 || refWords.length === 0) return 0;

  const intersection = answerWords.filter(word => refWords.includes(word)).length;
  const union = new Set([...answerWords, ...refWords]).size;

  return intersection > 0 ? (intersection / union) * 100 : 0;
};

export const evaluateInterviewAnswer = async (answerData, questionData) => {
  try {
    const {
      mergedAnswer,
      recordingDuration,
      recordingAttempts,
      speechToTextConfidence,
      editCount
    } = answerData;

    const {
      referenceAnswer,
      expectedKeywords,
      evaluationMetric
    } = questionData;

    // Calculate keyword matches
    const keywordResult = calculateKeywordMatches(mergedAnswer, expectedKeywords);

    // Calculate semantic similarity
    const semanticSimilarity = calculateSemanticSimilarity(mergedAnswer, referenceAnswer);

    // Combine scores based on evaluation metric
    let finalScore = 0;
    
    if (evaluationMetric === "keyword_match") {
      // Pure keyword-based scoring
      finalScore = keywordResult.coverage;
    } else if (evaluationMetric === "semantic_similarity") {
      // Pure semantic-based scoring
      finalScore = semanticSimilarity;
    } else {
      // Hybrid scoring (default)
      finalScore = (semanticSimilarity * 0.7) + (keywordResult.coverage * 0.3);
    }

    // Adjust score based on answer quality indicators
    const answerLength = mergedAnswer.split(/\s+/).length;
    const isComprehensive = answerLength >= 20; // At least 20 words

    if (isComprehensive) {
      finalScore = Math.min(100, finalScore + 5);
    }

    if (recordingAttempts > 2) {
      finalScore = Math.max(0, finalScore - 5);
    }

    if (editCount > 3) {
      finalScore = Math.max(0, finalScore - 3);
    }

    return {
      score: Math.round(Math.max(0, Math.min(100, finalScore))),
      semanticSimilarity: Math.round(semanticSimilarity),
      keywordCoverage: keywordResult.coverage,
      keywordMatches: keywordResult.matches,
      confidence: 0.7, // Base confidence (would be higher with ML model)
      feedback: generateFeedback(finalScore, keywordResult.matches.length, expectedKeywords.length),
      metadata: {
        recordingDuration,
        recordingAttempts,
        speechToTextConfidence: Math.round(speechToTextConfidence * 100),
        editCount,
        answerLength
      }
    };
  } catch (error) {
    console.error('Error evaluating interview answer:', error);
    throw error;
  }
};

const generateFeedback = (score, matchedCount, totalKeywords) => {
  if (score >= 85) {
    return "Excellent response! Your answer demonstrates strong understanding of the topic with key concepts covered comprehensively.";
  } else if (score >= 70) {
    return "Good response. You've covered most key concepts, but consider expanding on some areas for a more complete answer.";
  } else if (score >= 50) {
    return "Satisfactory response. While you've touched on some key points, try to include more relevant concepts and details to strengthen your understanding.";
  } else {
    return "Your answer covers the basics, but consider reviewing the topic to better incorporate key concepts and provide a more thorough explanation.";
  }
};

export const storeInterviewAnswer = async (userId, sessionId, quizId, questionId, answerData, evaluationResult, QuizResult) => {
  try {
    const quizResult = await QuizResult.findOne({ sessionId, userId });
    
    if (!quizResult) {
      throw new Error(`Quiz result not found for session ${sessionId}`);
    }

    // Initialize interviewAnswers array if it doesn't exist
    if (!quizResult.interviewAnswers) {
      quizResult.interviewAnswers = [];
    }

    // Create interview answer record
    const interviewAnswer = {
      questionId,
      subtopic: answerData.subtopic,
      difficulty: answerData.difficulty,
      transcribedText: answerData.transcribedText,
      typedText: answerData.typedText,
      mergedAnswer: answerData.mergedAnswer,
      recordingDuration: answerData.recordingDuration,
      recordingAttempts: answerData.recordingAttempts,
      speechToTextConfidence: answerData.speechToTextConfidence,
      editCount: answerData.editCount,
      mlScore: evaluationResult.score,
      keywordMatches: evaluationResult.keywordMatches,
      semanticSimilarity: evaluationResult.semanticSimilarity,
      responseTime: answerData.responseTime || 0
    };

    // Add to array
    quizResult.interviewAnswers.push(interviewAnswer);

    // Update interview performance metrics
    const avgScore = quizResult.interviewAnswers.reduce((sum, ans) => sum + ans.mlScore, 0) / quizResult.interviewAnswers.length;
    const weakTopics = quizResult.interviewAnswers
      .filter(ans => ans.mlScore < 60)
      .map(ans => ans.subtopic);
    const strongTopics = quizResult.interviewAnswers
      .filter(ans => ans.mlScore >= 80)
      .map(ans => ans.subtopic);

    quizResult.interviewPerformance = {
      averageScore: Math.round(avgScore),
      totalAttempts: quizResult.interviewAnswers.length,
      strongTopics: [...new Set(strongTopics)],
      weakTopics: [...new Set(weakTopics)],
      improvementTrend: calculateImprovementTrend(quizResult.interviewAnswers)
    };

    await quizResult.save();
    return interviewAnswer;
  } catch (error) {
    console.error('Error storing interview answer:', error);
    throw error;
  }
};

const calculateImprovementTrend = (answers) => {
  if (answers.length < 2) return 0;
  
  const lastScore = answers[answers.length - 1].mlScore;
  const prevScore = answers[answers.length - 2].mlScore;
  
  return lastScore - prevScore;
};

export default {
  evaluateInterviewAnswer,
  storeInterviewAnswer
};
