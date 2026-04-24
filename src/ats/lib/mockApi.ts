// Mock API for prototype - generates realistic random analysis results
import { AnalysisResponse } from './api';

const sampleKeywords = [
  'Python', 'JavaScript', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Git',
  'Machine Learning', 'Data Analysis', 'TypeScript', 'MongoDB', 'PostgreSQL',
  'Leadership', 'Project Management', 'Agile', 'Scrum', 'Communication',
  'Problem Solving', 'Team Collaboration', 'API Development', 'Microservices'
];

const sampleSections = {
  'Professional Summary': 'Experienced software engineer with 5+ years of experience in full-stack development...',
  'Experience': 'Senior Software Engineer at TechCorp (2020-Present): Led development of scalable web applications...',
  'Skills': 'Programming Languages: Python, JavaScript, TypeScript, Java. Frameworks: React, Node.js, Django...',
  'Education': 'Bachelor of Science in Computer Science, University of Technology (2018)...',
  'Projects': 'E-commerce Platform: Built a full-stack e-commerce platform using React and Node.js...'
};

const formatAlerts = [
  'Consider using bullet points in your experience section',
  'Add more quantifiable achievements with numbers and percentages',
  'Use consistent date formatting throughout the resume',
  'Consider adding a skills section with relevant technologies'
];

const keywordRecommendations = [
  'Add "cloud computing" to highlight modern infrastructure experience',
  'Include "DevOps" practices in your technical skills',
  'Mention "REST API" or "GraphQL" for backend development',
  'Add "unit testing" or "test-driven development" methodologies'
];

const sectionFixes = [
  'Add a clear "Certifications" section if you have any',
  'Consider adding a "Projects" section to showcase your work',
  'Include volunteer experience or open source contributions'
];

const bulletRewrites = [
  'Improved application performance by 40% through database optimization and caching strategies',
  'Led a team of 5 developers to deliver a customer portal that increased user engagement by 60%',
  'Implemented automated testing suite that reduced deployment bugs by 75%'
];

function getRandomItems<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateRandomScore(): number {
  return Math.floor(Math.random() * 40) + 60; // Score between 60-100
}

export async function generateMockAnalysis(filename: string, hasJobDescription: boolean): Promise<AnalysisResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));

  const foundKeywords = getRandomItems(sampleKeywords, 8 + Math.floor(Math.random() * 5));
  const missingMust = getRandomItems(
    sampleKeywords.filter(k => !foundKeywords.includes(k)), 
    3 + Math.floor(Math.random() * 3)
  );
  const missingNice = getRandomItems(
    sampleKeywords.filter(k => !foundKeywords.includes(k) && !missingMust.includes(k)), 
    2 + Math.floor(Math.random() * 4)
  );

  const scores = {
    keywords: generateRandomScore(),
    formatting: generateRandomScore(),
    readability: generateRandomScore(),
    experience_relevance: generateRandomScore(),
    extras: generateRandomScore()
  };

  const overallScore = Object.values(scores).reduce((a, b) => a + b, 0) / 5;

  const selectedAlerts = Math.random() > 0.3 ? getRandomItems(formatAlerts, 1 + Math.floor(Math.random() * 2)) : [];

  return {
    overall_score: overallScore,
    breakdown: scores,
    found_keywords: foundKeywords,
    missing_keywords_must: missingMust,
    missing_keywords_nice: missingNice,
    format_alerts: selectedAlerts,
    readability: {
      flesch: 45 + Math.random() * 30, // 45-75 range
      grade_level: 8 + Math.random() * 4 // 8-12 grade level
    },
    grammar: {
      issues: Math.random() > 0.7 ? [
        { text: 'utilize', suggestion: 'use' },
        { text: 'in order to', suggestion: 'to' }
      ] : []
    },
    section_map: sampleSections,
    recommendations: {
      keyword_additions: getRandomItems(keywordRecommendations, 2 + Math.floor(Math.random() * 2)),
      section_fixes: Math.random() > 0.5 ? getRandomItems(sectionFixes, 1 + Math.floor(Math.random() * 2)) : [],
      bullet_rewrites: getRandomItems(bulletRewrites, 1 + Math.floor(Math.random() * 2))
    }
  };
}
