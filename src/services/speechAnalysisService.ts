import audioFeedbackService from './audioFeedbackService';

// Extend global types for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface SpeechAnalysisResult {
  grammarIssues: string[];
  confidenceLevel: number; // 0-1 scale
  fluencyScore: number; // 0-1 scale
  pauseCount: number;
  averagePauseLength: number;
  fillerWordCount: number;
  suggestions: string[];
}

interface VoiceMetrics {
  volume: number;
  pitch: number;
  stability: number;
  pace: number;
}

class SpeechAnalysisService {
  private recognition: any = null;
  private synthesis: SpeechSynthesis;
  private isListening = false;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private speechBuffer: string[] = [];
  private lastSpeechTime = 0;
  private startTime = 0;
  private totalWordCount = 0;
  private pauseStartTime = 0;
  private pauseDurations: number[] = [];
  private confidenceHistory: number[] = [];
  private onFeedback?: (feedback: string, type: 'grammar' | 'confidence' | 'fluency' | 'pace') => void;
  private uiFeedbackHistory: Map<string, number> = new Map();
  private uiFeedbackCooldownByType: Record<'grammar' | 'confidence' | 'fluency' | 'pace', number> = {
    grammar: 15000,
    confidence: 15000,
    fluency: 15000,
    pace: 20000,
  };

  // Grammar patterns for common mistakes
  private grammarPatterns = [
    { pattern: /\b(me and \w+)\b/gi, suggestion: "Use 'X and I' instead of 'me and X'" },
    { pattern: /\b(could of|would of|should of)\b/gi, suggestion: "Use 'could have', 'would have', 'should have'" },
    { pattern: /\b(your|you're)\s+(going|coming|doing)\b/gi, suggestion: "Check if you mean 'you are' (you're)" },
    { pattern: /\b(there|their|they're)\b/gi, suggestion: "Check there/their/they're usage" },
    { pattern: /\b(its|it's)\b/gi, suggestion: "Check its/it's usage" },
    { pattern: /\b(between you and I)\b/gi, suggestion: "Use 'between you and me'" },
    { pattern: /\b(alot)\b/gi, suggestion: "Use 'a lot' (two words)" },
    { pattern: /\b(irregardless)\b/gi, suggestion: "Use 'regardless' instead" }
  ];

  // Filler words that indicate low confidence
  private fillerWords = ['um', 'uh', 'like', 'you know', 'actually', 'basically', 'literally', 'sort of', 'kind of'];

  // Confidence indicators in speech patterns
  private lowConfidenceIndicators = [
    /\b(i think maybe|i guess|i'm not sure|probably|possibly)\b/gi,
    /\b(does that make sense|if that makes sense|you know what i mean)\b/gi,
    /\b(i don't know if|i'm not really sure|i think i might)\b/gi
  ];

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.initializeSpeechRecognition();
  }

  private initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      this.recognition = new SpeechRecognition();
      
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
      
      this.recognition.onresult = (event: any) => {
        this.handleSpeechResult(event);
      };
      
      this.recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
      };
    }
  }

  private handleSpeechResult(event: any) {
    const currentTime = Date.now();
    let finalTranscript = '';
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0]?.transcript || '';
      const confidence = event.results[i][0].confidence || 0.8;

      if (event.results[i].isFinal) {
        finalTranscript += transcript;
        this.totalWordCount += transcript.split(/\s+/).filter(w => w.length > 0).length;
        this.speechBuffer.push(transcript);
        this.confidenceHistory.push(confidence);
        
        // Keep only last 10 sentences for analysis
        if (this.speechBuffer.length > 10) {
          this.speechBuffer.shift();
          this.confidenceHistory.shift();
        }
        
        // Track pauses
        if (this.pauseStartTime > 0) {
          const pauseDuration = currentTime - this.pauseStartTime;
          this.pauseDurations.push(pauseDuration);
          this.pauseStartTime = 0;
        }
        
        this.lastSpeechTime = currentTime;
        this.analyzeAndProvideFeedback(transcript, confidence);
      } else {
        interimTranscript += transcript;
      }
    }

    // Detect pause start
    if (finalTranscript && !interimTranscript && this.pauseStartTime === 0) {
      this.pauseStartTime = currentTime;
    }
  }

