import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Zap, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle,
  Clock,
  Volume2,
  VolumeX,
  Settings,
  ArrowRight,
  Mic,
  MicOff,
  RefreshCw,
  AlertCircle,
  Download,
  FileText
} from 'lucide-react';
import speechAnalysisService from '@/services/speechAnalysisService';
import { generateQuickPracticeReport, downloadReportAsPDF, downloadReportAsJSON } from '@/utils/reportGenerator';

interface QuickQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in seconds
  tips: string[];
}

const quickQuestions: QuickQuestion[] = [
  {
    id: 'q1',
    question: "Tell me about yourself in 60 seconds.",
    category: "General",
    difficulty: 'easy',
    timeLimit: 60,
    tips: [
      "Start with current role/status",
      "Highlight 2-3 key achievements",
      "Connect to the role you're applying for"
    ]
  },
  {
    id: 'q2',
    question: "Describe a challenging project you worked on recently.",
    category: "Behavioral",
    difficulty: 'medium',
    timeLimit: 120,
    tips: [
      "Use STAR method (Situation, Task, Action, Result)",
      "Focus on your specific contributions",
      "Quantify the impact when possible"
    ]
  },
  {
    id: 'q3',
    question: "Why do you want to work for our company?",
    category: "Motivation",
    difficulty: 'medium',
    timeLimit: 90,
    tips: [
      "Research the company's values and mission",
      "Connect your goals with company objectives",
      "Be specific about what attracts you"
    ]
  },
  {
    id: 'q4',
    question: "What's your greatest weakness?",
    category: "Self-Assessment",
    difficulty: 'hard',
    timeLimit: 75,
    tips: [
      "Choose a real weakness, not a strength in disguise",
      "Explain how you're working to improve",
      "Show self-awareness and growth mindset"
    ]
  },
  {
    id: 'q5',
    question: "Where do you see yourself in 5 years?",
    category: "Career Goals",
    difficulty: 'medium',
    timeLimit: 80,
    tips: [
      "Align your goals with potential career paths at the company",
      "Show ambition but stay realistic",
      "Mention skills you want to develop"
    ]
  }
];

interface QuickPracticeModeProps {
  onComplete?: (score: number) => void;
}

