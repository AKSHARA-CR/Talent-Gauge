import { Course, Instructor } from '../types/course';

const instructors: Instructor[] = [
  {
    id: 'inst-1',
    name: 'Sarah Johnson',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face',
    title: 'Senior HR Manager & Interview Coach',
    rating: 4.9,
    students: 12500,
    bio: 'Former Google recruiter with 10+ years experience in talent acquisition and interview coaching.'
  },
  {
    id: 'inst-2',
    name: 'Michael Chen',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    title: 'Communication & Public Speaking Expert',
    rating: 4.8,
    students: 8900,
    bio: 'Professional speaker and communication coach helping professionals excel in interviews and presentations.'
  },
  {
    id: 'inst-3',
    name: 'Dr. Amanda Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    title: 'Lead Data Scientist at TechCorp',
    rating: 4.9,
    students: 15600,
    bio: 'PhD in Computer Science, leading data science teams and mentoring aspiring data scientists for 8+ years.'
  },
  {
    id: 'inst-4',
    name: 'Alex Thompson',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    title: 'ML Engineer & AI Research Lead',
    rating: 4.7,
    students: 11200,
    bio: 'Former Tesla ML engineer, now leading AI research at Stanford. Expert in practical machine learning applications.'
  },
  {
    id: 'inst-5',
    name: 'Jessica Park',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    title: 'Senior UX Designer at Apple',
    rating: 4.8,
    students: 9800,
    bio: 'Award-winning UX designer with experience at Apple, Airbnb, and Spotify. Passionate about design education.'
  }
];