  /**
   * Public API to ingest recognized transcript chunks from an external recognizer
   * (e.g., Web Speech API used in LiveTranscript). This avoids running multiple
   * recognizers at once and centralizes analysis/feedback here.
   */
  public ingestTranscript(
    transcript: string,
    options?: { confidence?: number; isFinal?: boolean }
  ) {
    const now = Date.now();
    const confidence = options?.confidence ?? 0.8;
    const isFinal = options?.isFinal !== false; // default true

    if (!transcript || !transcript.trim()) return;

    if (isFinal) {
      this.totalWordCount += transcript.split(/\s+/).filter(w => w.length > 0).length;
      // Finalized segment: record and analyze
      this.speechBuffer.push(transcript);
      this.confidenceHistory.push(confidence);

      // Keep only last 10 sentences for analysis
      if (this.speechBuffer.length > 10) {
        this.speechBuffer.shift();
        this.confidenceHistory.shift();
      }

      // Close any ongoing pause window
      if (this.pauseStartTime > 0) {
        const pauseDuration = now - this.pauseStartTime;
        this.pauseDurations.push(pauseDuration);
        this.pauseStartTime = 0;
      }

      this.lastSpeechTime = now;
      this.analyzeAndProvideFeedback(transcript, confidence);
    } else {
      // Interim segment: track pause start when applicable
      if (this.pauseStartTime === 0) {
        this.pauseStartTime = now;
      }
    }
  }

  private analyzeAndProvideFeedback(transcript: string, confidence: number) {
    const analysis = this.analyzeSpeech(transcript, confidence);
    
    // Grammar feedback with audio alert
    if (analysis.grammarIssues.length > 0) {
      audioFeedbackService.provideGrammarFeedback();
      this.provideFeedback("Please look after your grammar", 'grammar');
    }
    
    // Confidence feedback with audio alert
    if (analysis.confidenceLevel < 0.4) {
      audioFeedbackService.provideConfidenceFeedback(analysis.confidenceLevel);
      this.provideFeedback("Work on building your confidence. Speak with more certainty", 'confidence');
    }
    
    // Fluency feedback with audio alert
    if (analysis.fluencyScore < 0.5) {
      audioFeedbackService.provideFluencyFeedback(
        analysis.fluencyScore, 
        analysis.pauseCount, 
        analysis.averagePauseLength
      );
      this.provideFeedback("Be more fluent. Try to reduce pauses and speak smoothly", 'fluency');
    }

    // Additional specific feedback
    if (analysis.fillerWordCount > 3) {
      audioFeedbackService.provideFillerWordFeedback(analysis.fillerWordCount);
    }

    // Calculate and provide pace feedback - ONLY to UI, no audio
    const wordsPerMinute = this.calculateWPM(transcript);
    if (wordsPerMinute > 200) {
      this.provideFeedback("You're speaking too fast. Slow down your pace", 'pace');
    } else if (wordsPerMinute > 0 && wordsPerMinute < 120) {
      this.provideFeedback("You're speaking too slow. Speed up a little", 'pace');
    }
  }

  private analyzeSpeech(transcript: string, confidence: number): SpeechAnalysisResult {
    const grammarIssues = this.checkGrammar(transcript);
    const confidenceLevel = this.assessConfidence(transcript, confidence);
    const fluencyScore = this.assessFluency(transcript);
    const fillerWordCount = this.countFillerWords(transcript);
    
    return {
      grammarIssues,
      confidenceLevel,
      fluencyScore,
      pauseCount: this.pauseDurations.length,
      averagePauseLength: this.pauseDurations.length > 0 
        ? this.pauseDurations.reduce((a, b) => a + b, 0) / this.pauseDurations.length 
        : 0,
      fillerWordCount,
      suggestions: this.generateSuggestions(grammarIssues, confidenceLevel, fluencyScore)
    };
  }

  private checkGrammar(text: string): string[] {
    const issues: string[] = [];
    
    this.grammarPatterns.forEach(({ pattern, suggestion }) => {
      if (pattern.test(text)) {
        issues.push(suggestion);
      }
    });
    
    return issues;
  }

