import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { analyzeResume, AnalysisResponse } from '../lib/api';
import { ScoreCard } from '../components/ScoreCard';
import { KeywordCoverage } from '../components/KeywordCoverage';
import { FormatAlerts } from '../components/FormatAlerts';
import { Recommendations } from '../components/Recommendations';

export const Analyzer: React.FC = () => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setResumeFile(accepted[0]);
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const submit = async () => {
    if (!resumeFile) {
      setError('Please upload a resume file.');
      return;
    }
    setLoading(true); setError(null); setResult(null);
    const fd = new FormData();
    fd.append('resume_file', resumeFile);
    if (jdText.trim()) fd.append('jd_text', jdText);
    try {
      const data = await analyzeResume(fd);
      setResult(data);
    } catch (e: any) {
      setError(e?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1>ATS Resume Analyzer</h1>
      <p style={{ color: '#555' }}>Upload your resume (PDF/DOCX) and optionally paste a job description to get a detailed ATS-style analysis.</p>

      <div {...getRootProps()} style={{ border: '2px dashed #888', padding: 32, borderRadius: 12, textAlign: 'center', marginTop: 24, background: isDragActive ? '#eef' : '#f9fafb' }}>
        <input {...getInputProps()} />
        {resumeFile ? <strong>{resumeFile.name}</strong> : 'Drag & drop resume here (PDF/DOCX), or click to select'}
      </div>

      <div style={{ marginTop: 24 }}>
        <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Job Description (optional)</label>
        <textarea value={jdText} onChange={e => setJdText(e.target.value)} rows={6} style={{ width: '100%', fontFamily: 'monospace', padding: 12 }} placeholder='Paste job description text here...' />
      </div>

      <button disabled={loading} onClick={submit} style={{ marginTop: 16, padding: '12px 24px', background: '#2563eb', color: '#fff', borderRadius: 6, border: 'none', cursor: 'pointer' }}>{loading ? 'Analyzing...' : 'Analyze Resume'}</button>
      {error && <div style={{ color: '#b91c1c', marginTop: 12 }}>{error}</div>}

      {result && (
        <div style={{ marginTop: 40, display: 'grid', gap: 32 }}>
          <ScoreCard overall={result.overall_score} breakdown={result.breakdown} />
          <KeywordCoverage found={result.found_keywords} missingMust={result.missing_keywords_must} missingNice={result.missing_keywords_nice} />
          <FormatAlerts alerts={result.format_alerts} />
          <div>
            <h3>Readability & Grammar</h3>
            <p>Flesch: {result.readability.flesch.toFixed(1)} | Grade Level: {result.readability.grade_level.toFixed(1)}</p>
            <p>Grammar Issues: {result.grammar.issues.length}</p>
          </div>
          <Recommendations keywordAdditions={result.recommendations.keyword_additions} sectionFixes={result.recommendations.section_fixes} bulletRewrites={result.recommendations.bullet_rewrites} />
          <div>
            <h3>Sections Detected</h3>
            <ul>
              {Object.keys(result.section_map).map(k => <li key={k}><strong>{k}</strong>: {result.section_map[k].slice(0, 80)}...</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