export const mockCourses: Course[] = [
  {
    id: 'course-1',
    title: 'Learn Data Science Tutorial - Full Course for Beginners',
    subtitle: 'Complete Data Science Fundamentals',
    description: 'Master data science from scratch with this comprehensive beginner-friendly course. Learn essential concepts, tools, and techniques to kickstart your data science journey.',
    instructor: instructors[2],
    category: 'Career Roadmap',
    level: 'Beginner',
    rating: 4.9,
    studentsEnrolled: 125000,
    duration: '6 hours',
    skills: ['Data Science', 'Python', 'Statistics', 'Data Analysis', 'Machine Learning Basics'],
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop',
    price: 0,
    isEnrolled: false,
    progress: 0,
    certificate: false,
    modules: [
      {
        id: 'mod-1-1',
        title: 'Data Science Fundamentals',
        description: 'Complete introduction to data science concepts and tools',
        estimatedTime: 6,
        lessons: [
          {
            id: 'lesson-1-1-1',
            title: 'Learn Data Science Tutorial - Full Course for Beginners',
            duration: 360,
            type: 'video',
            isCompleted: false,
            youtubeUrl: 'https://youtu.be/ua-CiDNNj30?si=V5ld_qUmqIzSF5X-'
          }
        ]
      }
    ]
  },
  {
    id: 'course-2',
    title: 'Learn Python for Data Science – Full Course for Beginners',
    subtitle: 'Python Programming for Data Analysis',
    description: 'Master Python programming specifically for data science applications. Learn pandas, numpy, matplotlib, and essential libraries to analyze and visualize data effectively.',
    instructor: instructors[2],
    category: 'Career Roadmap',
    level: 'Beginner',
    rating: 4.9,
    studentsEnrolled: 98000,
    duration: '4.5 hours',
    skills: ['Python', 'Pandas', 'NumPy', 'Data Analysis', 'Data Visualization'],
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=250&fit=crop',
    price: 0,
    isEnrolled: true,
    progress: 35,
    certificate: false,
    modules: [
      {
        id: 'mod-2-1',
        title: 'Python for Data Science',
        description: 'Master Python programming for data science applications',
        estimatedTime: 4.5,
        lessons: [
          {
            id: 'lesson-2-1-1',
            title: 'Learn Python for Data Science – Full Course for Beginners',
            duration: 270,
            type: 'video',
            isCompleted: true,
            youtubeUrl: 'https://youtu.be/B_LmCruLjis?si=ErNp9Ng9EhTHYLhg'
          }
        ]
      }
    ]
  },
  {
    id: 'course-3',
    title: 'Machine Learning for Everybody – Full Course',
    subtitle: 'ML Fundamentals Made Easy',
    description: 'Demystify machine learning with this accessible full course designed for everyone. Learn core ML concepts, algorithms, and practical applications without overwhelming technical jargon.',
    instructor: instructors[3],
    category: 'Career Roadmap',
    level: 'Beginner',
    rating: 4.9,
    studentsEnrolled: 87500,
    duration: '3 hours',
    skills: ['Machine Learning', 'AI Fundamentals', 'Algorithms', 'Model Training', 'ML Applications'],
    thumbnail: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?w=400&h=250&fit=crop',
    price: 0,
    isEnrolled: true,
    progress: 60,
    certificate: false,
    modules: [
      {
        id: 'mod-3-1',
        title: 'Machine Learning Complete Course',
        description: 'Comprehensive introduction to machine learning for everyone',
        estimatedTime: 3,
        lessons: [
          {
            id: 'lesson-3-1-1',
            title: 'Machine Learning for Everybody – Full Course',
            duration: 180,
            type: 'video',
            isCompleted: true,
            youtubeUrl: 'https://youtu.be/i_LwzRVP7bg?si=MWkUcvua8QRQeByL'
          }
        ]
      }
    ]
  },
  {
    id: 'course-4',
    title: 'Think Fast, Talk Smart: Communication Techniques',
    subtitle: 'Master Effective Communication Skills',
    description: 'Develop quick thinking and articulate communication skills for interviews, presentations, and professional conversations. Learn techniques from Stanford GSB to communicate with confidence and clarity.',
    instructor: instructors[1],
    category: 'Interview Skills',
    level: 'Intermediate',
    rating: 4.9,
    studentsEnrolled: 72000,
    duration: '58 min',
    skills: ['Communication', 'Public Speaking', 'Quick Thinking', 'Presentation Skills', 'Confidence'],
    thumbnail: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&h=250&fit=crop',
    price: 0,
    isEnrolled: false,
    progress: 0,
    certificate: false,
    modules: [
      {
        id: 'mod-4-1',
        title: 'Communication Mastery',
        description: 'Learn to think fast and communicate effectively',
        estimatedTime: 0.97,
        lessons: [
          {
            id: 'lesson-4-1-1',
            title: 'Think Fast, Talk Smart: Communication Techniques',
            duration: 58,
            type: 'video',
            isCompleted: false,
            youtubeUrl: 'https://youtu.be/HAnw168huqA?si=3IjRs6zoieHdSScS'
          }
        ]
      }
    ]
  },
  {
    id: 'course-5',
    title: 'UI UX Design Full Course (2026) | UI/UX Design Course For Beginners',
    subtitle: 'Complete UI/UX Design Masterclass',
    description: 'Comprehensive UI/UX design course covering design principles, user research, wireframing, prototyping, and modern design tools. Perfect for beginners starting their design journey in 2026.',
    instructor: instructors[4],
    category: 'Career Roadmap',
    level: 'Beginner',
    rating: 4.8,
    studentsEnrolled: 65000,
    duration: '12 hours',
    skills: ['UI Design', 'UX Design', 'Figma', 'User Research', 'Prototyping', 'Design Thinking'],
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=250&fit=crop',
    price: 0,
    isEnrolled: false,
    progress: 0,
    certificate: false,
    modules: [
      {
        id: 'mod-5-1',
        title: 'UI/UX Design Complete Course',
        description: 'Master UI/UX design from basics to advanced concepts',
        estimatedTime: 12,
        lessons: [
          {
            id: 'lesson-5-1-1',
            title: 'UI UX Design Full Course (2026) | UI/UX Design Course For Beginners',
            duration: 720,
            type: 'video',
            isCompleted: false,
            youtubeUrl: 'https://youtu.be/NeUEctMZ6_g?si=H_eZZxHLf5qEEoWK'
          }
        ]
      }
    ]
  }
];

export const getCourseById = (id: string): Course | undefined => {
  return mockCourses.find(course => course.id === id);
};

export const getCoursesByCategory = (category: string): Course[] => {
  return mockCourses.filter(course => course.category === category);
};

export const getEnrolledCourses = (): Course[] => {
  return mockCourses.filter(course => course.isEnrolled);
};
