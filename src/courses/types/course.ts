export interface Instructor {
  id: string;
  name: string;
  avatar: string;
  title: string;
  rating: number;
  students: number;
  bio: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: number; // in minutes
  type: 'video' | 'reading' | 'quiz' | 'assignment';
  isCompleted: boolean;
  videoUrl?: string;
  youtubeUrl?: string;
  content?: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  estimatedTime: number; // in hours
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  instructor: Instructor;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number;
  studentsEnrolled: number;
  duration: string;
  modules: Module[];
  skills: string[];
  thumbnail: string;
  price: number;
  isEnrolled: boolean;
  progress: number; // 0-100
  certificate: boolean;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: string[];
  currentModule: string;
  currentLesson: string;
  totalProgress: number;
  timeSpent: number; // in minutes
}
