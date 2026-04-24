import { useEffect, useState, useRef } from 'react';
import { useInterviewStore } from '@/store/useInterviewStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, CheckCircle2, Info, Lightbulb } from 'lucide-react';
import answerEvaluationService from '@/services/answerEvaluationService';

// Removed static feedback messages - now using intelligent answer evaluation

export const FeedbackPanel = () => {
  const { feedbackItems, addFeedback, isDemoMode, isRecording, currentSession, liveTranscript, faceDetected } = useInterviewStore();
  const lastEvaluationRef = useRef<string>('');
  const evaluationCountRef = useRef(0);
  
  // Reset evaluation state when a new session starts
  useEffect(() => {
    if (currentSession) {
      lastEvaluationRef.current = '';
      evaluationCountRef.current = 0;
    }
  }, [currentSession?.id]);

  // CRITICAL FIX: Intelligent answer evaluation based on actual response quality
  // This replaces random feedback with accurate assessment
  useEffect(() => {
    if (!isRecording || !currentSession) return;
    
    const evaluate = () => {
      // Note: VideoPreview already blocks emotion updates when no face detected
      // We allow feedback to continue based on transcript analysis
      // This prevents feedback from stopping during temporary face detection issues
      const { currentAudio, liveTranscript } = useInterviewStore.getState();
      const recentMessages = feedbackItems.slice(0, 5).map(f => f.message);
      
      // Only evaluate if we have enough transcript (at least 15 words for initial feedback)
      const wordCount = liveTranscript.split(/\s+/).filter(w => w.length > 0).length;
      
      if (wordCount < 10) {
        // Too early to evaluate - just give encouragement once
        if (evaluationCountRef.current === 0) {
          addFeedback({
            type: 'info',
            message: '🎤 Start answering with specific details and concrete examples.',
            severity: 1
          });
          evaluationCountRef.current++;
        }
        return;
      }
      
      // Evaluate answer quality using AI service
      const evaluation = answerEvaluationService.evaluateAnswer(liveTranscript, {
        question: currentSession.question,
        interviewType: currentSession.interviewType,
        jobRole: currentSession.jobRole
      });
      
      // FIX: Use word count-based deduplication instead of substring hash
      // This ensures feedback changes as the answer evolves
      const wordCountHash = Math.floor(wordCount / 20) * 20; // Group by 20-word chunks
      const currentHash = `${wordCountHash}-${evaluation.qualityScore.toFixed(1)}`;
      
      if (currentHash === lastEvaluationRef.current && evaluationCountRef.current > 2) {
        return; // Same evaluation range, skip duplicate
      }
      lastEvaluationRef.current = currentHash;
      
      // Provide feedback based on evaluation scores
      let feedbackToAdd: { type: 'success' | 'warning' | 'info', message: string, severity: number } | null = null;
      
      // Priority 1: Critical issues (relevance, completeness)
      if (evaluation.relevanceScore < 0.5 && wordCount > 30) {
        if (!recentMessages.some(m => m.includes('not addressing') || m.includes('off-topic'))) {
          feedbackToAdd = {
            type: 'warning',
            message: '⚠️ Your answer may not be directly addressing the question. Re-focus on what was asked.',
            severity: 2
          };
        }
      } else if (evaluation.specificityScore < 0.4 && wordCount > 40) {
        if (!recentMessages.some(m => m.includes('specific') || m.includes('examples'))) {
          feedbackToAdd = {
            type: 'warning',
            message: '⚠️ Add specific examples, numbers, or concrete details to strengthen your answer.',
            severity: 2
          };
        }
      }
      
      // Priority 2: Quality issues
      if (!feedbackToAdd && evaluation.completenessScore < 0.5 && wordCount > 50) {
        if (!recentMessages.some(m => m.includes('STAR') || m.includes('complete'))) {
          if (currentSession.interviewType?.toLowerCase().includes('behavioral')) {
            feedbackToAdd = {
              type: 'info',
              message: 'Use the STAR method: Situation, Task, Action, Result to make your answer more complete.',
              severity: 1
            };
          } else {
            feedbackToAdd = {
              type: 'info',
              message: 'Provide a more complete answer with problem, solution, and results.',
              severity: 1
            };
          }
        }
      }
      
      // Priority 3: Technical depth (for technical questions)
      if (!feedbackToAdd && currentSession.interviewType?.toLowerCase().includes('technical')) {
        if (evaluation.technicalAccuracy < 0.4 && wordCount > 50) {
          if (!recentMessages.some(m => m.includes('technical') || m.includes('depth'))) {
            feedbackToAdd = {
              type: 'warning',
              message: '⚠️ Add more technical depth - mention specific technologies, frameworks, or methodologies.',
              severity: 2
            };
          }
        }
      }
      
      // Priority 4: Speech quality issues
      if (!feedbackToAdd && currentAudio.fillerWords > 5) {
        if (!recentMessages.some(m => m.includes('filler'))) {
          feedbackToAdd = {
            type: 'warning',
            message: `Try to reduce filler words (${currentAudio.fillerWords} detected). Pause instead of saying "um" or "uh".`,
            severity: 2
          };
        }
      }
      
      // Priority 5: Positive reinforcement for good answers
      if (!feedbackToAdd && evaluation.qualityScore >= 0.7 && evaluation.relevanceScore >= 0.7) {
        if (!recentMessages.some(m => m.includes('Excellent') || m.includes('Strong answer'))) {
          const strengths = evaluation.strengths[0] || 'Well-structured and relevant answer';
          feedbackToAdd = {
            type: 'success',
            message: `✓ Excellent! ${strengths}`,
            severity: 1
          };
        }
      } else if (!feedbackToAdd && evaluation.qualityScore >= 0.5) {
        if (!recentMessages.some(m => m.includes('Good') || m.includes('solid'))) {
          feedbackToAdd = {
            type: 'success',
            message: '✓ Good answer overall. Keep providing relevant details.',
            severity: 1
          };
        }
      }
      
      // Add feedback if we have something valuable to say
      if (feedbackToAdd) {
        addFeedback(feedbackToAdd);
        evaluationCountRef.current++;
      }
    };

    // Run one immediate evaluation for instant feedback
    evaluate();

    const interval = setInterval(evaluate, 5000); // Evaluate every 5 seconds

    return () => clearInterval(interval);
  }, [feedbackItems, addFeedback, isRecording, isDemoMode, currentSession, liveTranscript, faceDetected]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'info':
        return <Info className="w-4 h-4 text-primary" />;
      default:
        return <Lightbulb className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'success':
        return 'default';
      case 'warning':
        return 'secondary';
      case 'info':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <Card className="p-4 bg-card/50 backdrop-blur border-border/50 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          Real-time Feedback
        </h3>
        
        {feedbackItems.length > 0 && (
          <Badge variant="outline" className="text-xs">
            {feedbackItems.length} insights
          </Badge>
        )}
      </div>

      <ScrollArea className="h-96">
        <div className="space-y-3">
          {feedbackItems.length === 0 ? (
            <div className="text-center py-8">
              <Lightbulb className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {isRecording 
                  ? "Analyzing your performance..."
                  : "Start your interview to receive real-time feedback"
                }
              </p>
            </div>
          ) : (
            feedbackItems.map((feedback) => (
              <div
                key={feedback.id}
                className="bg-muted/30 rounded-lg p-3 animate-slide-up border border-border/30"
              >
                <div className="flex items-start gap-3">
                  {getIcon(feedback.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground font-medium leading-relaxed">
                      {feedback.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <Badge variant={getBadgeVariant(feedback.type)} className="text-xs">
                        {feedback.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatTimeAgo(feedback.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="mt-4 pt-4 border-t border-border/50">
        <div className="text-xs text-muted-foreground text-center">
          AI-powered feedback • Privacy-first analysis
        </div>
      </div>
    </Card>
  );
};