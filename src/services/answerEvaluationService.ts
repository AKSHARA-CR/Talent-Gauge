/**
 * Answer Evaluation Service
 * Evaluates interview answers for correctness, relevance, and quality
 */

export interface AnswerEvaluation {
  relevanceScore: number; // 0-1: How relevant is the answer to the question
  qualityScore: number; // 0-1: Overall quality of the answer
  completenessScore: number; // 0-1: How complete is the answer
  specificityScore: number; // 0-1: Does it have specific examples/details
  technicalAccuracy: number; // 0-1: Technical correctness (for technical questions)
  isRelevant: boolean; // Quick boolean check
  feedback: string[]; // Specific feedback points
  strengths: string[]; // What was good
  improvements: string[]; // What needs improvement
}

export interface QuestionContext {
  question: string;
  interviewType?: string; // 'Technical', 'Behavioral', 'Case Study', etc.
  jobRole?: string;
  expectedKeywords?: string[];
}

class AnswerEvaluationService {
  private keywordWeights = {
    technical: ['algorithm', 'system', 'design', 'architecture', 'performance', 'scalability', 'database', 'api', 'framework', 'code', 'implementation', 'optimize', 'test', 'debug'],
    behavioral: ['team', 'project', 'challenge', 'result', 'learned', 'improved', 'led', 'collaborated', 'situation', 'task', 'action', 'achievement', 'experience'],
    problem_solving: ['approach', 'solution', 'analyzed', 'identified', 'implemented', 'resolved', 'strategy', 'method', 'process'],
    leadership: ['led', 'managed', 'coordinated', 'delegated', 'motivated', 'mentored', 'guided', 'decision'],
    metrics: ['percent', '%', 'increased', 'decreased', 'improved', 'reduced', 'growth', 'saved', 'revenue', 'users', 'time'],
  };

  private fillerPhrases = [
    'i think', 'maybe', 'kind of', 'sort of', 'basically', 'actually', 'like', 'you know',
    'um', 'uh', 'er', 'ah', 'hmm', 'well', 'so', 'anyway'
  ];

