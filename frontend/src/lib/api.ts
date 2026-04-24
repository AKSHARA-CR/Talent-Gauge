import axios from 'axios';

export interface AnalysisResponse {
  overall_score: number;
  breakdown: {
    keywords: number;
    formatting: number;
    readability: number;
    experience_relevance: number;
    extras: number;
  };
  found_keywords: string[];
  missing_keywords_must: string[];
  missing_keywords_nice: string[];
  format_alerts: string[];
  readability: { flesch: number; grade_level: number };
  grammar: { issues: { text: string; suggestion: string }[] };
  section_map: Record<string, string>;
  recommendations: {
    keyword_additions: string[];
    section_fixes: string[];
    bullet_rewrites: string[];
  };
}

export async function analyzeResume(formData: FormData): Promise<AnalysisResponse> {
  const res = await axios.post('/api/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  return res.data as AnalysisResponse;
}
