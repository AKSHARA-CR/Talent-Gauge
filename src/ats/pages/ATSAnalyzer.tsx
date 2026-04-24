import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { analyzeResume, AnalysisResponse } from '../lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { 
  Upload, 
  FileText, 
  ArrowLeft, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  TrendingUp,
  Eye,
  Target,
  Lightbulb,
  BookOpen,
  Users
} from 'lucide-react';

export const ATSAnalyzer: React.FC = () => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const onDrop = useCallback((accepted: File[]) => { if (accepted[0]) setResumeFile(accepted[0]); }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1
  });

  const submit = async () => {
    if (!resumeFile) { setError('Please upload a resume file.'); return; }
    setLoading(true); setError(null); setResult(null);
    try {
      // Create FormData for real API call
      const formData = new FormData();
      formData.append('resume_file', resumeFile);
      if (jdText.trim()) {
        formData.append('jd_text', jdText.trim());
      }
      formData.append('use_embeddings', 'true');
      formData.append('model_provider', 'none');
      
      // Call real backend API
      const data = await analyzeResume(formData);
      setResult(data);
    } catch (e: any) {
      setError(e?.response?.data?.detail || e?.message || 'Analysis failed. Please ensure the backend is running.');
    } finally { setLoading(false); }
  };

  const ScoreCard = ({ overall, breakdown }: { overall: number; breakdown: { [k: string]: number } }) => (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
      <div className="text-center mb-6">
        <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4">
          <span className="text-2xl font-bold text-white">{overall.toFixed(0)}</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Overall ATS Score</h2>
        <p className="text-gray-600">Based on industry ATS standards</p>
      </div>
      <div className="space-y-4">
        {Object.entries(breakdown).map(([key, value]) => (
          <div key={key} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium capitalize text-gray-700">{key.replace('_', ' ')}</span>
              <span className="text-sm font-bold text-gray-900">{value.toFixed(1)}%</span>
            </div>
            <Progress value={value} className="h-2" />
          </div>
        ))}
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-6xl mx-auto">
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
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                ATS Resume Analyzer
              </h1>
              <p className="text-muted-foreground mt-1">Get professional ATS-style scoring and detailed feedback</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Upload & Settings */}
          <div className="lg:col-span-1 space-y-6">
            {/* File Upload */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Resume
              </h3>
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
                  isDragActive 
                    ? 'border-blue-400 bg-blue-50' 
                    : resumeFile 
                      ? 'border-green-400 bg-green-50' 
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                {resumeFile ? (
                  <div className="space-y-2">
                    <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
                    <p className="font-medium text-green-700">{resumeFile.name}</p>
                    <p className="text-sm text-green-600">Ready to analyze</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <FileText className="w-8 h-8 text-gray-400 mx-auto" />
                    <p className="font-medium">Drop your resume here</p>
                    <p className="text-sm text-muted-foreground">PDF or DOCX files only</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Job Description */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Job Description (Optional)
              </h3>
              <div className="space-y-3">
                <Label htmlFor="jd-text">Paste the job description for targeted analysis</Label>
                <Textarea 
                  id="jd-text"
                  value={jdText} 
                  onChange={e => setJdText(e.target.value)} 
                  rows={6} 
                  placeholder="Paste job description here for keyword matching and relevance scoring..."
                  className="font-mono text-sm"
                />
              </div>
            </Card>

            {/* Analyze Button */}
            <Button
              onClick={submit}
              disabled={!resumeFile || loading}
              size="lg"
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-6"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 mr-2 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Analyze Resume
                </>
              )}
            </Button>

            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Analysis Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Right Panel - Results */}
          <div className="lg:col-span-2">
            {result ? (
              <div className="space-y-6">
                {/* Score Overview */}
                <ScoreCard overall={result.overall_score} breakdown={result.breakdown} />

                {/* Keyword Analysis */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Keyword Coverage
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="font-medium text-green-700">Found ({result.found_keywords.length})</span>
                      </div>
                      <div className="space-y-1">
                        {result.found_keywords.slice(0, 5).map(k => (
                          <Badge key={k} variant="secondary" className="mr-1 mb-1 bg-green-100 text-green-800">{k}</Badge>
                        ))}
                        {result.found_keywords.length > 5 && (
                          <Badge variant="outline">+{result.found_keywords.length - 5} more</Badge>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span className="font-medium text-red-700">Missing Critical ({result.missing_keywords_must.length})</span>
                      </div>
                      <div className="space-y-1">
                        {result.missing_keywords_must.slice(0, 5).map(k => (
                          <Badge key={k} variant="secondary" className="mr-1 mb-1 bg-red-100 text-red-800">{k}</Badge>
                        ))}
                        {result.missing_keywords_must.length > 5 && (
                          <Badge variant="outline">+{result.missing_keywords_must.length - 5} more</Badge>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-blue-500" />
                        <span className="font-medium text-blue-700">Missing Nice-to-have ({result.missing_keywords_nice.length})</span>
                      </div>
                      <div className="space-y-1">
                        {result.missing_keywords_nice.slice(0, 5).map(k => (
                          <Badge key={k} variant="secondary" className="mr-1 mb-1 bg-blue-100 text-blue-800">{k}</Badge>
                        ))}
                        {result.missing_keywords_nice.length > 5 && (
                          <Badge variant="outline">+{result.missing_keywords_nice.length - 5} more</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Format & Readability */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Format & Structure
                    </h3>
                    {result.format_alerts.length === 0 ? (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span>Great formatting detected!</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {result.format_alerts.map((alert, i) => (
                          <div key={i} className="flex items-start gap-2 text-amber-600">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{alert}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Readability & Grammar</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Flesch Reading Score</span>
                        <Badge variant="outline">{result.readability.flesch.toFixed(1)}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Grade Level</span>
                        <Badge variant="outline">{result.readability.grade_level.toFixed(1)}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Grammar Issues</span>
                        <Badge variant={result.grammar.issues.length > 0 ? "destructive" : "secondary"}>
                          {result.grammar.issues.length}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Recommendations */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Recommendations
                  </h3>
                  <div className="space-y-4">
                    {result.recommendations.keyword_additions.length > 0 && (
                      <div>
                        <h4 className="font-medium text-green-700 mb-2">Add These Keywords</h4>
                        <ul className="space-y-1 text-sm">
                          {result.recommendations.keyword_additions.map((rec, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-green-500 mt-0.5">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {result.recommendations.section_fixes.length > 0 && (
                      <div>
                        <h4 className="font-medium text-blue-700 mb-2">Section Improvements</h4>
                        <ul className="space-y-1 text-sm">
                          {result.recommendations.section_fixes.map((rec, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-blue-500 mt-0.5">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {result.recommendations.bullet_rewrites.length > 0 && (
                      <div>
                        <h4 className="font-medium text-purple-700 mb-2">Bullet Point Examples</h4>
                        <ul className="space-y-1 text-sm">
                          {result.recommendations.bullet_rewrites.map((rec, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-purple-500 mt-0.5">•</span>
                              <span className="italic">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Section Map */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Detected Sections</h3>
                  <div className="space-y-2">
                    {Object.entries(result.section_map).map(([section, content]) => (
                      <div key={section} className="border-l-4 border-blue-200 pl-4">
                        <h4 className="font-medium text-blue-700">{section}</h4>
                        <p className="text-sm text-gray-600 truncate">{content.slice(0, 100)}...</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="p-12">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                    <TrendingUp className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Ready to Analyze</h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    Upload your resume and optionally add a job description to get detailed ATS compatibility analysis, 
                    keyword suggestions, and formatting feedback.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ATSAnalyzer;