export const QuickPracticeMode: React.FC<QuickPracticeModeProps> = ({ onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(quickQuestions[0].timeLimit);
  const [completedQuestions, setCompletedQuestions] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [sessionStartTime] = useState(new Date());
  
  // Speech recognition states
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isManualStopRef = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const questionStartTsRef = useRef<number | null>(null);

  const currentQuestion = quickQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / quickQuestions.length) * 100;

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            handleQuestionComplete();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isPaused, timeLeft]);

  // Audio level monitoring
  useEffect(() => {
    if (!isRecording) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      setAudioLevel(0);
      return;
    }

    const setupAudioMonitoring = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const analyser = audioContext.createAnalyser();
        const microphone = audioContext.createMediaStreamSource(stream);
        
        analyser.smoothingTimeConstant = 0.8;
        analyser.fftSize = 1024;
        microphone.connect(analyser);
        
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        const updateLevel = () => {
          if (!analyserRef.current) return;
          
          analyser.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(Math.min(100, average));
          
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        };
        
        updateLevel();
      } catch (error) {
        console.warn('Audio monitoring setup failed:', error);
      }
    };

    setupAudioMonitoring();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [isRecording]);

  // Speech recognition effect
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported');
      setMicError('Speech recognition is not supported in this browser');
      return;
    }

    if (isRecording && !recognitionRef.current) {
      const startRecognition = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true 
            } 
          });
          
          setMicError(null);
          setIsListening(true);
          isManualStopRef.current = false;

          const recognition = new SpeechRecognition();
          recognition.lang = 'en-US';
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.maxAlternatives = 1;

          recognition.onstart = () => {
            console.log('Speech recognition started');
            setIsListening(true);
          };

          recognition.onresult = (event: any) => {
            let finalText = '';
            let interim = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const result = event.results[i];
              const transcriptText = result[0].transcript;
              const confidence = result[0].confidence || 0.7;
              
              if (result.isFinal) {
                if (confidence > 0.2) {
                  finalText += transcriptText + ' ';
                  speechAnalysisService.ingestTranscript(transcriptText, { 
                    confidence, 
                    isFinal: true 
                  });
                }
              } else {
                interim += transcriptText + ' ';
              }
            }
            
            if (interim.trim()) {
              setInterimTranscript(interim.trim());
            } else if (finalText.trim()) {
              setInterimTranscript('');
            }
            
            if (finalText.trim()) {
              setTranscript(prev => (prev + ' ' + finalText.trim()).trim());
            }
          };

          recognition.onerror = (e: any) => {
            console.warn('Speech recognition error:', e.error);
            
            if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
              setMicError('Microphone permission denied. Please allow access.');
              setIsListening(false);
              isManualStopRef.current = true;
              return;
            }
            
            if (e.error === 'no-speech') {
              return;
            }
          };

          recognition.onend = () => {
            console.log('Speech recognition ended');
            setIsListening(false);
            
            if (isRecording && !isManualStopRef.current) {
              setTimeout(() => {
                try {
                  if (recognitionRef.current && isRecording && !isManualStopRef.current) {
                    recognitionRef.current.start();
                    setIsListening(true);
                  }
                } catch (err) {
                  console.warn('Failed to restart:', err);
                }
              }, 0);
            }
          };

          recognitionRef.current = recognition;
          recognition.start();
          
        } catch (error) {
          console.error('Microphone access error:', error);
          setMicError('Microphone access denied. Please allow microphone permissions.');
          setIsListening(false);
        }
      };

      startRecognition();
    }

    if (!isRecording && recognitionRef.current) {
      isManualStopRef.current = true;
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Error stopping recognition:', err);
      }
      recognitionRef.current = null;
      setInterimTranscript('');
      setIsListening(false);
    }

    return () => {
      if (recognitionRef.current) {
        isManualStopRef.current = true;
        try {
          recognitionRef.current.stop();
        } catch (err) {
          console.warn('Error stopping recognition on cleanup:', err);
        }
        recognitionRef.current = null;
      }
      setIsListening(false);
    };
  }, [isRecording]);

  // Auto-scroll transcript
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript, interimTranscript]);

  const handleStart = () => {
    setIsActive(true);
    setIsRecording(true);
    setIsPaused(false);
    questionStartTsRef.current = Date.now();
    speechAnalysisService.startAnalysis();
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
    setIsRecording(!isPaused);
  };

  const [questionScores, setQuestionScores] = React.useState<number[]>([]);
  const [questionTimeSpent, setQuestionTimeSpent] = React.useState<number[]>([]);

  const handleDownloadReport = () => {
    // FIX: Unified report format - only generate comprehensive HTML report
    const report = generateQuickPracticeReport(
      questionScores,
      quickQuestions,
      sessionStartTime,
      questionTimeSpent
    );

    // Generate professional HTML report with all metrics
    downloadReportAsPDF(report);
  };

  const handleQuestionComplete = () => {
    setCompletedQuestions(prev => [...prev, currentQuestion.id]);

    const now = Date.now();
    const elapsedSeconds = questionStartTsRef.current
      ? Math.max(0, Math.round((now - questionStartTsRef.current) / 1000))
      : (currentQuestion.timeLimit - timeLeft);
    const clampedElapsedSeconds = Math.min(currentQuestion.timeLimit, elapsedSeconds);
    setQuestionTimeSpent(prev => [...prev, clampedElapsedSeconds]);
    questionStartTsRef.current = null;
    
    // FIX: More accurate scoring based on actual performance metrics
    const timeUsed = clampedElapsedSeconds;
    const timeEfficiency = Math.min(100, (timeUsed / currentQuestion.timeLimit) * 100);
    
    // Analyze transcript quality
    const wordCount = transcript.split(/\s+/).filter(w => w.length > 0).length;
    const contentScore = Math.min(100, (wordCount / 50) * 100); // Base on word count
    
    // Difficulty multiplier for more accurate assessment
    const difficultyMultiplier = 
      currentQuestion.difficulty === 'easy' ? 0.85 : 
      currentQuestion.difficulty === 'medium' ? 1.0 : 1.15;
    
    // Calculate more realistic performance score (65-95 range based on actual metrics)
    const basePerformance = Math.max(65, Math.min(95, 
      (timeEfficiency * 0.3 + contentScore * 0.7)
    ));
    
    // Calculate final score with difficulty adjustment
    const questionScore = Math.round(basePerformance * difficultyMultiplier);
    setQuestionScores(prev => [...prev, questionScore]);
    
    console.log(`📊 Question ${currentQuestionIndex + 1} Score: ${questionScore} (Words: ${wordCount}, Time: ${timeUsed}s)`);
    
    if (currentQuestionIndex < quickQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(quickQuestions[currentQuestionIndex + 1].timeLimit);
      setIsActive(false);
      setIsRecording(false);
      setIsPaused(false);
      questionStartTsRef.current = null;
      // Reset transcript for next question
      setTranscript('');
      setInterimTranscript('');
    } else {
      // Practice session complete - calculate overall score
      setIsActive(false);
      setIsRecording(false);
      const allScores = [...questionScores, questionScore];
      const finalScore = Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);
      onComplete?.(finalScore);
    }
  };

  const handleReset = () => {
    setCurrentQuestionIndex(0);
    setTimeLeft(quickQuestions[0].timeLimit);
    setIsActive(false);
    setIsRecording(false);
    setIsPaused(false);
    setCompletedQuestions([]);
    setQuestionScores([]);
    setQuestionTimeSpent([]);
    questionStartTsRef.current = null;
    setTranscript('');
    setInterimTranscript('');
  };

  const handleSkip = () => {
    handleQuestionComplete();
  };

  const highlightFillerWords = (text: string) => {
    const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'basically', 'actually'];
    let highlightedText = text;
    
    fillerWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      highlightedText = highlightedText.replace(
        regex,
        `<span class="bg-orange-200 text-orange-900 px-1 rounded">${word}</span>`
      );
    });
    
    return highlightedText;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (completedQuestions.length === quickQuestions.length) {
    const avgScore = questionScores.length > 0 
      ? Math.round(questionScores.reduce((a, b) => a + b, 0) / questionScores.length)
      : 85;
    
    return (
      <Card className="p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Quick Practice Complete!</h3>
        <p className="text-gray-600 mb-6">
          You've completed all {quickQuestions.length} practice questions. Great job!
        </p>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <div className="text-2xl font-bold text-blue-600">5</div>
            <div className="text-sm text-gray-600">Questions</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {quickQuestions.reduce((acc, q) => acc + q.timeLimit, 0)}s
            </div>
            <div className="text-sm text-gray-600">Total Time</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">{avgScore}</div>
            <div className="text-sm text-gray-600">Avg Score</div>
          </div>
        </div>
        
        {/* Individual Question Scores */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-3">Question Scores:</h4>
          <div className="grid grid-cols-5 gap-2">
            {questionScores.map((score, idx) => (
              <div key={idx} className="text-center">
                <div className={`text-lg font-bold ${
                  score >= 90 ? 'text-green-600' : 
                  score >= 75 ? 'text-blue-600' : 'text-orange-600'
                }`}>
                  {score}
                </div>
                <div className="text-xs text-gray-500">Q{idx + 1}</div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="space-y-4">
          {/* Download Report Section */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download Complete Report
            </h4>
            <div className="flex justify-center">
              <Button 
                onClick={handleDownloadReport} 
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg"
                size="lg"
              >
                <FileText className="w-5 h-5 mr-2" />
                Download Professional Report
              </Button>
            </div>
            <p className="text-xs text-blue-700 text-center mt-2">
              Comprehensive analysis with all metrics and recommendations
            </p>
          </div>
          
          <div className="flex gap-3 justify-center">
            <Button onClick={handleReset} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" />
              Practice Again
            </Button>
            <Button onClick={() => onComplete?.(avgScore)}>
              <ArrowRight className="w-4 h-4 mr-2" />
              Continue
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600" />
            <span className="font-semibold">Quick Practice Mode</span>
          </div>
          <Badge variant="outline">
            {currentQuestionIndex + 1} / {quickQuestions.length}
          </Badge>
        </div>
        <Progress value={progress} className="h-2" />
      </Card>

      {/* Question Card */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline">{currentQuestion.category}</Badge>
              <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                {currentQuestion.difficulty}
              </Badge>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {currentQuestion.question}
            </h2>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${timeLeft <= 10 ? 'text-red-600' : 'text-blue-600'}`}>
              {formatTime(timeLeft)}
            </div>
            <div className="text-sm text-gray-600">Time Remaining</div>
          </div>
        </div>

        {/* Timer Progress */}
        <Progress 
          value={(timeLeft / currentQuestion.timeLimit) * 100} 
          className={`h-2 mb-6 ${timeLeft <= 10 ? '[&>div]:bg-red-500' : ''}`}
        />

        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          {!isActive ? (
            <Button onClick={handleStart} size="lg" className="px-8">
              <Play className="w-5 h-5 mr-2" />
              Start Recording
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <Button onClick={handlePause} variant="outline">
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </Button>
              <div className="flex items-center gap-2">
                {isRecording && (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Recording...</span>
                  </div>
                )}
              </div>
              {/* Audio Level Indicator */}
              {isRecording && (
                <div className="flex items-center gap-1">
                  <Volume2 className={`w-4 h-4 ${audioLevel > 20 ? 'text-green-500' : 'text-gray-400'}`} />
                  <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-100 ${
                        audioLevel > 40 ? 'bg-green-500' : 
                        audioLevel > 20 ? 'bg-yellow-500' : 'bg-gray-300'
                      }`}
                      style={{ width: `${Math.min(audioLevel * 2, 100)}%` }}
                    />
                  </div>
                </div>
              )}
              {/* Listening Status */}
              {isRecording && (
                <div className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${
                    isListening ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'
                  }`}></div>
                  <span className="text-xs text-muted-foreground">
                    {isListening ? 'Listening' : 'Connecting...'}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Transcript Display */}
        {isActive && (
          <Card className="p-4 mb-6 bg-gray-50 border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                {isRecording ? (
                  <Mic className="w-4 h-4 text-red-500 animate-pulse" />
                ) : (
                  <MicOff className="w-4 h-4 text-gray-400" />
                )}
                Your Response
              </h4>
              <span className="text-xs text-gray-500">
                Words: {transcript.split(' ').filter(w => w.length > 0).length}
              </span>
            </div>
            
            {micError && (
              <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Microphone Error</p>
                  <p className="text-xs mt-1">{micError}</p>
                </div>
              </div>
            )}

            <ScrollArea className="h-32" ref={scrollRef}>
              <div className="space-y-2">
                {transcript ? (
                  <div 
                    className="text-gray-800 leading-relaxed"
                    dangerouslySetInnerHTML={{ 
                      __html: highlightFillerWords(transcript) 
                    }}
                  />
                ) : (
                  <div className="text-gray-400 italic text-center py-6">
                    {isRecording ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        <p className="text-green-700 font-medium">🎤 Start speaking...</p>
                      </div>
                    ) : (
                      <p>Click Start Recording to begin</p>
                    )}
                  </div>
                )}

                {/* Interim text - shows what you're currently saying */}
                {isRecording && interimTranscript && (
                  <div className="mt-2 p-2 bg-blue-50 border-l-4 border-blue-400 rounded">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mt-2"></div>
                      <p className="text-blue-900 font-medium italic text-sm">
                        {interimTranscript}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            
            <div className="mt-2 pt-2 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Filler words highlighted in orange
              </p>
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => setShowTips(!showTips)}
            className="text-blue-600"
          >
            💡 {showTips ? 'Hide' : 'Show'} Tips
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button onClick={handleSkip} disabled={!isActive}>
              <ArrowRight className="w-4 h-4 mr-2" />
              Next Question
            </Button>
          </div>
        </div>

        {/* Tips Section */}
        {showTips && (
          <Card className="mt-4 p-4 bg-blue-50 border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">💡 Tips for this question:</h4>
            <ul className="space-y-1">
              {currentQuestion.tips.map((tip, index) => (
                <li key={index} className="text-sm text-blue-800 flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </Card>

      {/* Completed Questions */}
      {completedQuestions.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Completed Questions</h3>
          <div className="flex flex-wrap gap-2">
            {completedQuestions.map((questionId) => {
              const question = quickQuestions.find(q => q.id === questionId);
              return question ? (
                <Badge key={questionId} variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  {question.category}
                </Badge>
              ) : null;
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
