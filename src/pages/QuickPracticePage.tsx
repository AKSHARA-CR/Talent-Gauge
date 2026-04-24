import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QuickPracticeMode } from '@/components/QuickPracticeMode';
import { ArrowLeft, Zap, Trophy, Target, Clock } from 'lucide-react';

export const QuickPracticePage: React.FC = () => {
  const [isCompleted, setIsCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const handleComplete = (score: number) => {
    setFinalScore(score);
    setIsCompleted(true);
  };

  const handleRestart = () => {
    setIsCompleted(false);
    setFinalScore(0);
  };

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/">
            <Button variant="ghost" size="sm" className="hover:bg-white/50">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              Quick Practice Mode
            </h1>
            <p className="text-muted-foreground mt-1">Rapid-fire interview questions for daily practice</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">5</div>
            <div className="text-sm text-gray-600">Questions</div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">~8</div>
            <div className="text-sm text-gray-600">Minutes</div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {isCompleted ? finalScore : '--'}
            </div>
            <div className="text-sm text-gray-600">Your Score</div>
          </Card>
        </div>

        {/* Instructions */}
        {!isCompleted && (
          <Card className="p-6 mb-8 bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">📝 How It Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">1.</span>
                <span>Answer 5 common interview questions</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">2.</span>
                <span>Each question has a time limit</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">3.</span>
                <span>Practice speaking clearly and concisely</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">4.</span>
                <span>Get instant feedback and tips</span>
              </div>
            </div>
          </Card>
        )}

        {/* Quick Practice Component */}
        <QuickPracticeMode onComplete={handleComplete} />

        {/* Additional Practice Options */}
        {isCompleted && (
          <div className="mt-8 space-y-4">
            <Card className="p-6 text-center">
              <h3 className="text-xl font-semibold mb-3">Want More Practice?</h3>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={handleRestart} variant="outline">
                  <Zap className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Link to="/">
                  <Button>
                    <Target className="w-4 h-4 mr-2" />
                    Full Interview Session
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button variant="outline">
                    <Trophy className="w-4 h-4 mr-2" />
                    Take Courses
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
