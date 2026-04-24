import { useEffect, useRef, useState } from 'react';
import { useInterviewStore } from '@/store/useInterviewStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Mic, MicOff, Volume2, AlertCircle, RefreshCw } from 'lucide-react';
import speechAnalysisService from '@/services/speechAnalysisService';

const sampleSentences = [
  "Well, I think my greatest strength is my ability to work collaboratively with teams.",
  "I have experience leading projects and ensuring deadlines are met.",
  "In my previous role, I implemented a new system that improved efficiency by thirty percent.",
  "I'm always eager to learn new technologies and stay updated with industry trends.",
  "Communication is key in any role, and I pride myself on being clear and concise.",
  "I believe my problem-solving skills set me apart from other candidates.",
  "When faced with challenges, I like to break them down into manageable steps.",
  "I'm passionate about continuous improvement and finding better ways to do things.",
];

export const LiveTranscript = () => {
  const { liveTranscript, updateTranscript, isDemoMode, isRecording, currentAudio, updateAudio } = useInterviewStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentSentenceRef = useRef(0);
  const wordIndexRef = useRef(0);
  const recognitionRef = useRef<any>(null);
  const interimRef = useRef('');
  const [, forceRender] = useState(0 as number);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const latestTranscriptRef = useRef(liveTranscript);
  const [micError, setMicError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [restartAttempts, setRestartAttempts] = useState<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isManualStopRef = useRef<boolean>(false);

  // Count filler words in transcript
  const countFillerWords = (text: string) => {
    const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'basically', 'actually'];
    const lowerText = text.toLowerCase();
    let count = 0;
    fillerWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const matches = lowerText.match(regex);
      if (matches) count += matches.length;
    });
    return count;
  };

  useEffect(() => {
    latestTranscriptRef.current = liveTranscript;
    
    // Update metrics when transcript changes
    if (liveTranscript && isRecording) {
      const fillerCount = countFillerWords(liveTranscript);
      const speakingRate = speechAnalysisService.getAverageSpeakingRate();
      
      updateAudio({
        ...currentAudio,
        fillerWords: fillerCount,
        speakingRate: speakingRate > 0 ? speakingRate : currentAudio.speakingRate,
      });
    }
  }, [liveTranscript, isRecording]);

  // Start speech analysis service when recording begins
  useEffect(() => {
    if (isRecording && !isDemoMode) {
      speechAnalysisService.startAnalysis();
    } else if (!isRecording) {
      speechAnalysisService.stopAnalysis();
    }
  }, [isRecording, isDemoMode]);

  // Simulate live transcription in demo mode
  useEffect(() => {
    if (!isDemoMode || !isRecording) return;
    
  const interval = setInterval(() => {
      const currentSentence = sampleSentences[currentSentenceRef.current];
      const words = currentSentence.split(' ');
      
      if (wordIndexRef.current < words.length) {
        const newWord = words[wordIndexRef.current];
        updateTranscript(liveTranscript + (liveTranscript ? ' ' : '') + newWord);
        wordIndexRef.current++;
      } else {
        // Move to next sentence
        currentSentenceRef.current = (currentSentenceRef.current + 1) % sampleSentences.length;
        wordIndexRef.current = 0;
        updateTranscript(liveTranscript + '. ');
    // Feed the full sentence into the analysis service
    speechAnalysisService.ingestTranscript(currentSentence, { confidence: 0.85, isFinal: true });
        
        // Small pause between sentences
        setTimeout(() => {}, 1000);
      }
    }, 300 + Math.random() * 400); // Vary typing speed

    return () => clearInterval(interval);
  }, [liveTranscript, updateTranscript, isDemoMode, isRecording]);

  // Audio level monitoring for visual feedback
  useEffect(() => {
    if (isDemoMode || !isRecording) {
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
  }, [isRecording, isDemoMode]);

  // Enhanced speech recognition with better error handling
  useEffect(() => {
    if (isDemoMode) return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Web Speech API not available in this browser.');
      setSpeechSupported(false);
      setMicError('Speech recognition is not supported. Please use Chrome, Edge, or Safari.');
      return;
    } else if (!speechSupported) {
      setSpeechSupported(true);
    }

    if (isRecording && !recognitionRef.current) {
      const startRecognition = async () => {
        try {
          // Request microphone permission and test it
          const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true 
            } 
          });
          
          // Keep the stream open for recognition
          setMicError(null);
          setIsListening(true);

          const recognition = new SpeechRecognition();
          
          // Optimized recognition settings for instant response and accuracy
          recognition.lang = 'en-US';
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.maxAlternatives = 1; // Single alternative for faster processing
          
          // These properties help reduce latency (when supported)
          if ('interimResults' in recognition) {
            (recognition as any).interimResults = true;
          }
          if ('continuous' in recognition) {
            (recognition as any).continuous = true;
          }
          
          let restartTimeout: NodeJS.Timeout;
          let finalTranscriptBuffer = '';
          let lastResultTime = Date.now();
          isManualStopRef.current = false;

          recognition.onstart = () => {
            console.log('Speech recognition started');
            setIsListening(true);
            setRestartAttempts(0);
          };

          recognition.onresult = (event: any) => {
            lastResultTime = Date.now(); // Track activity
            let finalText = '';
            let interimText = '';
            
            // Process only NEW results starting from resultIndex to avoid duplication
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const result = event.results[i];
              const transcript = result[0].transcript;
              const confidence = result[0].confidence || 0.7;
              
              if (result.isFinal) {
                // Accept final results with lower confidence threshold for speed
                if (confidence > 0.2) {
                  finalText += transcript + ' ';
                  
                  // Feed to analysis service
                  speechAnalysisService.ingestTranscript(transcript, { 
                    confidence, 
                    isFinal: true 
                  });
                }
              } else {
                // Show interim results immediately
                interimText += transcript + ' ';
              }
            }
            
            // Update interim text immediately for instant feedback
            if (interimText.trim()) {
              interimRef.current = interimText.trim();
              forceRender(x => x + 1);
            } else if (finalText.trim()) {
              // Clear interim when we get final text
              interimRef.current = '';
            }
            
            // Update final transcript
            if (finalText.trim()) {
              const cleanedText = finalText.trim();
              const newTranscript = (latestTranscriptRef.current + ' ' + cleanedText).trim();
              updateTranscript(newTranscript);
              forceRender(x => x + 1);
            }
          };

          recognition.onerror = (e: any) => {
            console.warn('Speech recognition error:', e.error, e);
            
            const errorMessages: Record<string, string> = {
              'no-speech': 'No speech detected. Listening continues...',
              'audio-capture': 'Microphone not detected. Please check your audio settings.',
              'not-allowed': 'Microphone permission denied. Please allow access in browser settings.',
              'network': 'Network error. Speech recognition requires internet connection.',
              'aborted': 'Speech recognition was aborted.',
              'service-not-allowed': 'Speech recognition service not available.'
            };
            
            if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
              setMicError(errorMessages[e.error] || 'Speech recognition error. Please check permissions.');
              setIsListening(false);
              isManualStopRef.current = true;
              return;
            }
            
            // For 'no-speech', just continue - don't show error
            if (e.error === 'no-speech') {
              console.log('No speech detected, continuing to listen...');
              return; // Will auto-restart via onend
            }
            
            // For other recoverable errors, restart immediately
            const recoverable = ['audio-capture', 'network', 'aborted'];
            if (isRecording && recoverable.includes(e.error)) {
              console.log(`Recoverable error ${e.error}, restarting...`);
              setTimeout(() => {
                if (recognitionRef.current && isRecording && !isManualStopRef.current) {
                  try {
                    recognitionRef.current.start();
                  } catch (err) {
                    console.warn('Failed to restart after error:', err);
                  }
                }
              }, 100);
            }
          };

          recognition.onend = () => {
            console.log('Speech recognition ended');
            setIsListening(false);
            
            // Always auto-restart if we're still recording and not manually stopped
            if (isRecording && !isManualStopRef.current) {
              console.log('Auto-restarting recognition...');
              // Immediate restart with no delay
              setTimeout(() => {
                try {
                  if (recognitionRef.current && isRecording && !isManualStopRef.current) {
                    recognitionRef.current.start();
                    setIsListening(true);
                    console.log('Recognition restarted successfully');
                  }
                } catch (err) {
                  console.warn('Failed to restart recognition:', err);
                  // Try again after a short delay
                  setTimeout(() => {
                    try {
                      if (recognitionRef.current && isRecording && !isManualStopRef.current) {
                        recognitionRef.current.start();
                      }
                    } catch (err2) {
                      console.error('Second restart attempt failed:', err2);
                      setRestartAttempts(prev => {
                        const newAttempts = prev + 1;
                        if (newAttempts >= 10) {
                          setMicError('Speech recognition stopped. Click the refresh button to restart.');
                        }
                        return newAttempts;
                      });
                    }
                  }, 500);
                }
              }, 0); // Immediate restart
            }
          };

          recognitionRef.current = recognition;
          
          try {
            recognition.start();
          } catch (err) {
            console.warn('Failed to start recognition:', err);
            setMicError('Failed to start speech recognition. Please try again.');
          }
          
        } catch (error) {
          console.error('Microphone access error:', error);
          setMicError('Microphone access denied. Please allow microphone permissions in your browser settings.');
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
      interimRef.current = '';
      setIsListening(false);
      setRestartAttempts(0);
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
  }, [isRecording, isDemoMode, speechSupported]);

  // Manual restart function
  const handleManualRestart = () => {
    setRestartAttempts(0);
    setMicError(null);
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Error stopping for restart:', err);
      }
      
      setTimeout(() => {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.start();
            setIsListening(true);
            console.log('Manual restart successful');
          } catch (err) {
            console.warn('Error restarting:', err);
          }
        }
      }, 300);
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [liveTranscript]);

  const highlightFillerWords = (text: string) => {
    const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'basically', 'actually'];
    let highlightedText = text;
    
    fillerWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      highlightedText = highlightedText.replace(
        regex,
        `<span class="bg-warning/30 text-warning-foreground px-1 rounded">${word}</span>`
      );
    });
    
    return highlightedText;
  };

  return (
    <Card className="p-4 bg-card/50 backdrop-blur border-border/50 transition-all duration-300 hover:shadow-lg">
      <div className="flex items-center justify-between mb-4 animate-in fade-in-0 slide-in-from-top-2 duration-500">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2 transition-colors duration-300">
          {isRecording ? (
            <Mic className="w-5 h-5 text-destructive animate-pulse transition-colors duration-300" />
          ) : (
            <MicOff className="w-5 h-5 text-muted-foreground transition-colors duration-300" />
          )}
          Live Transcript
        </h3>
        
        <div className="flex items-center gap-2">
          {!isDemoMode && isRecording && (
            <>
              {/* Audio level indicator */}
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
              
              {/* Listening status */}
              <div className="flex items-center gap-1 animate-in fade-in-0 slide-in-from-right-2 duration-300">
                <div className={`w-2 h-2 rounded-full ${
                  isListening ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'
                }`}></div>
                <span className="text-xs text-muted-foreground transition-colors duration-300">
                  {isListening ? 'Listening' : 'Connecting...'}
                </span>
              </div>

              {/* Manual restart button */}
              <Button
                size="sm"
                variant="ghost"
                onClick={handleManualRestart}
                className="h-7 px-2"
                title="Restart speech recognition"
              >
                <RefreshCw className="w-3 h-3" />
              </Button>
            </>
          )}
          
          {isDemoMode && isRecording && (
            <div className="flex items-center gap-1 animate-in fade-in-0 slide-in-from-right-2 duration-300">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-muted-foreground transition-colors duration-300">Demo Mode</span>
            </div>
          )}
        </div>
      </div>

      <ScrollArea className="h-64 transition-all duration-300" ref={scrollRef}>
        <div className="space-y-3">
          {!speechSupported && !isDemoMode && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3 flex items-start gap-2 animate-in fade-in-0 slide-in-from-top-2 duration-500">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">Speech recognition not supported</p>
                <p className="text-xs mt-1">Please use Chrome, Edge, or Safari browser with microphone access enabled.</p>
              </div>
            </div>
          )}
          {micError && !isDemoMode && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3 flex items-start gap-2 animate-in fade-in-0 slide-in-from-top-2 duration-500">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">Microphone Error</p>
                <p className="text-xs mt-1">{micError}</p>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="mt-2 h-7"
                  onClick={handleManualRestart}
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Try Again
                </Button>
              </div>
            </div>
          )}
          {liveTranscript ? (
            <div className="space-y-2">
              <div 
                className="text-foreground leading-relaxed animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
                dangerouslySetInnerHTML={{ 
                  __html: highlightFillerWords(liveTranscript) 
                }}
              />
            </div>
          ) : (
            <div className="text-muted-foreground italic text-center py-8">
              {isRecording ? (
                <div className="space-y-3 animate-in fade-in-0 zoom-in-95 duration-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <p className="text-green-700 font-medium">🎤 Listening... Start speaking!</p>
                  <p className="text-xs text-gray-500">Your words will appear instantly as you speak</p>
                </div>
              ) : (
                <p className="opacity-70">Start speaking to see live transcription</p>
              )}
            </div>
          )}

          {/* Interim text display - Shows words as you speak */}
          {!isDemoMode && isRecording && interimRef.current && (
            <div className="mt-2 p-3 bg-blue-50 border-l-4 border-blue-400 rounded animate-in fade-in-0 duration-100">
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mt-2"></div>
                <p className="text-blue-900 font-medium italic">
                  {interimRef.current}
                </p>
              </div>
            </div>
          )}
          
          {/* Typing indicator */}
          {isRecording && liveTranscript && (
            <div className="flex items-center gap-1 animate-in fade-in-0 duration-300">
              <div className="w-1 h-4 bg-primary animate-pulse transition-colors duration-300"></div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="mt-4 pt-4 border-t border-border/50 transition-all duration-300 animate-in fade-in-0 slide-in-from-bottom-2 duration-700">
        <div className="flex justify-between items-center text-xs text-muted-foreground transition-colors duration-300">
          <span className="transition-all duration-300 hover:text-foreground">
            Words: {liveTranscript.split(' ').filter(w => w.length > 0).length}
          </span>
          <div className="flex items-center gap-3">
            {!isDemoMode && restartAttempts > 0 && (
              <span className="text-yellow-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Reconnecting... ({restartAttempts}/10)
              </span>
            )}
            <span className="transition-all duration-300 hover:text-foreground">
              Filler words highlighted in orange
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};