  private assessConfidence(text: string, speechConfidence: number): number {
    let confidenceScore = speechConfidence;
    
    // Reduce confidence for filler words
    const fillerCount = this.countFillerWords(text);
    confidenceScore -= (fillerCount * 0.1);
    
    // Reduce confidence for uncertain phrases
    this.lowConfidenceIndicators.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        confidenceScore -= (matches.length * 0.15);
      }
    });
    
    // Voice analysis confidence (if available)
    const avgConfidence = this.confidenceHistory.length > 0 
      ? this.confidenceHistory.reduce((a, b) => a + b, 0) / this.confidenceHistory.length 
      : speechConfidence;
    
    confidenceScore = (confidenceScore + avgConfidence) / 2;
    
    return Math.max(0, Math.min(1, confidenceScore));
  }

  private assessFluency(text: string): number {
    let fluencyScore = 1.0;
    
    // Check for excessive pauses
    const avgPauseLength = this.pauseDurations.length > 0 
      ? this.pauseDurations.reduce((a, b) => a + b, 0) / this.pauseDurations.length 
      : 0;
    
    if (avgPauseLength > 2000) { // Pauses longer than 2 seconds
      fluencyScore -= 0.3;
    } else if (avgPauseLength > 1000) { // Pauses longer than 1 second
      fluencyScore -= 0.2;
    }
    
    // Check for repetition
    const words = text.toLowerCase().split(/\s+/);
    const wordCount = words.length;
    const uniqueWords = new Set(words).size;
    const repetitionRatio = uniqueWords / wordCount;
    
    if (repetitionRatio < 0.7) {
      fluencyScore -= 0.2;
    }
    
    // Check speaking pace
    const wordsPerMinute = this.calculateWPM(text);
    if (wordsPerMinute < 120 || wordsPerMinute > 200) {
      fluencyScore -= 0.1;
    }
    
    return Math.max(0, Math.min(1, fluencyScore));
  }

  private countFillerWords(text: string): number {
    const words = text.toLowerCase().split(/\s+/);
    return words.filter(word => this.fillerWords.includes(word)).length;
  }

  private calculateWPM(text: string): number {
    // Calculate WPM based on total time elapsed since start
    if (this.startTime === 0) {
      this.startTime = Date.now();
      return 0;
    }
    
    const timeElapsed = Date.now() - this.startTime;
    const minutes = timeElapsed / (1000 * 60);
    
    return minutes > 0 ? Math.round(this.totalWordCount / minutes) : 0;
  }
  
  public getAverageSpeakingRate(): number {
    if (this.startTime === 0) return 0;
    const timeElapsed = Date.now() - this.startTime;
    const minutes = timeElapsed / (1000 * 60);
    return minutes > 0 ? Math.round(this.totalWordCount / minutes) : 0;
  }

  private generateSuggestions(grammarIssues: string[], confidence: number, fluency: number): string[] {
    const suggestions: string[] = [];
    
    if (grammarIssues.length > 0) {
      suggestions.push("Review basic grammar rules and practice speaking clearly");
    }
    
    if (confidence < 0.5) {
      suggestions.push("Practice speaking with authority and avoid uncertain phrases");
    }
    
    if (fluency < 0.6) {
      suggestions.push("Practice speaking continuously without long pauses");
    }
    
    return suggestions;
  }

  private provideFeedback(message: string, type: 'grammar' | 'confidence' | 'fluency' | 'pace') {
    // Call external feedback handler to display in UI
    if (this.onFeedback) {
      const now = Date.now();
      const key = `${type}:${message.toLowerCase().replace(/\s+/g, ' ').trim()}`;
      const lastTime = this.uiFeedbackHistory.get(key) || 0;
      const cooldown = this.uiFeedbackCooldownByType[type] || 15000;
      if (now - lastTime < cooldown) return;
      this.uiFeedbackHistory.set(key, now);
      this.onFeedback(message, type);
    }
    // Audio feedback is now handled by audioFeedbackService, not here
  }

  public startAnalysis(feedbackCallback?: (feedback: string, type: 'grammar' | 'confidence' | 'fluency' | 'pace') => void) {
    if (typeof feedbackCallback === 'function') {
      this.onFeedback = feedbackCallback;
    }
    this.isListening = true;
    this.speechBuffer = [];
    this.pauseDurations = [];
    this.confidenceHistory = [];
    this.startTime = Date.now();
    this.totalWordCount = 0;
    this.uiFeedbackHistory.clear();
  }

  public stopAnalysis() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
    
    if (this.synthesis.speaking) {
      this.synthesis.cancel();
    }
  }

  public getCurrentAnalysis(): SpeechAnalysisResult | null {
    if (this.speechBuffer.length === 0) return null;
    
    const recentSpeech = this.speechBuffer.slice(-3).join(' ');
    const avgConfidence = this.confidenceHistory.length > 0 
      ? this.confidenceHistory.reduce((a, b) => a + b, 0) / this.confidenceHistory.length 
      : 0;
    
    return this.analyzeSpeech(recentSpeech, avgConfidence);
  }

  public isCurrentlyListening(): boolean {
    return this.isListening;
  }
}

export default new SpeechAnalysisService();
