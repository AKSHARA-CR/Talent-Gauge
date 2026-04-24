import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { localStorageService } from '@/services/localStorageService';
import { InterviewSession as StoredSession } from '@/store/useInterviewStore';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Trophy,
  BarChart3,
  Download,
  Eye,
  Trash2,
  Filter
} from 'lucide-react';

interface InterviewSession {
  id: string;
  date: Date;
  jobRole: string;
  interviewType: string;
  duration: number; // in minutes
  overallScore: number;
  scores: {
    communication: number;
    confidence: number;
    clarity: number;
    engagement: number;
  };
  status: 'completed' | 'incomplete';
}

export const InterviewHistoryPage: React.FC = () => {
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [filterType, setFilterType] = useState<string>('all');

  // Load sessions from localStorage
  useEffect(() => {
    const loadSessions = () => {
      const storedSessions = localStorageService.getSessions();
      const reports = localStorageService.getReports();
      
      const formattedSessions: InterviewSession[] = storedSessions
        .filter(s => s.endTime) // Only show completed sessions
        .map(session => {
          const report = reports.find(r => r.sessionId === session.id);
          const durationMinutes = session.duration ? Math.floor(session.duration / 60000) : 0;
          
          // Calculate average scores from emotion and audio data
          const avgConfidence = session.emotions.length > 0
            ? session.emotions.reduce((sum, e) => sum + e.confidence, 0) / session.emotions.length
            : 0.7;
          
          const avgClarity = session.audioMetrics.length > 0
            ? Math.max(0, 1 - (session.audioMetrics.reduce((sum, a) => sum + a.fillerWords, 0) / session.audioMetrics.length / 10))
            : 0.75;
          
          const avgEngagement = session.emotions.length > 0
            ? session.emotions.reduce((sum, e) => sum + e.focus, 0) / session.emotions.length
            : 0.7;
          
          const avgCommunication = session.audioMetrics.length > 0
            ? Math.min(1, session.audioMetrics.reduce((sum, a) => sum + a.speakingRate, 0) / session.audioMetrics.length / 160)
            : 0.75;
          
          const overallScore = report?.scores.overall || Math.round((avgConfidence + avgClarity + avgEngagement + avgCommunication) * 25);
          
          return {
            id: session.id,
            date: session.startTime,
            jobRole: extractJobRoleFromQuestion(session.question),
            interviewType: extractInterviewTypeFromQuestion(session.question),
            duration: durationMinutes,
            overallScore,
            scores: {
              communication: avgCommunication * 5,
              confidence: avgConfidence * 5,
              clarity: avgClarity * 5,
              engagement: avgEngagement * 5,
            },
            status: 'completed' as const
          };
        })
        .sort((a, b) => b.date.getTime() - a.date.getTime()); // Most recent first
      
      setSessions(formattedSessions);
    };
    
    loadSessions();
    
    // Refresh every 5 seconds to catch new sessions
    const interval = setInterval(loadSessions, 5000);
    return () => clearInterval(interval);
  }, []);

  // Helper function to extract job role from question
  const extractJobRoleFromQuestion = (question: string): string => {
    if (question.includes('debug') || question.includes('scalable system')) return 'Software Engineer';
    if (question.includes('prioritize features') || question.includes('metrics')) return 'Product Manager';
    if (question.includes('analysis') || question.includes('learning')) return 'Data Scientist';
    if (question.includes('user research') || question.includes('accessibility')) return 'UX Designer';
    if (question.includes('marketing') || question.includes('ROI')) return 'Marketing Manager';
    if (question.includes('sales') || question.includes('pipeline')) return 'Sales Representative';
    return 'General Interview';
  };

  // Helper function to extract interview type from question
  const extractInterviewTypeFromQuestion = (question: string): string => {
    if (question.includes('Tell me about a time') || question.includes('Describe a situation')) return 'Behavioral';
    if (question.includes('How would you') || question.includes('Explain')) return 'Technical';
    if (question.includes('Design') || question.includes('Walk me through')) return 'Case Study';
    return 'General';
  };

  const handleDeleteSession = (sessionId: string) => {
    localStorageService.deleteSession(sessionId);
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const filteredSessions = sessions.filter(session => 
    filterType === 'all' || session.interviewType.toLowerCase() === filterType
  );

  const averageScore = sessions.length > 0 
    ? sessions.reduce((acc, session) => acc + session.overallScore, 0) / sessions.length 
    : 0;
  const totalPracticeTime = sessions.reduce((acc, session) => acc + session.duration, 0);
  const improvementTrend = sessions.length > 1 ? 
    sessions[0].overallScore - sessions[sessions.length - 1].overallScore : 0;

  const SessionCard: React.FC<{ session: InterviewSession }> = ({ session }) => (
    <Card className="p-6 hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">{session.jobRole}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{session.date.toLocaleDateString()}</span>
            <Clock className="w-4 h-4 ml-2" />
            <span>{session.duration} min</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600 mb-1">{session.overallScore}</div>
          <Badge variant={session.overallScore >= 80 ? "default" : session.overallScore >= 70 ? "secondary" : "destructive"}>
            {session.overallScore >= 80 ? 'Excellent' : session.overallScore >= 70 ? 'Good' : 'Needs Work'}
          </Badge>
        </div>
      </div>

      <div className="mb-4">
        <Badge variant="outline" className="mb-2">{session.interviewType}</Badge>
        <Progress value={session.overallScore} className="h-2" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {Object.entries(session.scores).map(([key, value]) => (
          <div key={key} className="text-center">
            <div className="text-lg font-semibold">{value.toFixed(1)}</div>
            <div className="text-xs text-gray-600 capitalize">{key}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t">
        <div className="flex gap-2">
          <Button size="sm" variant="outline">
            <Eye className="w-4 h-4 mr-1" />
            View Report
          </Button>
          <Button size="sm" variant="outline">
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
        </div>
        <Button 
          size="sm" 
          variant="ghost" 
          className="text-red-600"
          onClick={() => handleDeleteSession(session.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-6xl mx-auto">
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
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              Interview History
            </h1>
            <p className="text-muted-foreground mt-1">Track your progress and review past performance</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{averageScore.toFixed(0)}</div>
            <div className="text-sm text-gray-600">Average Score</div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{totalPracticeTime}</div>
            <div className="text-sm text-gray-600">Minutes Practiced</div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{sessions.length}</div>
            <div className="text-sm text-gray-600">Total Sessions</div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className={`text-2xl font-bold mb-1 ${improvementTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {improvementTrend >= 0 ? '+' : ''}{improvementTrend.toFixed(0)}
            </div>
            <div className="text-sm text-gray-600">Improvement</div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex items-center gap-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant={filterType === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterType('all')}
              >
                All Types
              </Button>
              <Button 
                size="sm" 
                variant={filterType === 'behavioral' ? 'default' : 'outline'}
                onClick={() => setFilterType('behavioral')}
              >
                Behavioral
              </Button>
              <Button 
                size="sm" 
                variant={filterType === 'technical' ? 'default' : 'outline'}
                onClick={() => setFilterType('technical')}
              >
                Technical
              </Button>
              <Button 
                size="sm" 
                variant={filterType === 'case study' ? 'default' : 'outline'}
                onClick={() => setFilterType('case study')}
              >
                Case Study
              </Button>
            </div>
          </div>
        </Card>

        {/* Sessions List */}
        <Tabs defaultValue="grid" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="grid">Grid View</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="grid">
            {filteredSessions.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  {sessions.length === 0 ? 'No interview sessions yet' : 'No sessions found'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {sessions.length === 0 
                    ? 'Complete an interview session to see your history and analytics here' 
                    : 'Try adjusting your filter or start a new interview session'}
                </p>
                <Link to="/">
                  <Button className="bg-gradient-brand">
                    Start Your First Interview
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSessions.map(session => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Performance Trends</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Communication</span>
                      <span className="text-sm font-medium">
                        {(sessions.reduce((acc, s) => acc + s.scores.communication, 0) / sessions.length).toFixed(1)}/5
                      </span>
                    </div>
                    <Progress value={(sessions.reduce((acc, s) => acc + s.scores.communication, 0) / sessions.length) * 20} />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Confidence</span>
                      <span className="text-sm font-medium">
                        {(sessions.reduce((acc, s) => acc + s.scores.confidence, 0) / sessions.length).toFixed(1)}/5
                      </span>
                    </div>
                    <Progress value={(sessions.reduce((acc, s) => acc + s.scores.confidence, 0) / sessions.length) * 20} />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Clarity</span>
                      <span className="text-sm font-medium">
                        {(sessions.reduce((acc, s) => acc + s.scores.clarity, 0) / sessions.length).toFixed(1)}/5
                      </span>
                    </div>
                    <Progress value={(sessions.reduce((acc, s) => acc + s.scores.clarity, 0) / sessions.length) * 20} />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Engagement</span>
                      <span className="text-sm font-medium">
                        {(sessions.reduce((acc, s) => acc + s.scores.engagement, 0) / sessions.length).toFixed(1)}/5
                      </span>
                    </div>
                    <Progress value={(sessions.reduce((acc, s) => acc + s.scores.engagement, 0) / sessions.length) * 20} />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Interview Type Distribution</h3>
                <div className="space-y-3">
                  {['Behavioral', 'Technical', 'Case Study'].map(type => {
                    const count = sessions.filter(s => s.interviewType === type).length;
                    const percentage = (count / sessions.length) * 100;
                    return (
                      <div key={type}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm">{type}</span>
                          <span className="text-sm font-medium">{count} sessions</span>
                        </div>
                        <Progress value={percentage} />
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
