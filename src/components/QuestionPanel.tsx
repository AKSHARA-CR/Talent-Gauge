import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Clock, Target, Briefcase, Users, Code, Lightbulb, ArrowRight } from 'lucide-react';
import { useInterviewStore } from '@/store/useInterviewStore';

interface QuestionPanelProps {
  question: string;
}

export const QuestionPanel = ({ question }: QuestionPanelProps) => {
  const { currentSession, nextQuestion } = useInterviewStore();
  const [timeRemaining, setTimeRemaining] = useState(240); // 4 minutes per question
  const [isTimerActive, setIsTimerActive] = useState(true);
  
  const hasNextQuestion = currentSession?.questions && 
    (currentSession.currentQuestionIndex || 0) < currentSession.questions.length - 1;

  // Reset timer when question changes
  useEffect(() => {
    setTimeRemaining(240);
    setIsTimerActive(true);
  }, [currentSession?.question, currentSession?.currentQuestionIndex]);

  useEffect(() => {
    if (!isTimerActive) return;
    
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setIsTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getInterviewTypeIcon = (type?: string) => {
    if (!type) return <MessageSquare className="w-4 h-4" />;
    if (type.toLowerCase().includes('technical')) return <Code className="w-4 h-4" />;
    if (type.toLowerCase().includes('behavioral')) return <Users className="w-4 h-4" />;
    if (type.toLowerCase().includes('case')) return <Target className="w-4 h-4" />;
    return <MessageSquare className="w-4 h-4" />;
  };

  const getInterviewTypeBadgeColor = (type?: string) => {
    if (!type) return 'bg-gray-100 text-gray-700 border-gray-200';
    if (type.toLowerCase().includes('technical')) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (type.toLowerCase().includes('behavioral')) return 'bg-purple-100 text-purple-700 border-purple-200';
    if (type.toLowerCase().includes('case')) return 'bg-green-100 text-green-700 border-green-200';
    return 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <div className="p-6">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg">
            {getInterviewTypeIcon(currentSession?.interviewType)}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Interview Question</h3>
            <p className="text-sm text-gray-600">
              {currentSession?.jobRole && currentSession?.interviewType 
                ? `${currentSession.jobRole} - ${currentSession.interviewType}`
                : 'Take your time to respond thoughtfully'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {currentSession?.interviewType && (
            <Badge className={`px-3 py-1 ${getInterviewTypeBadgeColor(currentSession.interviewType)}`}>
              {getInterviewTypeIcon(currentSession.interviewType)}
              <span className="ml-1">{currentSession.interviewType}</span>
            </Badge>
          )}
          
          <div className={`px-4 py-2 rounded-full border-2 transition-all duration-300 ${
            timeRemaining > 120 
              ? 'bg-green-50 border-green-200 text-green-700' 
              : timeRemaining > 60 
                ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <div className="flex items-center gap-2 font-mono font-bold">
              <Clock className="w-4 h-4" />
              {formatTime(timeRemaining)}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Question Display */}
      <div className="mb-8">
        <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-8 border-2 border-blue-100 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg flex-shrink-0">
              Q
            </div>
            <div className="flex-1">
              <p className="text-gray-800 text-xl leading-relaxed font-medium">
                {question}
              </p>
              {currentSession?.jobRole && (
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Briefcase className="w-4 h-4" />
                    <span className="font-semibold">Role:</span>
                    <span>{currentSession.jobRole}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tips section */}
      <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <Lightbulb className="w-4 h-4" />
          Pro Tips for This Question
        </h4>
        <ul className="space-y-2 text-sm text-blue-800">
          {currentSession?.interviewType?.toLowerCase().includes('behavioral') ? (
            <>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Use the STAR method: Situation, Task, Action, Result</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Be specific with examples from your experience</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Quantify your achievements when possible</span>
              </li>
            </>
          ) : currentSession?.interviewType?.toLowerCase().includes('technical') ? (
            <>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Explain your thought process clearly</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Mention specific technologies and frameworks you'd use</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Consider scalability, performance, and best practices</span>
              </li>
            </>
          ) : (
            <>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Structure your answer logically</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Provide concrete examples and data when possible</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Take your time to think before answering</span>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Next Question Button */}
      {hasNextQuestion && (
        <div className="mt-6 flex justify-end">
          <Button 
            onClick={nextQuestion}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
            size="lg"
          >
            Next Question
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
};