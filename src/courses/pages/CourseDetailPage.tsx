import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCourseById } from '../data/mockCourses';
import { Course, Module, Lesson } from '../types/course';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  Play, 
  Clock, 
  Users, 
  Star, 
  Award, 
  BookOpen, 
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Video,
  FileText,
  HelpCircle,
  PenTool,
  Download,
  Share2,
  Heart,
  MessageSquare,
  Youtube
} from 'lucide-react';

export const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const course = courseId ? getCourseById(courseId) : null;
  const [expandedModules, setExpandedModules] = useState<{ [key: string]: boolean }>({});
  const [activeTab, setActiveTab] = useState('overview');
  const [isEnrolled, setIsEnrolled] = useState(course?.isEnrolled || false);

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-bg p-4 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Course Not Found</h2>
          <p className="text-gray-600 mb-4">The course you're looking for doesn't exist.</p>
          <Link to="/courses">
            <Button>Back to Courses</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const getLessonIcon = (lesson: Lesson) => {
    // Show YouTube icon for video lessons with YouTube URLs
    if (lesson.type === 'video' && lesson.youtubeUrl) {
      return <Youtube className="w-4 h-4 text-red-600" />;
    }
    
    switch (lesson.type) {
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

  const totalLessons = course.modules.reduce((acc, module) => acc + module.lessons.length, 0);
  const completedLessons = course.modules.reduce((acc, module) => 
    acc + module.lessons.filter(lesson => lesson.isCompleted).length, 0
  );

  // Get first lesson's YouTube URL for direct enrollment
  const getFirstLessonUrl = () => {
    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        if (lesson.youtubeUrl) {
          return lesson.youtubeUrl;
        }
      }
    }
    return null;
  };

  const handleEnrollNow = () => {
    const youtubeUrl = getFirstLessonUrl();
    if (youtubeUrl) {
      setIsEnrolled(true);
      // Open YouTube video in new tab
      window.open(youtubeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/courses">
            <Button variant="ghost" size="sm" className="hover:bg-white/50">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Hero */}
            <Card className="overflow-hidden mb-8">
              <div className="relative">
                <img 
                  src={course.thumbnail} 
                  alt={course.title}
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Button size="lg" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                    <Play className="w-6 h-6 mr-2" />
                    Preview Course
                  </Button>
                </div>
                <div className="absolute top-4 left-4">
                  <Badge className={isEnrolled ? "bg-green-600" : "bg-blue-600"}>
                    {isEnrolled ? 'Enrolled' : 'Available'}
                  </Badge>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary">{course.category}</Badge>
                  <Badge variant="outline">{course.level}</Badge>
                </div>
                
                <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
                <p className="text-xl text-gray-600 mb-4">{course.subtitle}</p>
                
                <div className="flex items-center gap-6 text-sm text-gray-600 mb-6">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{course.rating}</span>
                    <span>({course.studentsEnrolled.toLocaleString()} students)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{totalLessons} lessons</span>
                  </div>
                </div>

                {isEnrolled && course.progress > 0 && (
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Course Progress</span>
                      <span className="text-sm text-gray-600">{completedLessons}/{totalLessons} lessons completed</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>
                )}

              </div>
            </Card>

            {/* Course Content Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="instructor">Instructor</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">About This Course</h3>
                  <p className="text-gray-700 mb-6 leading-relaxed">{course.description}</p>
                  
                  <h4 className="text-lg font-semibold mb-3">What You'll Learn</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
                    {course.skills.map((skill, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span className="text-sm">{skill}</span>
                      </div>
                    ))}
                  </div>
                  
                  {course.certificate && (
                    <Alert className="border-green-200 bg-green-50">
                      <Award className="w-4 h-4" />
                      <AlertDescription>
                        Earn a verified certificate upon completion of this course.
                      </AlertDescription>
                    </Alert>
                  )}
                </Card>
              </TabsContent>

              <TabsContent value="curriculum" className="mt-6">
                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Course Curriculum</h3>
                  <p className="text-gray-600 mb-6">
                    {course.modules.length} modules • {totalLessons} lessons • {course.duration} total length
                  </p>
                  
                  <div className="space-y-4">
                    {course.modules.map((module, index) => (
                      <div key={module.id} className="border rounded-lg">
                        <Collapsible 
                          open={expandedModules[module.id]} 
                          onOpenChange={() => toggleModule(module.id)}
                        >
                          <CollapsibleTrigger className="w-full p-4 text-left hover:bg-gray-50 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {expandedModules[module.id] ? 
                                  <ChevronDown className="w-5 h-5" /> : 
                                  <ChevronRight className="w-5 h-5" />
                                }
                                <div>
                                  <h4 className="font-semibold">Module {index + 1}: {module.title}</h4>
                                  <p className="text-sm text-gray-600">{module.description}</p>
                                </div>
                              </div>
                              <div className="text-right text-sm text-gray-600">
                                <div>{module.lessons.length} lessons</div>
                                <div>{module.estimatedTime}h</div>
                              </div>
                            </div>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="border-t">
                              {module.lessons.map((lesson, lessonIndex) => (
                                <div key={lesson.id} className="flex items-center gap-3 p-4 border-b last:border-b-0 hover:bg-gray-50">
                                  <div className="flex items-center gap-2 text-gray-500">
                                    {lesson.isCompleted ? (
                                      <CheckCircle className="w-4 h-4 text-green-600" />
                                    ) : (
                                      getLessonIcon(lesson)
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <div className="font-medium">{lesson.title}</div>
                                    <div className="text-sm text-gray-600 capitalize">{lesson.type}</div>
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {lesson.duration} min
                                  </div>
                                  {isEnrolled && lesson.youtubeUrl && (
                                    <a
                                      href={lesson.youtubeUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <Button size="sm" variant="ghost">
                                        <Play className="w-4 h-4" />
                                      </Button>
                                    </a>
                                  )}
                                </div>
                              ))}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="instructor" className="mt-6">
                <Card className="p-6">
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Instructor information coming soon!</p>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Student Reviews</h3>
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Reviews feature coming soon!</p>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-6">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {course.price === 0 ? '$0' : `$${course.price}`}
                </div>
                {course.price === 0 && (
                  <Badge className="mb-4 bg-green-600">
                    Free Course
                  </Badge>
                )}
                {course.certificate && (
                  <Badge variant="outline" className="mb-4">
                    <Award className="w-3 h-3 mr-1" />
                    Certificate Included
                  </Badge>
                )}
              </div>

              {isEnrolled ? (
                <div className="space-y-3">
                  <a
                    href={getFirstLessonUrl() || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full"
                  >
                    <Button className="w-full" size="lg">
                      <Play className="w-4 h-4 mr-2" />
                      Continue Learning
                    </Button>
                  </a>
                  <div className="text-center text-sm text-gray-600">
                    {course.progress}% Complete • {completedLessons}/{totalLessons} lessons
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleEnrollNow}
                  >
                    Enroll Now
                  </Button>
                  <Button variant="outline" className="w-full">
                    Add to Wishlist
                    <Heart className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}

              <div className="border-t pt-6 mt-6 space-y-3">
                <Button variant="ghost" className="w-full justify-start">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Course
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Download Syllabus
                </Button>
              </div>

              <div className="border-t pt-6 mt-6">
                <h4 className="font-semibold mb-3">This course includes:</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    <span>{course.duration} on-demand video</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span>Downloadable resources</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    <span>Certificate of completion</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Lifetime access</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
