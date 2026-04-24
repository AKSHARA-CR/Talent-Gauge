import { useState } from 'react';
import { useInterviewStore } from '@/store/useInterviewStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { Briefcase, Play, Settings, Users, FileText, ExternalLink, Zap, BarChart3, User, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const jobRoles = [
  { id: 'software-engineer', title: 'Software Engineer', level: 'Mid-Level' },
  { id: 'product-manager', title: 'Product Manager', level: 'Senior' },
  { id: 'data-scientist', title: 'Data Scientist', level: 'Entry-Level' },
  { id: 'ux-designer', title: 'UX Designer', level: 'Mid-Level' },
  { id: 'marketing-manager', title: 'Marketing Manager', level: 'Senior' },
  { id: 'sales-representative', title: 'Sales Representative', level: 'Entry-Level' },
];

const interviewTypes = [
  { id: 'behavioral', title: 'Behavioral Interview', duration: '30 min', description: 'Focus on past experiences and soft skills' },
  { id: 'technical', title: 'Technical Interview', duration: '45 min', description: 'Problem-solving and technical expertise' },
  { id: 'case-study', title: 'Case Study', duration: '60 min', description: 'Business scenarios and analytical thinking' },
];

export const InterviewSetup = () => {
  const { startSession, isDemoMode, toggleDemo, toggleLowPower, isLowPowerMode } = useInterviewStore();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('behavioral');
  const [isLoading, setIsLoading] = useState(false);

  const handleStartInterview = async () => {
    setIsLoading(true);
    
    // Add a small delay for smooth transition effect
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const role = jobRoles.find(r => r.id === selectedRole);
    const type = interviewTypes.find(t => t.id === selectedType);
    
    const questionsList = getQuestionsForRoleAndType(selectedRole, selectedType);
    const firstQuestion = questionsList[0];
    
    startSession(firstQuestion, role?.title, type?.title, questionsList);
    
    setIsLoading(false);
  };

  const getQuestionsForRoleAndType = (roleId: string, typeId: string): string[] => {
    const allQuestions = {
      'software-engineer': {
        'behavioral': [
          "Tell me about a time when you had to debug a complex issue in production. How did you approach it?",
          "Describe a situation where you had to work with a difficult team member. How did you handle it?",
          "Tell me about a project where you had to learn a new technology quickly. What was your approach?",
          "Share an example of when you had to make a trade-off between code quality and meeting a deadline. How did you decide?",
          "Describe a time when you received critical feedback on your code. How did you respond?",
          "Tell me about a situation where you had to advocate for a technical decision that others disagreed with.",
          "Share an experience where you mentored a junior developer. What challenges did you face?",
          "Describe a project that failed or didn't meet expectations. What did you learn from it?"
        ],
        'technical': [
          "Explain how you would design a scalable system to handle 1 million users. What technologies and architectures would you use?",
          "How would you optimize a slow database query? Walk me through your debugging process.",
          "Describe the difference between REST and GraphQL APIs. When would you use each?",
          "Explain the concept of microservices architecture. What are the pros and cons compared to monolithic architecture?",
          "How do you implement authentication and authorization in a web application? What security best practices do you follow?",
          "Walk me through how you would design a caching strategy for a high-traffic application.",
          "Explain the difference between SQL and NoSQL databases. When would you choose one over the other?",
          "How do you ensure code quality and maintainability in a large codebase? What tools and practices do you use?"
        ],
        'case-study': [
          "A client wants to migrate their legacy system to the cloud. Walk me through your approach and risk mitigation strategy.",
          "The application is experiencing intermittent crashes. How would you investigate and resolve this?",
          "Design a real-time chat system that can handle millions of concurrent users.",
          "Our API response time has increased from 200ms to 2 seconds. How would you diagnose and fix this performance issue?",
          "Design a CI/CD pipeline for a team of 20 developers working on a microservices architecture.",
          "A critical security vulnerability was discovered in production. Walk me through your incident response plan.",
          "Design a recommendation engine for an e-commerce platform with 10 million products.",
          "How would you architect a system to process and analyze 1TB of data daily?"
        ]
      },
      'product-manager': {
        'behavioral': [
          "Describe a situation where you had to prioritize features with limited resources. How did you make the decision?",
          "Tell me about a time when you had to say no to a stakeholder's request. How did you handle it?",
          "Share an example of how you've used data to drive product decisions.",
          "Describe a time when you launched a product that didn't perform as expected. What did you do?",
          "Tell me about a situation where you had to mediate between conflicting priorities from different teams.",
          "Share an experience where you had to pivot your product strategy based on market feedback.",
          "Describe how you've built consensus among stakeholders with different goals.",
          "Tell me about a time when you had to make a product decision with incomplete information."
        ],
        'technical': [
          "How would you decide which metrics to track for a new product feature? What frameworks would you use?",
          "Explain your approach to A/B testing. How do you determine sample size and success criteria?",
          "How would you prioritize bugs vs. new features in your product roadmap?",
          "Walk me through how you would conduct market research for a new product vertical.",
          "How do you balance technical debt with new feature development?",
          "Explain your process for creating and maintaining a product roadmap.",
          "How would you measure product-market fit? What indicators would you look for?",
          "Describe your approach to user segmentation and persona development."
        ],
        'case-study': [
          "Our user engagement has dropped 20% this quarter. How would you investigate and address this issue?",
          "You have 6 months to launch a new product in a competitive market. Walk me through your strategy.",
          "Design a feature to improve user retention by 30%.",
          "A competitor just launched a feature that's gaining traction. How do you respond?",
          "You need to sunset a product that 5% of users still actively use. What's your approach?",
          "Design a pricing strategy for a B2B SaaS product entering a new market segment.",
          "How would you approach expanding your product to international markets?",
          "Our NPS score has dropped from 45 to 30. Develop a plan to improve customer satisfaction."
        ]
      },
      'data-scientist': {
        'behavioral': [
          "Tell me about a project where your analysis led to a significant business decision. What was the impact?",
          "Describe a time when your model predictions were wrong. How did you handle it?",
          "Share an example of how you've explained complex technical concepts to non-technical stakeholders.",
          "Tell me about a time when you had to work with messy or incomplete data. How did you approach it?",
          "Describe a situation where you had to challenge business assumptions with data.",
          "Share an experience where you had to balance model accuracy with interpretability.",
          "Tell me about a time when you had to learn a new statistical technique or ML algorithm quickly.",
          "Describe how you've collaborated with engineering teams to deploy your models to production."
        ],
        'technical': [
          "Explain the difference between supervised and unsupervised learning with real-world examples. When would you use each?",
          "How would you handle missing data in a large dataset? What techniques would you use?",
          "Walk me through how you would prevent overfitting in a machine learning model.",
          "Explain the bias-variance tradeoff. How do you find the right balance?",
          "How would you evaluate the performance of a classification model? What metrics would you use?",
          "Describe different feature engineering techniques you've used. When is each appropriate?",
          "Explain how neural networks work. What are the key components and how do they interact?",
          "How do you handle imbalanced datasets? What techniques have you found most effective?"
        ],
        'case-study': [
          "A retail company wants to predict customer churn. Design an end-to-end ML solution including data pipeline and deployment.",
          "How would you build a recommendation system for an e-commerce platform?",
          "Design an anomaly detection system for fraud detection in financial transactions.",
          "Build a demand forecasting model for a supply chain with seasonal patterns and external factors.",
          "Design an NLP system to automatically categorize and route customer support tickets.",
          "Create a computer vision solution for quality control in a manufacturing process.",
          "How would you build a real-time pricing optimization system for a ride-sharing platform?",
          "Design an A/B testing framework to measure the impact of ML model improvements."
        ]
      },
      'ux-designer': {
        'behavioral': [
          "Tell me about a time when user research changed your initial design approach. What did you learn?",
          "Describe a project where you had to balance user needs with business constraints.",
          "Share an example of how you've advocated for users in a product decision.",
          "Tell me about a design that received negative feedback. How did you respond?",
          "Describe a time when you had to design for a user group very different from yourself.",
          "Share an experience where you had to compromise on your design vision. How did you handle it?",
          "Tell me about a time when you had to work with incomplete or contradictory user research.",
          "Describe how you've influenced product strategy through design thinking."
        ],
        'technical': [
          "How do you ensure accessibility in your designs? Walk me through your process for creating inclusive user experiences.",
          "Explain your design process from research to handoff. What tools do you use?",
          "How do you measure the success of your designs?",
          "Describe your approach to creating and maintaining a design system.",
          "How do you conduct usability testing? What methods do you use and when?",
          "Explain how you design for different screen sizes and devices. What's your responsive design strategy?",
          "Walk me through your process for information architecture and navigation design.",
          "How do you collaborate with developers to ensure design implementation quality?"
        ],
        'case-study': [
          "You're redesigning a mobile app with poor user retention. How would you approach this project from discovery to delivery?",
          "Design an onboarding experience that reduces drop-off by 40%.",
          "Create a design system for a growing startup. What components would you include?",
          "A user research study shows people can't find a critical feature. How would you solve this?",
          "Design a checkout flow that reduces cart abandonment for an e-commerce platform.",
          "How would you improve the information architecture of a complex B2B enterprise application?",
          "Design a mobile-first experience for a traditionally desktop-only application.",
          "Create a dashboard for visualizing complex data that's intuitive for non-technical users."
        ]
      },
      'marketing-manager': {
        'behavioral': [
          "Describe a marketing campaign you led that exceeded expectations. What made it successful?",
          "Tell me about a time when a campaign didn't perform as expected. What did you learn?",
          "Share an example of how you've collaborated with sales to achieve business goals.",
          "Tell me about a time when you had to rebrand or reposition a product. What was your approach?",
          "Describe a situation where you had to manage a marketing crisis or negative PR.",
          "Share an experience where you successfully targeted a new market segment.",
          "Tell me about a time when you had to work with a limited budget but still deliver results.",
          "Describe how you've used customer insights to transform your marketing strategy."
        ],
        'technical': [
          "How do you measure the ROI of different marketing channels? What analytics tools and frameworks do you use?",
          "Explain your approach to marketing attribution. How do you track the customer journey?",
          "How would you optimize a marketing funnel with a 2% conversion rate?",
          "Walk me through your process for conducting market segmentation and targeting.",
          "How do you use marketing automation tools to nurture leads? What's your strategy?",
          "Explain your approach to SEO and content marketing. How do you measure success?",
          "How would you build and optimize a paid advertising strategy across multiple channels?",
          "Describe your process for analyzing competitor strategies and positioning."
        ],
        'case-study': [
          "You have a $50K budget to launch a new product in a competitive market. Design your go-to-market strategy.",
          "Our CAC has increased 40% over the past quarter. How would you address this?",
          "Design a content marketing strategy to generate 1000 qualified leads per month.",
          "A competitor is dominating paid search for your key terms. What's your strategy?",
          "Develop a brand awareness campaign for a B2B company entering a new vertical.",
          "Design an influencer marketing strategy for a consumer product launch.",
          "How would you market a premium product in a price-sensitive market?",
          "Create a customer retention and loyalty program to reduce churn by 25%."
        ]
      },
      'sales-representative': {
        'behavioral': [
          "Tell me about a time when you turned a 'no' into a 'yes'. What techniques did you use to overcome objections?",
          "Describe your biggest deal. How did you close it?",
          "Share an example of how you've built a long-term relationship with a difficult client.",
          "Tell me about a time when you lost a major deal. What did you learn?",
          "Describe a situation where you had to sell something you personally had doubts about.",
          "Share an experience where you exceeded your sales quota significantly. What was your strategy?",
          "Tell me about a time when you had to collaborate with other teams to close a complex deal.",
          "Describe how you've recovered a relationship with a dissatisfied customer."
        ],
        'technical': [
          "Walk me through your sales process from prospecting to closing. How do you qualify leads and manage your pipeline?",
          "How do you use CRM and sales tools to track and improve your performance?",
          "Explain your approach to handling price objections.",
          "How do you research and prepare for a sales call with a new prospect?",
          "Describe your negotiation strategy for complex B2B deals.",
          "How do you identify decision-makers and navigate complex organizational structures?",
          "Explain your process for creating and delivering effective sales presentations.",
          "How do you forecast your sales pipeline? What methods do you use for accuracy?"
        ],
        'case-study': [
          "You're entering a new territory with no existing customers. How would you build your pipeline in the first 90 days?",
          "A major client is threatening to churn. How would you save the account?",
          "Design a strategy to upsell existing customers and increase revenue by 30%.",
          "Your product is 20% more expensive than competitors. How do you justify the premium?",
          "Develop a plan to penetrate a key account that's been loyal to a competitor for 5 years.",
          "You have a 6-month sales cycle and need to hit quota this quarter. What's your strategy?",
          "Design an account-based selling strategy for enterprise clients.",
          "How would you sell a new, unproven product with no case studies or testimonials?"
        ]
      }
    };

    const defaultQuestions = [
      "Tell me about yourself and why you're interested in this position.",
      "What are your greatest strengths and how do they apply to this role?",
      "Where do you see yourself in 5 years?"
    ];

    return allQuestions[roleId as keyof typeof allQuestions]?.[typeId as keyof typeof allQuestions['software-engineer']] 
      || defaultQuestions;
  };

  return (
    <div className="min-h-screen bg-gradient-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 bg-card/50 backdrop-blur border-border/50 animate-in fade-in-0 zoom-in-95 duration-700">
        <div className="text-center mb-8 animate-in fade-in-0 slide-in-from-top-4 duration-500 delay-200">
          <div className="w-16 h-16 bg-gradient-brand rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 hover:scale-110 hover:shadow-xl">
            <Briefcase className="w-8 h-8 text-white transition-transform duration-300" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2 transition-colors duration-300">Talent Gauge</h1>
          <p className="text-muted-foreground text-lg transition-colors duration-300">
            AI-powered mock interviews with real-time feedback
          </p>
        </div>

        {/* Resume Tools Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Resume Gallery Access */}
          <Card className="p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-200/50 animate-in fade-in-0 slide-in-from-left-4 duration-500 delay-300">
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">
                Resume Gallery
              </h3>
              <p className="text-muted-foreground text-xs mb-4">
                Browse 962+ professional resumes across 25+ categories for inspiration.
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/resumes')}
                className="w-full transition-all duration-300 hover:scale-105 hover:shadow-md bg-white/50 backdrop-blur border-purple-200 hover:border-purple-300"
              >
                <FileText className="w-4 h-4 mr-2" />
                Browse Resumes
              </Button>
            </div>
          </Card>

          {/* ATS Analyzer Access */}
          <Card className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-200/50 animate-in fade-in-0 slide-in-from-right-4 duration-500 delay-300">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">
                ATS Resume Analyzer
              </h3>
              <p className="text-muted-foreground text-xs mb-4">
                Get ATS-style scoring, keyword analysis, and formatting feedback.
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/ats')}
                className="w-full transition-all duration-300 hover:scale-105 hover:shadow-md bg-white/50 backdrop-blur border-green-200 hover:border-green-300"
              >
                <Users className="w-4 h-4 mr-2" />
                Analyze Resume
              </Button>
            </div>
          </Card>

          {/* Courses Access */}
          <Card className="p-4 bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-200/50 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-400">
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <BookOpen className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">
                Interview Courses
              </h3>
              <p className="text-muted-foreground text-xs mb-4">
                Learn interview skills through structured video lessons and exercises.
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/courses')}
                className="w-full transition-all duration-300 hover:scale-105 hover:shadow-md bg-white/50 backdrop-blur border-orange-200 hover:border-orange-300"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                View Courses
              </Button>
            </div>
          </Card>
        </div>

        {/* Learning Hub Section - Removed duplicate, using new card below */}

        <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-400">
          {/* Job Role Selection */}
          <div className="group">
            <label className="text-sm font-medium text-foreground mb-3 block transition-colors duration-300 group-hover:text-primary">
              Select Job Role
            </label>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger className="w-full transition-all duration-300 hover:border-primary/50 focus:border-primary hover:shadow-sm">
                <SelectValue placeholder="Choose a role to practice for..." />
              </SelectTrigger>
              <SelectContent className="animate-in fade-in-0 zoom-in-95 duration-200">
                {jobRoles.map((role) => (
                  <SelectItem 
                    key={role.id} 
                    value={role.id}
                    className="transition-colors duration-200 hover:bg-primary/10"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>{role.title}</span>
                      <Badge variant="outline" className="ml-2 transition-colors duration-200">
                        {role.level}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Interview Type Selection */}
          <div className="group">
            <label className="text-sm font-medium text-foreground mb-3 block transition-colors duration-300 group-hover:text-primary">
              Interview Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {interviewTypes.map((type, index) => (
                <Card
                  key={type.id}
                  className={`p-4 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] ${
                    selectedType === type.id
                      ? 'bg-primary/10 border-primary shadow-md scale-[1.02]'
                      : 'bg-card/30 border-border/50 hover:border-primary/30'
                  }`}
                  onClick={() => setSelectedType(type.id)}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="text-center">
                    <h3 className="font-semibold text-foreground mb-1 transition-colors duration-300">{type.title}</h3>
                    <Badge variant="outline" className="mb-2 transition-all duration-300">
                      {type.duration}
                    </Badge>
                    <p className="text-xs text-muted-foreground transition-colors duration-300">{type.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Settings */}
          <div className="bg-muted/30 rounded-lg p-4 transition-all duration-300 hover:bg-muted/40">
            <h4 className="font-medium text-foreground mb-3 flex items-center gap-2 transition-colors duration-300">
              <Settings className="w-4 h-4 transition-transform duration-300 hover:rotate-45" />
              Session Settings
            </h4>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleLowPower}
                className={`transition-all duration-300 hover:scale-105 ${
                  isLowPowerMode ? 'bg-warning/20 border-warning text-warning-foreground shadow-sm' : 'hover:bg-warning/10'
                }`}
              >
                {isLowPowerMode ? '⚡ Low Power' : 'High Performance'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2 transition-opacity duration-300 opacity-80 hover:opacity-100">
              🤖 <strong>Real-time AI face detection & emotion analysis</strong> powered by TensorFlow.js<br/>
              Toggle High Performance for maximum accuracy or Low Power to reduce CPU usage.
            </p>
          </div>

          {/* Quick Practice Card */}
          <div className="mt-6 p-1 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-xl animate-in fade-in-0 slide-in-from-bottom-4 duration-1000 delay-1200">
            <Card className="bg-white/95 backdrop-blur-sm border-0">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Quick Practice Mode</h3>
                    <p className="text-sm text-gray-600">5-minute rapid fire questions</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-4">
                  Practice common interview questions with time limits. Perfect for daily warm-ups or quick confidence building.
                </p>
                <Button 
                  onClick={() => navigate('/quick-practice')}
                  variant="outline" 
                  className="w-full hover:bg-gradient-to-r hover:from-green-50 hover:to-blue-50 border-green-200"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Start Quick Practice
                </Button>
              </div>
            </Card>
          </div>

          {/* Interview History Card */}
          <div className="mt-6 p-1 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-xl animate-in fade-in-0 slide-in-from-bottom-4 duration-1000 delay-1400">
            <Card className="bg-white/95 backdrop-blur-sm border-0">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Interview History</h3>
                    <p className="text-sm text-gray-600">Track progress & analytics</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-4">
                  Review past interviews, track your improvement, and analyze performance trends over time.
                </p>
                <Button 
                  onClick={() => navigate('/history')}
                  variant="outline" 
                  className="w-full hover:bg-gradient-to-r hover:from-orange-50 hover:to-red-50 border-orange-200"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View History
                </Button>
              </div>
            </Card>
          </div>

          {/* Profile & Settings Card */}
          <div className="mt-6 p-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 rounded-xl animate-in fade-in-0 slide-in-from-bottom-4 duration-1000 delay-1600">
            <Card className="bg-white/95 backdrop-blur-sm border-0">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Profile & Settings</h3>
                    <p className="text-sm text-gray-600">Customize your experience</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-4">
                  Manage your profile, preferences, notifications, and personalize your interview preparation experience.
                </p>
                <Button 
                  onClick={() => navigate('/profile')}
                  variant="outline" 
                  className="w-full hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 border-indigo-200"
                >
                  <User className="w-4 h-4 mr-2" />
                  Manage Profile
                </Button>
              </div>
            </Card>
          </div>

          {/* Start Button */}
          <Button
            onClick={handleStartInterview}
            disabled={!selectedRole || isLoading}
            size="lg"
            className={`w-full bg-gradient-brand hover:shadow-glow text-lg py-6 transition-all duration-500 hover:scale-[1.02] ${
              isLoading ? 'opacity-80 cursor-not-allowed' : ''
            } ${selectedRole ? 'animate-pulse-slow' : ''}`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 mr-2 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                Preparing Interview...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2 transition-transform duration-300 group-hover:scale-110" />
                Start Interview Session
              </>
            )}
          </Button>

          {!selectedRole && !isLoading && (
            <div className="text-center animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
              <p className="text-sm text-muted-foreground/70">
                👆 Please select a job role to continue
              </p>
            </div>
          )}

          {/* Privacy Notice */}
          <div className="text-center animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-600">
            <p className="text-xs text-muted-foreground transition-opacity duration-300 hover:opacity-80">
              🔒 All analysis happens locally. No video or audio data is transmitted unless explicitly enabled.
            </p>
          </div>
        </div>
      </Card>
      
      <LoadingOverlay 
        isLoading={isLoading} 
        message="Preparing Interview Session" 
      />
    </div>
  );
};