  /**
   * Evaluate an answer against a question with context
   */
  evaluateAnswer(answer: string, context: QuestionContext): AnswerEvaluation {
    const cleanAnswer = answer.toLowerCase().trim();
    const cleanQuestion = context.question.toLowerCase().trim();
    
    // Check minimum length requirement
    if (answer.split(' ').length < 10) {
      return {
        relevanceScore: 0.2,
        qualityScore: 0.2,
        completenessScore: 0.1,
        specificityScore: 0.1,
        technicalAccuracy: 0.3,
        isRelevant: false,
        feedback: ['Answer is too short. Provide more detail and examples.'],
        strengths: [],
        improvements: ['Expand your answer with specific examples', 'Aim for at least 50 words', 'Use the STAR method for behavioral questions']
      };
    }

    const relevanceScore = this.calculateRelevance(cleanAnswer, cleanQuestion, context);
    const qualityScore = this.calculateQuality(cleanAnswer, context);
    const completenessScore = this.calculateCompleteness(cleanAnswer, context);
    const specificityScore = this.calculateSpecificity(cleanAnswer);
    const technicalAccuracy = this.calculateTechnicalAccuracy(cleanAnswer, context);

    const strengths: string[] = [];
    const improvements: string[] = [];
    const feedback: string[] = [];

    // Generate feedback based on scores
    if (relevanceScore < 0.4) {
      feedback.push('⚠️ Your answer may not be directly addressing the question asked.');
      improvements.push('Re-read the question and ensure your answer is on topic');
      improvements.push('Connect your points back to what was asked');
    } else if (relevanceScore >= 0.7) {
      strengths.push('Answer is highly relevant to the question');
      feedback.push('✓ Good job staying on topic');
    }

    if (specificityScore < 0.4) {
      feedback.push('⚠️ Your answer lacks specific examples or details.');
      improvements.push('Include specific examples from your experience');
      improvements.push('Add concrete numbers or metrics where possible');
    } else if (specificityScore >= 0.6) {
      strengths.push('Good use of specific examples and details');
      feedback.push('✓ Excellent specificity with concrete examples');
    }

    if (completenessScore < 0.5) {
      feedback.push('⚠️ Answer could be more complete.');
      if (context.interviewType?.toLowerCase().includes('behavioral')) {
        improvements.push('Use STAR method: Situation, Task, Action, Result');
      } else if (context.interviewType?.toLowerCase().includes('technical')) {
        improvements.push('Cover: problem analysis, solution design, trade-offs, and implementation');
      }
    } else if (completenessScore >= 0.7) {
      strengths.push('Well-structured and complete answer');
      feedback.push('✓ Comprehensive response covering key points');
    }

    // Check for filler words
    const fillerCount = this.countFillerWords(cleanAnswer);
    if (fillerCount > 5) {
      feedback.push(`⚠️ Reduce filler words (found ${fillerCount}). Pause instead of using "um", "uh", "like".`);
      improvements.push('Practice pausing instead of using filler words');
    }

    // Technical questions - check for technical depth
    if (context.interviewType?.toLowerCase().includes('technical')) {
      if (technicalAccuracy < 0.4) {
        feedback.push('⚠️ Answer lacks technical depth or terminology.');
        improvements.push('Include specific technical concepts, frameworks, or methodologies');
        improvements.push('Discuss trade-offs and alternative approaches');
      } else if (technicalAccuracy >= 0.6) {
        strengths.push('Strong technical understanding demonstrated');
        feedback.push('✓ Good technical depth and terminology');
      }
    }

    // Overall assessment
    const overallGood = qualityScore >= 0.6 && relevanceScore >= 0.6;
    const overallPoor = qualityScore < 0.4 || relevanceScore < 0.4;

    if (overallGood) {
      feedback.push('✓ Strong answer overall - well done!');
    } else if (overallPoor) {
      feedback.push('⚠️ This answer needs improvement. Focus on relevance and adding more detail.');
    }

    return {
      relevanceScore,
      qualityScore,
      completenessScore,
      specificityScore,
      technicalAccuracy,
      isRelevant: relevanceScore >= 0.5,
      feedback,
      strengths,
      improvements
    };
  }

  /**
   * Calculate how relevant the answer is to the question
   */
  private calculateRelevance(answer: string, question: string, context: QuestionContext): number {
    let score = 0.0;
    
    // Extract key words from question (nouns, verbs)
    const questionWords = question
      .split(/\s+/)
      .filter(w => w.length > 4) // Filter short words
      .filter(w => !['what', 'where', 'when', 'which', 'would', 'could', 'should', 'about', 'this', 'that', 'these', 'those', 'your', 'their'].includes(w));
    
    // Check how many question keywords appear in answer
    let keywordMatches = 0;
    questionWords.forEach(word => {
      if (answer.includes(word)) {
        keywordMatches++;
      }
    });
    
    const keywordScore = questionWords.length > 0 ? keywordMatches / questionWords.length : 0;
    score += keywordScore * 0.4;

    // Check for context-appropriate keywords
    const interviewType = context.interviewType?.toLowerCase() || '';
    let contextKeywords: string[] = [];
    
    if (interviewType.includes('technical')) {
      contextKeywords = this.keywordWeights.technical;
    } else if (interviewType.includes('behavioral')) {
      contextKeywords = this.keywordWeights.behavioral;
    } else {
      contextKeywords = [...this.keywordWeights.problem_solving];
    }

    const contextMatches = contextKeywords.filter(kw => answer.includes(kw)).length;
    const contextScore = Math.min(contextMatches / 5, 1.0); // Cap at 5 keywords
    score += contextScore * 0.3;

    // Check if answer starts with a direct response (not evasive)
    const startsStrong = !answer.startsWith('well, ') && 
                        !answer.startsWith('um, ') && 
                        !answer.startsWith('so, ') &&
                        !answer.startsWith('i guess ');
    if (startsStrong) score += 0.1;

    // Bonus: Check for metrics or specific examples
    const hasMetrics = this.keywordWeights.metrics.some(m => answer.includes(m));
    if (hasMetrics) score += 0.2;

    return Math.min(score, 1.0);
  }

