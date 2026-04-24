// Job-specific interview question datasets
// Curated questions for different technical roles

export interface QuestionSet {
  id: string;
  title: string;
  description: string;
  level: 'entry' | 'mid' | 'senior';
  duration: number; // minutes per question
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  category: 'technical' | 'behavioral' | 'situational' | 'company-culture';
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // seconds
  keywords?: string[]; // Expected keywords in good answers
  followUp?: string[]; // Potential follow-up questions
}

export const questionDatasets: QuestionSet[] = [
  {
    id: 'uiux-engineer',
    title: 'UI/UX Engineer',
    description: 'Frontend development with strong design focus',
    level: 'mid',
    duration: 4,
    questions: [
      {
        id: 'uiux-1',
        text: 'Walk me through your design process when creating a new user interface.',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['user research', 'wireframes', 'prototyping', 'testing', 'iteration'],
        followUp: [
          'How do you handle stakeholder feedback during the design process?',
          'What tools do you prefer for prototyping and why?'
        ]
      },
      {
        id: 'uiux-2',
        text: 'How do you ensure your designs are accessible to users with disabilities?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['WCAG', 'screen readers', 'contrast ratios', 'keyboard navigation', 'alt text'],
        followUp: [
          'Can you give an example of an accessibility challenge you solved?'
        ]
      },
      {
        id: 'uiux-3',
        text: 'Describe how you would optimize a slow-loading web application from a UX perspective.',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 300,
        keywords: ['performance', 'loading states', 'progressive disclosure', 'lazy loading', 'user feedback'],
        followUp: [
          'How do you measure the success of your optimization efforts?'
        ]
      },
      {
        id: 'uiux-4',
        text: 'Tell me about a time when your design didn\'t work as expected. How did you handle it?',
        category: 'behavioral',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['user testing', 'feedback', 'iteration', 'data-driven', 'problem-solving'],
        followUp: [
          'What did you learn from that experience?',
          'How do you now prevent similar issues?'
        ]
      },
      {
        id: 'uiux-5',
        text: 'How do you balance user needs with business requirements when they conflict?',
        category: 'situational',
        difficulty: 'hard',
        timeLimit: 240,
        keywords: ['stakeholder management', 'compromise', 'user advocacy', 'business value', 'negotiation'],
      },
      {
        id: 'uiux-6',
        text: 'What CSS frameworks or design systems have you worked with? Pros and cons?',
        category: 'technical',
        difficulty: 'easy',
        timeLimit: 180,
        keywords: ['Bootstrap', 'Tailwind', 'Material UI', 'design tokens', 'component library'],
      },
      {
        id: 'uiux-7',
        text: 'How do you handle responsive design across different devices and screen sizes?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['mobile-first', 'breakpoints', 'flexible layouts', 'touch interfaces', 'progressive enhancement'],
      },
      {
        id: 'uiux-8',
        text: 'Describe your experience with user research. What methods do you prefer?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['interviews', 'surveys', 'usability testing', 'personas', 'journey mapping'],
      }
    ]
  },

  {
    id: 'software-intern',
    title: 'Software Engineering Intern',
    description: 'Entry-level software development position',
    level: 'entry',
    duration: 3,
    questions: [
      {
        id: 'intern-1',
        text: 'Tell me about your favorite programming project and what you learned from it.',
        category: 'behavioral',
        difficulty: 'easy',
        timeLimit: 180,
        keywords: ['problem-solving', 'learning', 'challenges', 'growth', 'passion'],
        followUp: [
          'What would you do differently if you started that project again?',
          'What was the most challenging part?'
        ]
      },
      {
        id: 'intern-2',
        text: 'Explain the difference between a variable and a constant in programming.',
        category: 'technical',
        difficulty: 'easy',
        timeLimit: 120,
        keywords: ['variable', 'constant', 'memory', 'mutable', 'immutable'],
        followUp: [
          'Can you give me examples in your preferred programming language?'
        ]
      },
      {
        id: 'intern-3',
        text: 'How would you approach debugging a piece of code that isn\'t working as expected?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['debugging', 'step-through', 'logging', 'testing', 'systematic approach'],
        followUp: [
          'What debugging tools have you used?',
          'Tell me about a difficult bug you found and fixed.'
        ]
      },
      {
        id: 'intern-4',
        text: 'What programming languages are you most comfortable with and why?',
        category: 'technical',
        difficulty: 'easy',
        timeLimit: 150,
        keywords: ['programming languages', 'experience', 'projects', 'learning'],
        followUp: [
          'What language would you like to learn next?',
          'How do you stay up to date with new technologies?'
        ]
      },
      {
        id: 'intern-5',
        text: 'Describe a time when you had to learn something completely new. How did you approach it?',
        category: 'behavioral',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['learning', 'adaptation', 'resources', 'persistence', 'growth mindset'],
      },
      {
        id: 'intern-6',
        text: 'What is version control and why is it important in software development?',
        category: 'technical',
        difficulty: 'easy',
        timeLimit: 120,
        keywords: ['git', 'version control', 'collaboration', 'history', 'branches'],
      },
      {
        id: 'intern-7',
        text: 'How do you ensure your code is readable and maintainable?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['clean code', 'comments', 'naming conventions', 'documentation', 'refactoring'],
      },
      {
        id: 'intern-8',
        text: 'Why are you interested in this internship and our company?',
        category: 'company-culture',
        difficulty: 'easy',
        timeLimit: 180,
        keywords: ['company mission', 'learning opportunity', 'career goals', 'contribution'],
      }
    ]
  },

  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    description: 'React/JavaScript focused frontend development',
    level: 'mid',
    duration: 4,
    questions: [
      {
        id: 'frontend-1',
        text: 'Explain the Virtual DOM in React and why it\'s beneficial.',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['virtual DOM', 'reconciliation', 'performance', 'batching', 'diffing algorithm'],
        followUp: [
          'How does React decide what to re-render?',
          'What are some performance optimizations you can apply?'
        ]
      },
      {
        id: 'frontend-2',
        text: 'How do you handle state management in a large React application?',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 300,
        keywords: ['Redux', 'Context API', 'Zustand', 'state lifting', 'local vs global state'],
        followUp: [
          'When would you choose Redux over Context API?',
          'How do you handle side effects in your state management?'
        ]
      },
      {
        id: 'frontend-3',
        text: 'Describe your approach to making a web application responsive and mobile-friendly.',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['responsive design', 'CSS Grid', 'Flexbox', 'media queries', 'mobile-first'],
        followUp: [
          'How do you test your responsive designs?',
          'What tools do you use for cross-browser testing?'
        ]
      },
      {
        id: 'frontend-4',
        text: 'How do you optimize the performance of a React application?',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 300,
        keywords: ['React.memo', 'useMemo', 'useCallback', 'code splitting', 'lazy loading'],
        followUp: [
          'How do you measure performance improvements?',
          'What tools do you use for performance analysis?'
        ]
      },
      {
        id: 'frontend-5',
        text: 'Tell me about a challenging frontend problem you solved recently.',
        category: 'behavioral',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['problem-solving', 'technical challenge', 'solution', 'learning', 'impact'],
      },
      {
        id: 'frontend-6',
        text: 'How do you handle API integration and error handling in your applications?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['fetch', 'axios', 'error boundaries', 'try-catch', 'loading states'],
      },
      {
        id: 'frontend-7',
        text: 'What build tools and bundlers have you worked with? What are the trade-offs?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['Webpack', 'Vite', 'Parcel', 'build optimization', 'bundling'],
      },
      {
        id: 'frontend-8',
        text: 'How do you ensure code quality and consistency in a team environment?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['ESLint', 'Prettier', 'code review', 'testing', 'style guides'],
      }
    ]
  },

  {
    id: 'fullstack-developer',
    title: 'Full Stack Developer',
    description: 'End-to-end web application development',
    level: 'mid',
    duration: 5,
    questions: [
      {
        id: 'fullstack-1',
        text: 'Walk me through the architecture of a full-stack application you\'ve built.',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 360,
        keywords: ['architecture', 'frontend', 'backend', 'database', 'API design'],
        followUp: [
          'How did you handle authentication and authorization?',
          'What would you change about this architecture now?'
        ]
      },
      {
        id: 'fullstack-2',
        text: 'How do you design RESTful APIs? What best practices do you follow?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['REST', 'HTTP methods', 'status codes', 'API versioning', 'documentation'],
        followUp: [
          'When would you choose GraphQL over REST?',
          'How do you handle API authentication?'
        ]
      },
      {
        id: 'fullstack-3',
        text: 'Explain database normalization and when you might choose to denormalize.',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 300,
        keywords: ['normalization', 'denormalization', 'database design', 'performance', 'trade-offs'],
        followUp: [
          'How do you handle database migrations in production?'
        ]
      },
      {
        id: 'fullstack-4',
        text: 'How do you handle deployment and DevOps for your applications?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['CI/CD', 'deployment', 'Docker', 'cloud platforms', 'monitoring'],
        followUp: [
          'How do you handle rollbacks if a deployment goes wrong?'
        ]
      },
      {
        id: 'fullstack-5',
        text: 'Describe how you would scale a web application that\'s experiencing high traffic.',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 360,
        keywords: ['scaling', 'load balancing', 'caching', 'database optimization', 'CDN'],
      },
      {
        id: 'fullstack-6',
        text: 'How do you approach security in full-stack applications?',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 300,
        keywords: ['security', 'authentication', 'authorization', 'SQL injection', 'XSS'],
      },
      {
        id: 'fullstack-7',
        text: 'Tell me about a time when you had to debug a complex issue spanning frontend and backend.',
        category: 'behavioral',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['debugging', 'problem-solving', 'cross-stack', 'systematic approach'],
      },
      {
        id: 'fullstack-8',
        text: 'How do you stay current with rapidly changing web technologies?',
        category: 'behavioral',
        difficulty: 'easy',
        timeLimit: 180,
        keywords: ['continuous learning', 'resources', 'community', 'experimentation'],
      }
    ]
  },

  {
    id: 'data-scientist',
    title: 'Data Scientist',
    description: 'Machine learning and data analysis focused role',
    level: 'mid',
    duration: 5,
    questions: [
      {
        id: 'ds-1',
        text: 'Walk me through your approach to a new data science project from start to finish.',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 300,
        keywords: ['data exploration', 'preprocessing', 'modeling', 'validation', 'deployment'],
        followUp: [
          'How do you handle missing or dirty data?',
          'How do you validate your models?'
        ]
      },
      {
        id: 'ds-2',
        text: 'Explain the bias-variance tradeoff and how it affects model performance.',
        category: 'technical',
        difficulty: 'hard',
        timeLimit: 240,
        keywords: ['bias', 'variance', 'overfitting', 'underfitting', 'model complexity'],
        followUp: [
          'How do you detect and prevent overfitting?'
        ]
      },
      {
        id: 'ds-3',
        text: 'How do you choose the right machine learning algorithm for a given problem?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['algorithm selection', 'problem type', 'data characteristics', 'trade-offs'],
        followUp: [
          'Can you give an example of when you chose an unconventional algorithm?'
        ]
      },
      {
        id: 'ds-4',
        text: 'Describe how you would explain a complex machine learning model to a non-technical stakeholder.',
        category: 'behavioral',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['communication', 'simplification', 'business value', 'visualization'],
      },
      {
        id: 'ds-5',
        text: 'How do you handle feature engineering and selection in your projects?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 240,
        keywords: ['feature engineering', 'feature selection', 'dimensionality reduction', 'domain knowledge'],
      },
      {
        id: 'ds-6',
        text: 'Tell me about a time when your model performed poorly in production. What did you do?',
        category: 'behavioral',
        difficulty: 'hard',
        timeLimit: 240,
        keywords: ['model monitoring', 'debugging', 'performance issues', 'iteration'],
      },
      {
        id: 'ds-7',
        text: 'How do you ensure reproducibility in your data science experiments?',
        category: 'technical',
        difficulty: 'medium',
        timeLimit: 180,
        keywords: ['reproducibility', 'version control', 'environments', 'documentation'],
      },
      {
        id: 'ds-8',
        text: 'What\'s the difference between supervised and unsupervised learning? Give examples.',
        category: 'technical',
        difficulty: 'easy',
        timeLimit: 180,
        keywords: ['supervised learning', 'unsupervised learning', 'classification', 'clustering'],
      }
    ]
  }
];

// Helper function to get questions by role
export const getQuestionsByRole = (roleId: string): QuestionSet | undefined => {
  return questionDatasets.find(dataset => dataset.id === roleId);
};

// Helper function to get all available roles
export const getAvailableRoles = (): { id: string; title: string; level: string }[] => {
  return questionDatasets.map(dataset => ({
    id: dataset.id,
    title: dataset.title,
    level: dataset.level
  }));
};

// Helper function to get questions by difficulty
export const getQuestionsByDifficulty = (roleId: string, difficulty: 'easy' | 'medium' | 'hard'): Question[] => {
  const dataset = getQuestionsByRole(roleId);
  return dataset ? dataset.questions.filter(q => q.difficulty === difficulty) : [];
};

// Helper function to get random questions
export const getRandomQuestions = (roleId: string, count: number = 5): Question[] => {
  const dataset = getQuestionsByRole(roleId);
  if (!dataset) return [];
  
  const shuffled = [...dataset.questions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};
