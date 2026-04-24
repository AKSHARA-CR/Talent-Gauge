import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCourseById } from '../data/mockCourses';
import { Course, Module, Lesson } from '../types/course';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  ArrowRight,
  Play, 
  Pause,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Video,
  FileText,
  HelpCircle,
  PenTool,
  BookOpen,
  Clock,
  RotateCcw,
  Volume2
} from 'lucide-react';
import { YouTubePlayer } from '@/components/YouTubePlayer';

export const LessonViewerPage: React.FC = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const course = courseId ? getCourseById(courseId) : null;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (!course || !lessonId) {
    return (
      <div className="min-h-screen bg-gradient-bg p-4 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Content Not Found</h2>
          <p className="text-gray-600 mb-4">The lesson you're looking for doesn't exist.</p>
          <Link to="/courses">
            <Button>Back to Courses</Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Find current lesson
  let currentLesson: Lesson | null = null;
  let currentModule: Module | null = null;
  let allLessons: (Lesson & { moduleId: string })[] = [];

  // Build flat list of all lessons with module info
  course.modules.forEach(module => {
    module.lessons.forEach(lesson => {
      allLessons.push({ ...lesson, moduleId: module.id });
      if (lesson.id === lessonId) {
        currentLesson = lesson;
        currentModule = module;
      }
    });
  });

  const currentIndex = allLessons.findIndex(lesson => lesson.id === lessonId);
  const previousLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  if (!currentLesson || !currentModule) {
    return (
      <div className="min-h-screen bg-gradient-bg p-4 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Lesson Not Found</h2>
          <Link to={`/courses/${courseId}`}>
            <Button>Back to Course</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const getLessonIcon = (type: Lesson['type']) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'reading':
        return <FileText className="w-4 h-4" />;
      case 'quiz':
        return <HelpCircle className="w-4 h-4" />;
      case 'assignment':
        return <PenTool className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  const VideoPlayer = () => {
    // Check if lesson has YouTube URL
    if (currentLesson.youtubeUrl) {
      return (
        <YouTubePlayer
          youtubeUrl={currentLesson.youtubeUrl}
          title={currentLesson.title}
          duration={currentLesson.duration}
          onComplete={() => {
            // Mark lesson as completed
            currentLesson.isCompleted = true;
          }}
        />
      );
    }

    // Fallback to regular video player
    return (
      <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
            </div>
            <h3 className="text-xl font-semibold mb-2">{currentLesson.title}</h3>
            <p className="text-white/80">Video content would play here</p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="flex items-center gap-4">
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-white hover:bg-white/20"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <div className="flex-1">
              <Progress value={(currentTime / (currentLesson.duration * 60)) * 100} className="h-1" />
            </div>
            <span className="text-sm text-white">
              {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')} / {currentLesson.duration}:00
            </span>
            <Button size="sm" variant="ghost" className="text-white hover:bg-white/20">
              <Volume2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const ReadingContent = () => (
    <Card className="p-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">{currentLesson.title}</h2>
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-700 leading-relaxed mb-4">
            This is where the reading content would appear. Lorem ipsum dolor sit amet, consectetur adipiscing elit. 
            Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. 
            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
          </p>
          <h3 className="text-xl font-semibold mt-8 mb-4">Key Takeaways</h3>
          <ul className="list-disc pl-6 text-gray-700">
            <li>Important concept #1</li>
            <li>Key learning point #2</li>
            <li>Essential knowledge #3</li>
          </ul>
        </div>
      </div>
    </Card>
  );

  const QuizContent = () => (
    <Card className="p-8">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">{currentLesson.title}</h2>
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Question 1 of 3</h3>
            <p className="text-gray-700 mb-4">
              What is the most important factor in effective interview communication?
            </p>
            <div className="space-y-2">
              {['Confidence', 'Clarity', 'Preparation', 'All of the above'].map((option, index) => (
                <label key={index} className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="radio" name="question1" value={option} />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  const AssignmentContent = () => (
    <Card className="p-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">{currentLesson.title}</h2>
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Assignment Instructions</h3>
            <p className="text-gray-700 mb-4">
              Record a 2-minute video of yourself answering the question "Tell me about yourself" 
              and upload it for review. Focus on clarity, confidence, and structure.
            </p>
          </div>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <PenTool className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-semibold mb-2">Upload Your Assignment</h4>
            <p className="text-gray-600 mb-4">Drag and drop your video file here, or click to browse</p>
            <Button>Choose File</Button>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderLessonContent = () => {
    switch (currentLesson.type) {
      case 'video':
        return <VideoPlayer />;
      case 'reading':
        return <ReadingContent />;
      case 'quiz':
        return <QuizContent />;
      case 'assignment':
        return <AssignmentContent />;
      default:
        return <ReadingContent />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className={`${sidebarCollapsed ? 'w-16' : 'w-80'} bg-white border-r transition-all duration-300 flex-shrink-0`}>
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <div>
                  <Link to={`/courses/${courseId}`} className="text-sm text-blue-600 hover:underline">
                    ← Back to Course
                  </Link>
                  <h3 className="font-semibold text-lg mt-1 truncate">{course.title}</h3>
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {!sidebarCollapsed && (
            <div className="overflow-y-auto h-[calc(100vh-80px)]">
              <div className="p-4">
                <div className="text-sm text-gray-600 mb-4">
                  Lesson {currentIndex + 1} of {allLessons.length}
                </div>
                
                {course.modules.map((module, moduleIndex) => (
                  <div key={module.id} className="mb-6">
                    <h4 className="font-semibold text-sm text-gray-900 mb-3">
                      Module {moduleIndex + 1}: {module.title}
                    </h4>
                    <div className="space-y-1">
                      {module.lessons.map((lesson, lessonIndex) => (
                        <Link
                          key={lesson.id}
                          to={`/courses/${courseId}/lesson/${lesson.id}`}
                          className={`flex items-center gap-3 p-3 rounded-lg text-sm transition-colors ${
                            lesson.id === lessonId 
                              ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {lesson.isCompleted ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              getLessonIcon(lesson.type)
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{lesson.title}</div>
                            <div className="text-xs text-gray-500">{lesson.duration} min</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Top Navigation */}
          <div className="bg-white border-b p-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold">{currentLesson.title}</h1>
                <p className="text-sm text-gray-600">{currentModule.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="capitalize">
                  {currentLesson.type}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{currentLesson.duration} min</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lesson Content */}
          <div className="flex-1 p-6">
            {renderLessonContent()}
          </div>

          {/* Bottom Navigation */}
          <div className="bg-white border-t p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {previousLesson && (
                  <Link to={`/courses/${courseId}/lesson/${previousLesson.id}`}>
                    <Button variant="outline">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>
                  </Link>
                )}
              </div>
              
              <div className="flex items-center gap-4">
                <Button variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restart Lesson
                </Button>
                
                {!currentLesson.isCompleted && (
                  <Button 
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      // Mark lesson as completed
                      currentLesson.isCompleted = true;
                    }}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark Complete
                  </Button>
                )}
                
                {nextLesson && (
                  <Link to={`/courses/${courseId}/lesson/${nextLesson.id}`}>
                    <Button>
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