  /**
   * Calculate overall quality of the answer
   */
  private calculateQuality(answer: string, context: QuestionContext): number {
    let score = 0.0;
    const words = answer.split(/\s+/);
    const wordCount = words.length;

    // Length check (sweet spot: 50-300 words)
    if (wordCount >= 50 && wordCount <= 300) {
      score += 0.3;
    } else if (wordCount >= 30 && wordCount < 50) {
      score += 0.15;
    } else if (wordCount > 300) {
      score += 0.2; // Too long is okay but not ideal
    }

    // Sentence structure (good answers have multiple sentences)
    const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (sentences.length >= 3) {
      score += 0.2;
    } else if (sentences.length >= 2) {
      score += 0.1;
    }

    // Check for filler word ratio
    const fillerCount = this.countFillerWords(answer);
    const fillerRatio = fillerCount / wordCount;
    if (fillerRatio < 0.05) {
      score += 0.2; // Very few fillers
    } else if (fillerRatio < 0.1) {
      score += 0.1; // Acceptable filler level
    }

    // Check for confidence indicators (assertive language)
    const confidenceWords = ['will', 'have', 'can', 'would', 'successfully', 'achieved', 'implemented', 'led', 'delivered'];
    const confidenceCount = confidenceWords.filter(w => answer.includes(w)).length;
    if (confidenceCount >= 2) {
      score += 0.15;
    }

    // Check for hedging language (reduces confidence)
    const hedgingWords = ['maybe', 'might', 'possibly', 'perhaps', 'i think', 'i guess', 'probably'];
    const hedgingCount = hedgingWords.filter(w => answer.includes(w)).length;
    if (hedgingCount > 2) {
      score -= 0.1; // Penalty for too much hedging
    }

    // Grammar check (very basic - check for capital letters at start)
    const hasProperCapitalization = sentences.every(s => {
      const trimmed = s.trim();
      return trimmed.length === 0 || /^[A-Z]/.test(trimmed);
    });
    if (hasProperCapitalization) {
      score += 0.1;
    }

    return Math.max(0, Math.min(score, 1.0));
  }

  /**
   * Calculate completeness of the answer
   */
  private calculateCompleteness(answer: string, context: QuestionContext): number {
    let score = 0.3; // Base score
    const interviewType = context.interviewType?.toLowerCase() || '';

    // For behavioral questions, check STAR components
    if (interviewType.includes('behavioral')) {
      const hasSituation = /situation|context|scenario|time when|example/i.test(answer);
      const hasTask = /task|challenge|problem|goal|objective|responsible/i.test(answer);
      const hasAction = /action|did|implemented|created|developed|took|decided|approach/i.test(answer);
      const hasResult = /result|outcome|achieved|success|impact|improved|learned|gained/i.test(answer);
      
      const starScore = (
        (hasSituation ? 0.175 : 0) +
        (hasTask ? 0.175 : 0) +
        (hasAction ? 0.175 : 0) +
        (hasResult ? 0.175 : 0)
      );
      score += starScore;
    } 
    // For technical questions, check for problem-solution-tradeoffs
    else if (interviewType.includes('technical')) {
      const hasProblemAnalysis = /problem|challenge|requirement|need|issue/i.test(answer);
      const hasSolution = /solution|approach|design|implement|build|create/i.test(answer);
      const hasTradeoffs = /tradeoff|trade-off|advantage|disadvantage|pros|cons|consider|alternative/i.test(answer);
      const hasImplementation = /code|algorithm|data structure|framework|library|tool|technology/i.test(answer);
      
      const techScore = (
        (hasProblemAnalysis ? 0.175 : 0) +
        (hasSolution ? 0.175 : 0) +
        (hasTradeoffs ? 0.175 : 0) +
        (hasImplementation ? 0.175 : 0)
      );
      score += techScore;
    }
    // Generic completeness
    else {
      const hasIntro = answer.split(/[.!?]+/)[0].length > 20;
      const hasBody = answer.split(/[.!?]+/).length >= 3;
      const hasConclusion = /summary|conclusion|overall|in short|therefore|thus/i.test(answer);
      
      score += (hasIntro ? 0.2 : 0) + (hasBody ? 0.3 : 0) + (hasConclusion ? 0.2 : 0);
    }

    return Math.min(score, 1.0);
  }

