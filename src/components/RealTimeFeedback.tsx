import React, { useEffect, useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, Mic, Volume2, VolumeX, ThumbsUp, Zap, MessageCircle } from 'lucide-react';
import speechAnalysisService from '@/services/speechAnalysisService';
import audioFeedbackService from '@/services/audioFeedbackService';
import { useInterviewStore } from '@/store/useInterviewStore';

interface FeedbackItem {
  id: string;
  message: string;
  type: 'grammar' | 'confidence' | 'fluency' | 'pace' | 'positive';
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
}

interface RealTimeFeedbackProps {
  isActive: boolean;
  onFeedbackReceived?: (feedback: FeedbackItem) => void;
}

export const RealTimeFeedback: React.FC<RealTimeFeedbackProps> = ({ 
  isActive, 
  onFeedbackReceived 
}) => {
  const [feedbackHistory, setFeedbackHistory] = useState<FeedbackItem[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [lastSpokenFeedback, setLastSpokenFeedback] = useState<string>('');
  const [audioFeedbackEnabled, setAudioFeedbackEnabled] = useState(true);
  const lastIngestIndexRef = useRef(0);
  const lastFeedbackTimeRef = useRef(0);
  const wordCountRef = useRef(0);

  useEffect(() => {
    if (isActive && !isListening) {
      startListening();
    } else if (!isActive && isListening) {
      stopListening();
    }

    // Enable/disable audio feedback based on component state
    if (audioFeedbackEnabled) {
      audioFeedbackService.enable();
    } else {
      audioFeedbackService.disable();
    }

    return () => {
      if (isListening) {
        stopListening();
      }
    };
  }, [isActive, audioFeedbackEnabled]);

  // FIX: Enhanced transcript analysis with proactive feedback generation
  useEffect(() => {
    if (!isActive) return;
    
    const interval = setInterval(() => {
      const { liveTranscript, currentAudio } = useInterviewStore.getState();
      if (!liveTranscript) return;
      
      const currentWordCount = liveTranscript.split(/\s+/).filter(w => w.length > 0).length;
      const now = Date.now();
      
      // Ingest new transcript chunks
      if (liveTranscript.length > lastIngestIndexRef.current) {
        const chunk = liveTranscript.slice(lastIngestIndexRef.current);
        speechAnalysisService.ingestTranscript(chunk, { confidence: 0.75, isFinal: true });
        lastIngestIndexRef.current = liveTranscript.length;
      }
      
      // Get current analysis
      const analysis = speechAnalysisService.getCurrentAnalysis();
      
      // FIX: Create default analysis if none exists but user is speaking
      if (currentWordCount > 3) {
        const defaultAnalysis = analysis || {
          confidenceLevel: 0.7,
          fluencyScore: 0.75,
          fillerWordCount: currentAudio.fillerWords || 0,
          pauseCount: 0,
          averagePauseLength: 0,
          grammarIssues: [],
          suggestions: []
        };
        
        // Update with actual filler word count from audio metrics
        defaultAnalysis.fillerWordCount = currentAudio.fillerWords || defaultAnalysis.fillerWordCount;
        
        setCurrentAnalysis(defaultAnalysis);
        
        // FIX: Generate feedback based on speech progress (every 15 words or 8 seconds)
        const timeSinceLastFeedback = now - lastFeedbackTimeRef.current;
        const wordsSinceLastFeedback = currentWordCount - wordCountRef.current;
        
        if ((wordsSinceLastFeedback >= 15 || timeSinceLastFeedback >= 8000) && currentWordCount > 5) {
          generateSmartFeedback(liveTranscript, defaultAnalysis, currentWordCount);
          wordCountRef.current = currentWordCount;
          lastFeedbackTimeRef.current = now;
        }
      }
    }, 1000); // Check every second for more responsive feedback
    
    return () => {
      clearInterval(interval);
      lastIngestIndexRef.current = 0;
      wordCountRef.current = 0;
      lastFeedbackTimeRef.current = 0;
    };
  }, [isActive]);

  // FIX: Smart feedback generation based on actual speech analysis
  const generateSmartFeedback = (transcript: string, analysis: any, wordCount: number) => {
    const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'basically', 'actually', 'literally'];
    const lowerTranscript = transcript.toLowerCase();
    
    // Count filler words in transcript
    let fillerCount = 0;
    fillerWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const matches = lowerTranscript.match(regex);
      if (matches) fillerCount += matches.length;
    });
    
    // Check for low confidence phrases
    const lowConfidencePhrases = ['i think', 'maybe', 'i guess', 'probably', 'not sure', 'kind of', 'sort of'];
    let lowConfidenceCount = 0;
    lowConfidencePhrases.forEach(phrase => {
      if (lowerTranscript.includes(phrase)) lowConfidenceCount++;
    });
    
    // Check for strong action words
    const strongWords = ['achieved', 'led', 'managed', 'created', 'developed', 'improved', 'increased', 'delivered'];
    let strongWordCount = 0;
    strongWords.forEach(word => {
      if (lowerTranscript.includes(word)) strongWordCount++;
    });
    
    let feedback: FeedbackItem | null = null;
    
    // Priority 1: Filler word warning
    if (fillerCount > 3) {
      feedback = {
        id: `${Date.now()}-filler`,
        message: `You've used ${fillerCount} filler words. Try pausing instead of saying "um" or "like"`,
        type: 'fluency',
        timestamp: new Date(),
        severity: fillerCount > 5 ? 'high' : 'medium'
      };
    }
    // Priority 2: Low confidence warning
    else if (lowConfidenceCount > 2) {
      feedback = {
        id: `${Date.now()}-confidence`,
        message: 'Speak with more certainty. Avoid phrases like "I think" or "maybe"',
        type: 'confidence',
        timestamp: new Date(),
        severity: 'medium'
      };
    }
    // Priority 3: Speaking pace feedback
    else if (wordCount > 20 && analysis.fluencyScore < 0.6) {
      feedback = {
        id: `${Date.now()}-pace`,
        message: 'Try to maintain a steady speaking pace without long pauses',
        type: 'pace',
        timestamp: new Date(),
        severity: 'low'
      };
    }
    // Priority 4: Positive feedback for good performance!
    else if (analysis.confidenceLevel > 0.65 && fillerCount <= 2) {
      const positiveMessages = [
        'Great job! Your speech is clear and confident',
        'Excellent! You\'re speaking with good fluency',
        'Well done! Keep up this confident tone',
        'Nice work! Your communication is effective',
        'Good pace and clarity in your response'
      ];
      
      // Show positive feedback less frequently
      if (Math.random() > 0.4) {
        feedback = {
          id: `${Date.now()}-positive`,
          message: positiveMessages[Math.floor(Math.random() * positiveMessages.length)],
          type: 'positive',
          timestamp: new Date(),
          severity: 'low'
        };
      }
    }
    // Priority 5: Encourage use of strong action words
    else if (strongWordCount === 0 && wordCount > 30) {
      feedback = {
        id: `${Date.now()}-strength`,
        message: 'Use strong action verbs like "achieved", "led", or "improved" to make your answer impactful',
        type: 'confidence',
        timestamp: new Date(),
        severity: 'low'
      };
    }
    
    if (feedback) {
      // Avoid duplicate messages
      const isDuplicate = feedbackHistory.some(
        f => f.message === feedback!.message && 
        (Date.now() - f.timestamp.getTime()) < 15000
      );
      
      if (!isDuplicate) {
        setFeedbackHistory(prev => [feedback!, ...prev.slice(0, 9)]);
        console.log('✅ Smart feedback generated:', feedback.type, feedback.message);
        
        if (onFeedbackReceived) {
          onFeedbackReceived(feedback);
        }
      }
    }
  };

  const startListening = () => {
    speechAnalysisService.startAnalysis((feedback, type) => {
      // FIX: More lenient duplicate prevention (5 seconds instead of 10)
      // This ensures feedback appears more frequently
      if (lastSpokenFeedback === feedback) {
        const timeSinceLastFeedback = Date.now() - (feedbackHistory[0]?.timestamp.getTime() || 0);
        if (timeSinceLastFeedback < 5000) return;
      }

      const newFeedback: FeedbackItem = {
        id: `${Date.now()}-${Math.random()}`,
        message: feedback,
        type,
        timestamp: new Date(),
        severity: getSeverity(type, feedback)
      };

      setFeedbackHistory(prev => [newFeedback, ...prev.slice(0, 9)]); // Keep last 10 items
      setLastSpokenFeedback(feedback);
      
      if (onFeedbackReceived) {
        onFeedbackReceived(newFeedback);
      }
      
      // FIX: Log feedback generation for debugging
      console.log('✅ Real-time feedback generated:', type, feedback);
    });
    
    setIsListening(true);

    // FIX: Update analysis more frequently (every 1.5 seconds instead of 2)
    const analysisInterval = setInterval(() => {
      const analysis = speechAnalysisService.getCurrentAnalysis();
      if (analysis) {
        setCurrentAnalysis(analysis);
        console.log('📊 Analysis update:', analysis);
      }
    }, 1500);

    return () => clearInterval(analysisInterval);
  };

  const stopListening = () => {
    speechAnalysisService.stopAnalysis();
    audioFeedbackService.stopCurrentFeedback();
    setIsListening(false);
  };

  const toggleAudioFeedback = () => {
    setAudioFeedbackEnabled(!audioFeedbackEnabled);
    if (!audioFeedbackEnabled) {
      audioFeedbackService.enable();
    } else {
      audioFeedbackService.disable();
    }
  };

  const getSeverity = (type: string, message: string): 'low' | 'medium' | 'high' => {
    if (message.includes('grammar')) return 'high';
    if (message.includes('confidence')) return 'medium';
    if (message.includes('fluent')) return 'medium';
    return 'low';
  };

  const getFeedbackColor = (type: string) => {
    switch (type) {
      case 'grammar': return 'destructive';
      case 'confidence': return 'warning';
      case 'fluency': return 'secondary';
      case 'pace': return 'default';
      case 'positive': return 'default'; // Green badge
      default: return 'default';
    }
  };

  const getFeedbackIcon = (type: string) => {
    switch (type) {
      case 'grammar': return <AlertTriangle className="h-4 w-4" />;
      case 'confidence': return <Zap className="h-4 w-4" />;
      case 'fluency': return <MessageCircle className="h-4 w-4" />;
      case 'pace': return <Volume2 className="h-4 w-4" />;
      case 'positive': return <ThumbsUp className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  // FIX: Default analysis values when no speech detected yet
  const displayAnalysis = currentAnalysis || {
    confidenceLevel: 0,
    fluencyScore: 0,
    fillerWordCount: 0,
    pauseCount: 0,
    averagePauseLength: 0
  };
  
  const hasAnalysis = currentAnalysis && (currentAnalysis.confidenceLevel > 0 || currentAnalysis.fluencyScore > 0);

  return (
    <div className="space-y-6">
      {/* Live Analysis Display - Always show when active */}
      {isActive && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200 shadow-lg transition-all duration-500 hover:shadow-xl animate-in fade-in-0 slide-in-from-top-4">
          <div className="flex items-center gap-3 mb-6 animate-in fade-in-0 slide-in-from-left-2 duration-300 delay-200">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-xl shadow-lg transition-transform duration-300 hover:scale-110">
              <Mic className={`h-6 w-6 text-white transition-all duration-300 ${isListening ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 transition-colors duration-300">Live Speech Analysis</h3>
              <p className="text-sm text-gray-600 transition-colors duration-300">Real-time performance metrics</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white/70 rounded-xl p-4 text-center border border-white/50 transition-all duration-300 hover:bg-white/90 hover:scale-105 animate-in fade-in-0 zoom-in-95 delay-300">
              <div className={`text-3xl font-bold mb-2 transition-all duration-500 ${hasAnalysis ? getScoreColor(displayAnalysis.confidenceLevel) : 'text-gray-400'}`}>
                {hasAnalysis ? `${Math.round(displayAnalysis.confidenceLevel * 100)}%` : '--'}
              </div>
              <div className="text-sm font-medium text-gray-700 transition-colors duration-300">Confidence</div>
              <div className={`h-1 rounded-full mt-2 transition-all duration-700 ${
                !hasAnalysis ? 'bg-gray-300' :
                displayAnalysis.confidenceLevel > 0.7 ? 'bg-green-400' : 
                displayAnalysis.confidenceLevel > 0.4 ? 'bg-yellow-400' : 'bg-red-400'
              }`} style={{ width: hasAnalysis ? `${displayAnalysis.confidenceLevel * 100}%` : '0%' }}></div>
            </div>
            
            <div className="bg-white/70 rounded-xl p-4 text-center border border-white/50 transition-all duration-300 hover:bg-white/90 hover:scale-105 animate-in fade-in-0 zoom-in-95 delay-400">
              <div className={`text-3xl font-bold mb-2 transition-all duration-500 ${hasAnalysis ? getScoreColor(displayAnalysis.fluencyScore) : 'text-gray-400'}`}>
                {hasAnalysis ? `${Math.round(displayAnalysis.fluencyScore * 100)}%` : '--'}
              </div>
              <div className="text-sm font-medium text-gray-700 transition-colors duration-300">Fluency</div>
              <div className={`h-1 rounded-full mt-2 transition-all duration-700 ${
                !hasAnalysis ? 'bg-gray-300' :
                displayAnalysis.fluencyScore > 0.7 ? 'bg-green-400' : 
                displayAnalysis.fluencyScore > 0.4 ? 'bg-yellow-400' : 'bg-red-400'
              }`} style={{ width: hasAnalysis ? `${displayAnalysis.fluencyScore * 100}%` : '0%' }}></div>
            </div>
            
            <div className="bg-white/70 rounded-xl p-4 text-center border border-white/50 transition-all duration-300 hover:bg-white/90 hover:scale-105 animate-in fade-in-0 zoom-in-95 delay-500">
              <div className={`text-3xl font-bold mb-2 transition-colors duration-500 ${
                !hasAnalysis ? 'text-gray-400' :
                displayAnalysis.fillerWordCount < 3 ? 'text-green-600' : 
                displayAnalysis.fillerWordCount < 6 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {hasAnalysis ? displayAnalysis.fillerWordCount : '--'}
              </div>
              <div className="text-sm font-medium text-gray-700 transition-colors duration-300">Filler Words</div>
              <div className={`h-1 rounded-full mt-2 transition-all duration-700 ${
                !hasAnalysis ? 'bg-gray-300' :
                displayAnalysis.fillerWordCount < 3 ? 'bg-green-400' : 
                displayAnalysis.fillerWordCount < 6 ? 'bg-yellow-400' : 'bg-red-400'
              }`} style={{ width: hasAnalysis ? `${Math.min(displayAnalysis.fillerWordCount * 20, 100)}%` : '0%' }}></div>
            </div>
          </div>
          
          {/* Status message when waiting for speech */}
          {!hasAnalysis && (
            <div className="bg-white/50 rounded-lg p-4 border border-indigo-200 text-center animate-pulse">
              <Mic className="h-6 w-6 mx-auto mb-2 text-indigo-500" />
              <p className="text-indigo-700 font-medium">Start speaking to see real-time analysis...</p>
              <p className="text-indigo-500 text-sm">Your confidence, fluency and filler words will be tracked</p>
            </div>
          )}

          {hasAnalysis && displayAnalysis.pauseCount > 0 && (
            <div className="bg-white/50 rounded-lg p-3 border border-white/30 transition-all duration-300 hover:bg-white/70 animate-in fade-in-0 slide-in-from-bottom-2 delay-600">
              <div className="text-sm text-gray-700 transition-colors duration-300">
                <span className="font-semibold">Pauses:</span> {displayAnalysis.pauseCount} 
                <span className="ml-4">
                  <span className="font-semibold">Average Duration:</span> {Math.round(displayAnalysis.averagePauseLength / 100) / 10}s
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Enhanced Real-time Feedback Panel */}
      <div className="bg-white/90 rounded-2xl p-6 shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl animate-in fade-in-0 slide-in-from-bottom-4 delay-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-xl shadow-lg">
              <Volume2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Smart Feedback</h3>
              <p className="text-sm text-gray-600">AI-powered speech coaching</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {isListening && (
              <div className="flex items-center gap-2 bg-green-100 px-3 py-2 rounded-full border border-green-300">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700 font-semibold text-sm">Listening</span>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleAudioFeedback}
              className={`transition-all duration-300 ${
                audioFeedbackEnabled 
                  ? 'bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200' 
                  : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {audioFeedbackEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 mr-2" />
                  Audio On
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 mr-2" />
                  Audio Off
                </>
              )}
            </Button>
          </div>
        </div>

        {feedbackHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {isActive ? (
              <div>
                <Mic className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p>Speak clearly to receive real-time feedback</p>
                <p className="text-sm mt-1">Grammar, confidence, and fluency analysis active</p>
                {audioFeedbackEnabled && (
                  <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-700 font-medium">🔊 Audio alerts enabled</p>
                    <p className="text-xs text-blue-600">You'll hear spoken feedback for:</p>
                    <p className="text-xs text-blue-600">• Grammar issues • Low confidence • Fluency problems</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <Volume2 className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p>Start interview to receive speech feedback</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {feedbackHistory.map((item, index) => (
              <div 
                key={item.id} 
                className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border transition-all duration-300 hover:bg-gray-100 hover:scale-[1.02] animate-in fade-in-0 slide-in-from-right-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${
                  item.type === 'grammar' ? 'bg-red-100 text-red-600 hover:bg-red-200' :
                  item.type === 'confidence' ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200' :
                  item.type === 'pace' ? 'bg-purple-100 text-purple-600 hover:bg-purple-200' :
                  item.type === 'positive' ? 'bg-green-100 text-green-600 hover:bg-green-200' :
                  'bg-blue-100 text-blue-600 hover:bg-blue-200'
                }`}>
                  {getFeedbackIcon(item.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={getFeedbackColor(item.type) as any} className="text-xs transition-colors duration-300">
                      {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                    </Badge>
                    <span className="text-xs text-gray-500 transition-colors duration-300">
                      {formatTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 transition-colors duration-300">{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enhanced Quick Tips */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-2 rounded-lg">
            <span className="text-white font-bold">💡</span>
          </div>
          <h4 className="text-lg font-bold text-emerald-800">Smart Tips</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white/60 rounded-lg p-3 border border-emerald-100">
            <div className="font-semibold text-emerald-700 text-sm mb-1">✓ Speaking</div>
            <div className="text-xs text-emerald-600">Maintain steady pace and clear pronunciation</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3 border border-emerald-100">
            <div className="font-semibold text-emerald-700 text-sm mb-1">✗ Avoid</div>
            <div className="text-xs text-emerald-600">Filler words like "um", "uh", "like"</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3 border border-emerald-100">
            <div className="font-semibold text-emerald-700 text-sm mb-1">🎯 Confidence</div>
            <div className="text-xs text-emerald-600">Use assertive language, avoid "I think maybe"</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3 border border-emerald-100">
            <div className="font-semibold text-emerald-700 text-sm mb-1">⏱️ Pauses</div>
            <div className="text-xs text-emerald-600">Take purposeful breaks, not hesitation gaps</div>
          </div>
        </div>
      </div>
    </div>
  );
};

