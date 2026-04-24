import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { 
  FileText, 
  Search, 
  Filter, 
  Star, 
  Download, 
  Eye,
  User,
  Briefcase,
  GraduationCap,
  Award,
  ChevronRight,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';

interface Resume {
  id: string;
  category: string;
  full_text: string;
  word_count: number;
  experience_level: string;
  skills: string[];
  education: string[];
  summary: string;
  quality_score: number;
}

interface ResumeCategory {
  name: string;
  count: number;
  resumes: Resume[];
}

interface ResumeGalleryProps {
  onClose?: () => void;
}

export const ResumeGallery: React.FC<ResumeGalleryProps> = ({ onClose }) => {
  const [categories, setCategories] = useState<ResumeCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedExperience, setSelectedExperience] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadResumeData();
  }, []);

  const loadResumeData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load summary first to get available categories
      const summaryResponse = await fetch('/data/resume_summary.json');
      const summary = await summaryResponse.json();
      
      const categoryData: ResumeCategory[] = [];
      
      // Load each category
      for (const [categoryName, count] of Object.entries(summary.categories)) {
        try {
          const filename = `resumes_${categoryName.toLowerCase().replace(' ', '_')}.json`;
          const response = await fetch(`/data/${filename}`);
          const resumes = await response.json();
          
          categoryData.push({
            name: categoryName,
            count: count as number,
            resumes: resumes
          });
        } catch (err) {
          console.warn(`Failed to load category: ${categoryName}`);
        }
      }
      
      setCategories(categoryData);
    } catch (err) {
      setError('Failed to load resume data. Please ensure the dataset has been processed.');
      console.error('Error loading resume data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredResumes = React.useMemo(() => {
    let allResumes: Resume[] = [];
    
    if (selectedCategory === 'all') {
      allResumes = categories.flatMap(cat => cat.resumes);
    } else {
      const category = categories.find(cat => cat.name === selectedCategory);
      allResumes = category ? category.resumes : [];
    }
    
    // Filter by experience level
    if (selectedExperience !== 'all') {
      allResumes = allResumes.filter(resume => resume.experience_level === selectedExperience);
    }
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      allResumes = allResumes.filter(resume => 
        resume.summary.toLowerCase().includes(term) ||
        resume.skills.some(skill => skill.toLowerCase().includes(term)) ||
        resume.category.toLowerCase().includes(term)
      );
    }
    
    // Sort by quality score
    return allResumes.sort((a, b) => b.quality_score - a.quality_score);
  }, [categories, selectedCategory, selectedExperience, searchTerm]);

  const getQualityColor = (score: number) => {
    if (score >= 8) return 'bg-green-500';
    if (score >= 6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getQualityLabel = (score: number) => {
    if (score >= 8) return 'High';
    if (score >= 6) return 'Medium';
    return 'Basic';
  };

  const handleExport = (resume: Resume) => {
    const lines = [
      `Category: ${resume.category}`,
      `Experience Level: ${resume.experience_level}`,
      `Quality Score: ${resume.quality_score}/10`,
      '',
      `Summary: ${resume.summary}`,
      '',
      `Skills: ${resume.skills.join(', ')}`,
      '',
      `Education: ${resume.education.join('; ')}`,
      '',
      '---',
      '',
      resume.full_text,
      '',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeCategory = resume.category
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    link.href = url;
    link.download = `${safeCategory || 'resume'}-${resume.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-bg flex items-center justify-center">
        <Card className="p-8 bg-card/50 backdrop-blur">
          <div className="flex items-center gap-4">
            <RefreshCw className="w-8 h-8 animate-spin text-primary" />
            <div>
              <h3 className="text-lg font-semibold">Loading Resume Gallery</h3>
              <p className="text-muted-foreground">Processing resume dataset...</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-bg flex items-center justify-center p-4">
        <Card className="p-8 bg-card/50 backdrop-blur max-w-md">
          <div className="text-center">
            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Dataset Not Available</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={loadResumeData} className="w-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (selectedResume) {
    return (
      <div className="min-h-screen bg-gradient-bg p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Button 
              variant="outline" 
              onClick={() => setSelectedResume(null)}
              className="transition-all duration-300 hover:scale-105"
            >
              ← Back to Gallery
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => handleExport(selectedResume)}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              {onClose && (
                <Button variant="outline" size="sm" onClick={onClose}>
                  Close
                </Button>
              )}
            </div>
          </div>
          
          <Card className="p-8 bg-card/50 backdrop-blur">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold">{selectedResume.category} Resume</h1>
                  <p className="text-muted-foreground">Quality Score: {selectedResume.quality_score}/10</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-primary/10">
                    <Briefcase className="w-3 h-3 mr-1" />
                    {selectedResume.experience_level}
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`${getQualityColor(selectedResume.quality_score)} text-white`}
                  >
                    <Star className="w-3 h-3 mr-1" />
                    {getQualityLabel(selectedResume.quality_score)}
                  </Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    Skills
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {selectedResume.skills.slice(0, 6).map((skill, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </Card>
                
                <Card className="p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    Education
                  </h3>
                  <div className="text-sm text-muted-foreground">
                    {selectedResume.education.length > 0 ? (
                      <p>{selectedResume.education[0]}</p>
                    ) : (
                      <p>Education details in full resume</p>
                    )}
                  </div>
                </Card>
                
                <Card className="p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Stats
                  </h3>
                  <div className="text-sm text-muted-foreground">
                    <p>Words: {selectedResume.word_count}</p>
                    <p>Category: {selectedResume.category}</p>
                  </div>
                </Card>
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-4">Resume Content</h2>
              <ScrollArea className="h-96 w-full rounded-md border p-4 bg-muted/20">
                <div className="whitespace-pre-wrap text-sm">
                  {selectedResume.full_text}
                </div>
              </ScrollArea>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="sm" className="hover:bg-white/50">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-brand rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                Resume Gallery
              </h1>
              <p className="text-muted-foreground text-lg mt-2">
                Browse {filteredResumes.length} quality resumes across {categories.length} categories
              </p>
            </div>
          </div>
          {onClose && (
            <Button variant="outline" onClick={onClose}>
              Close Gallery
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8 bg-card/50 backdrop-blur">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search resumes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.name} value={category.name}>
                    {category.name} ({category.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedExperience} onValueChange={setSelectedExperience}>
              <SelectTrigger>
                <SelectValue placeholder="Experience Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="Entry-Level">Entry Level</SelectItem>
                <SelectItem value="Mid-Level">Mid Level</SelectItem>
                <SelectItem value="Senior">Senior Level</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedExperience('all');
              }}
              className="transition-all duration-300 hover:scale-105"
            >
              <Filter className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </Card>

        {/* Resume Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResumes.map((resume, index) => (
            <Card 
              key={resume.id}
              className="p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] bg-card/50 backdrop-blur"
              onClick={() => setSelectedResume(resume)}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{resume.category}</h3>
                  <p className="text-muted-foreground text-sm">{resume.experience_level}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getQualityColor(resume.quality_score)}`} />
                  <span className="text-sm font-medium">{resume.quality_score}/10</span>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                {resume.summary}
              </p>
              
              <div className="flex flex-wrap gap-1 mb-4">
                {resume.skills.slice(0, 3).map((skill, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {resume.skills.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{resume.skills.length - 3} more
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {resume.word_count} words
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {getQualityLabel(resume.quality_score)}
                  </span>
                </div>
                <Button variant="ghost" size="sm" className="p-1">
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {filteredResumes.length === 0 && (
          <Card className="p-12 text-center bg-card/50 backdrop-blur">
            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Resumes Found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or clear the filters.
            </p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedExperience('all');
              }}
            >
              Clear All Filters
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};