  /**
   * Calculate specificity (use of concrete examples, numbers, details)
   */
  private calculateSpecificity(answer: string): number {
    let score = 0.0;

    // Check for numbers/metrics
    const hasNumbers = /\d+/.test(answer);
    if (hasNumbers) score += 0.3;

    // Check for percentages or metrics
    const hasMetrics = /%|percent|increased|decreased|improved|reduced|growth/i.test(answer);
    if (hasMetrics) score += 0.2;

    // Check for specific examples
    const hasExample = /example|instance|specifically|particular|case|time when/i.test(answer);
    if (hasExample) score += 0.2;

    // Check for proper nouns (company names, technologies, etc.)
    const properNouns = answer.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g);
    if (properNouns && properNouns.length >= 2) {
      score += 0.2;
    }

    // Check for specific timeframes
    const hasTimeframe = /year|month|week|day|quarter|recently|last|during|while/i.test(answer);
    if (hasTimeframe) score += 0.1;

    return Math.min(score, 1.0);
  }

  /**
   * Calculate technical accuracy for technical questions
   */
  private calculateTechnicalAccuracy(answer: string, context: QuestionContext): number {
    const interviewType = context.interviewType?.toLowerCase() || '';
    
    // Only applicable for technical questions
    if (!interviewType.includes('technical')) {
      return 0.5; // Neutral score for non-technical
    }

    let score = 0.3; // Base score

    // Check for technical keywords
    const technicalKeywords = this.keywordWeights.technical;
    const matchedKeywords = technicalKeywords.filter(kw => answer.includes(kw));
    const keywordScore = Math.min(matchedKeywords.length / 5, 0.4);
    score += keywordScore;

    // Check for discussion of trade-offs (shows deep understanding)
    const discussesTradeoffs = /tradeoff|trade-off|advantage|disadvantage|pros|cons|however|although|consider/i.test(answer);
    if (discussesTradeoffs) score += 0.15;

    // Check for scalability considerations
    const discussesScalability = /scale|scalability|performance|optimize|efficient|throughput|latency/i.test(answer);
    if (discussesScalability) score += 0.15;

    return Math.min(score, 1.0);
  }

  /**
   * Count filler words/phrases in answer
   */
  private countFillerWords(answer: string): number {
    let count = 0;
    this.fillerPhrases.forEach(phrase => {
      const regex = new RegExp(`\\b${phrase}\\b`, 'gi');
      const matches = answer.match(regex);
      if (matches) count += matches.length;
    });
    return count;
  }

  /**
   * Get real-time feedback as user is speaking
   */
  getRealTimeFeedback(currentTranscript: string, question: string, context: QuestionContext): string[] {
    const feedback: string[] = [];
    const words = currentTranscript.split(/\s+/).length;

    // Early feedback based on what we see so far
    if (words > 20) {
      const fillerCount = this.countFillerWords(currentTranscript.toLowerCase());
      if (fillerCount > 3) {
        feedback.push('Try to reduce filler words like "um", "uh", "like"');
      }

      const relevance = this.calculateRelevance(currentTranscript.toLowerCase(), question.toLowerCase(), context);
      if (relevance < 0.4) {
        feedback.push('Make sure you\'re directly addressing the question');
      }

      const hasSpecifics = this.calculateSpecificity(currentTranscript.toLowerCase());
      if (hasSpecifics < 0.3 && words > 40) {
        feedback.push('Add specific examples or numbers to strengthen your answer');
      }
    }

    return feedback;
  }
}

// Singleton instance
const answerEvaluationService = new AnswerEvaluationService();
export default answerEvaluationService;
