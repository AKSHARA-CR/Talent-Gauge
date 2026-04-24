import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Upload, FileText, Rocket, Sparkles, Download, Loader2, AlertTriangle, Wand2, CheckCircle2 } from 'lucide-react';

interface Keyword { keyword: string; weight: number }

interface ImprovementTip { title: string; description: string; action: string }

interface ScoreBreakdown {
  keywordMatch: number;
  actionVerbs: number;
  formatting: number;
  length: number;
  overall: number;
}

export const ATSAnalyzer: React.FC = () => {
  const [roles, setRoles] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState('Software Engineer');
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [actionVerbs, setActionVerbs] = useState<string[]>([]);
  const [resumeText, setResumeText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [score, setScore] = useState<ScoreBreakdown | null>(null);
  const [improvements, setImprovements] = useState<ImprovementTip[]>([]);
  const [loading, setLoading] = useState(false);
  const [analysisTime, setAnalysisTime] = useState<number | null>(null);
  const [lastAnalyzedHash, setLastAnalyzedHash] = useState<string>('');
  const [duplicateMessage, setDuplicateMessage] = useState<string>('');

  // Simple hash function for consistent scoring
  const hashText = (text: string): string => {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36) + '-' + selectedRole;
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    if (selectedRole) {
      loadKeywords(selectedRole);
      // Clear hash when role changes so it will re-analyze
      setLastAnalyzedHash('');
    }
  }, [selectedRole]);

  const loadMeta = async () => {
    try {
  const rolesRes = await fetch('/data/ats/roles.json');
      const rolesJson = await rolesRes.json();
      setRoles(rolesJson.roles || []);
  const verbsRes = await fetch('/data/ats/action_verbs.json');
      setActionVerbs(await verbsRes.json());
    } catch (e) {
      console.error('Failed loading ATS meta', e);
    }
  };

  const loadKeywords = async (role: string) => {
    try {
      const filename = role.toLowerCase().replace(/ /g,'_');
  const res = await fetch(`/data/ats/keywords_${filename}.json`);
      const json = await res.json();
      setKeywords(json);
    } catch (e) {
      console.warn('No keyword file for role', role);
      setKeywords([]);
    }
  };

  const handleFileUpload = async (file: File) => {
    const text = await file.text();
    // Always replace the resume text with the new file (don't append)
    setResumeText(text);
    // Clear previous analysis
    setScore(null);
    setImprovements([]);
    setAnalysisTime(null);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      Array.from(e.dataTransfer.files).forEach(f => handleFileUpload(f));
    }
  };

  const prevent = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    if (e.type === 'dragleave') setDragActive(false);
  };

  const analyze = useCallback(() => {
    if (!resumeText.trim()) return;
    
    // Check if we've already analyzed this exact resume for this role
    const currentHash = hashText(resumeText);
    if (currentHash === lastAnalyzedHash && score) {
      // Same resume, same role - show notification that score is consistent
      setDuplicateMessage(`✓ Same resume detected - Score remains ${score.overall}/100 (Consistent)`);
      setTimeout(() => setDuplicateMessage(''), 4000);
      return;
    }
    
    setDuplicateMessage(''); // Clear any previous message
    setLoading(true);
    const start = performance.now();
    setTimeout(() => {
      const textLower = resumeText.toLowerCase();
      
      // FIX: Improved keyword matching with word boundary detection
      let matchedWeight = 0;
      let totalWeight = 0;
      const missing: Keyword[] = [];
      keywords.forEach(k => {
        totalWeight += k.weight;
        // Use word boundary regex for more accurate matching
        const keywordRegex = new RegExp('\\b' + k.keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        if (keywordRegex.test(resumeText)) {
          matchedWeight += k.weight;
        } else {
          missing.push(k);
        }
      });
      const keywordMatch = totalWeight ? (matchedWeight / totalWeight) * 100 : 0;
      
      // FIX: More accurate action verb scoring
      let verbsCount = 0;
      actionVerbs.forEach(v => {
        const verbRegex = new RegExp('\\b' + v.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        if (verbRegex.test(resumeText)) verbsCount++;
      });
      const actionVerbsScore = Math.min(100, (verbsCount / Math.max(10, actionVerbs.length * 0.5)) * 100);
      
      // FIX: Enhanced formatting analysis
      const lines = resumeText.split(/\n+/);
      const bulletLike = lines.filter(l => /^[-*•\d+\.]/.test(l.trim())).length;
      const avgLineLen = lines.reduce((a,l)=>a+l.length,0)/(lines.length||1);
      const hasEmail = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i.test(resumeText);
      const hasPhone = /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(resumeText);
      
      let formatting = 40;
      if (bulletLike > 8) formatting += 25;
      else if (bulletLike > 4) formatting += 15;
      if (avgLineLen < 150 && avgLineLen > 30) formatting += 15;
      if (hasEmail) formatting += 5;
      if (hasPhone) formatting += 5;
      if (/education/i.test(resumeText)) formatting += 8;
      if (/experience/i.test(resumeText)) formatting += 8;
      if (/skills?/i.test(resumeText)) formatting += 7;
      if (/projects?/i.test(resumeText)) formatting += 7;
      formatting = Math.min(formatting,100);
      
      // FIX: Better length scoring with optimal range
      const words = resumeText.split(/\s+/).filter(Boolean).length;
      let lengthScore = 40;
      if (words >= 300 && words <= 900) {
        // Optimal range: 300-900 words
        lengthScore = 90 - Math.abs(600 - words) / 30; // Peak at 600 words
      } else if (words < 300) {
        lengthScore = Math.min(70, (words / 300) * 70);
      } else if (words > 900) {
        lengthScore = Math.max(50, 90 - ((words - 900) / 50));
      }
      lengthScore = Math.min(100, Math.max(30, lengthScore));
      
      // FIX: Adjusted weighting for more accurate overall score
      const overall = Math.round((keywordMatch*0.50)+(actionVerbsScore*0.20)+(formatting*0.20)+(lengthScore*0.10));
      const scoreObj: ScoreBreakdown = {
        keywordMatch: Math.round(keywordMatch),
        actionVerbs: Math.round(actionVerbsScore),
        formatting: Math.round(formatting),
        length: Math.round(lengthScore),
        overall
      };
      // FIX: More specific and actionable improvement tips
      const tips: ImprovementTip[] = [];
      
      // Priority tips based on score impact
      if (keywordMatch < 75 && missing.length) {
        const topMissing = missing.sort((a, b) => b.weight - a.weight).slice(0,6);
        tips.push({
          title: `🎯 Add ${topMissing.length} Key Skills`,
          description: 'These high-priority keywords are missing and will significantly boost your ATS score.',
          action: `Add: ${topMissing.map(m=>m.keyword).join(', ')}`
        });
      }
      
      if (actionVerbsScore < 65) {
        tips.push({
          title: '⚡ Use Stronger Action Verbs',
          description: 'Start each bullet point with powerful action verbs to demonstrate impact.',
          action: `Try: ${actionVerbs.slice(0,8).join(', ')}`
        });
      }
      
      if (formatting < 75) {
        const missingSection = [];
        if (!/experience/i.test(resumeText)) missingSection.push('Experience');
        if (!/education/i.test(resumeText)) missingSection.push('Education');
        if (!/skills?/i.test(resumeText)) missingSection.push('Skills');
        
        tips.push({
          title: '📋 Improve Resume Structure',
          description: 'Use clear section headers and bullet points for better ATS parsing.',
          action: missingSection.length ? `Add sections: ${missingSection.join(', ')}` : 'Use consistent bullet formatting (•, -, or numbers)'
        });
      }
      
      if (lengthScore < 70) {
        const advice = words < 300 
          ? `Add ${Math.round((300 - words) / 20)} more achievements (currently ${words} words, target 400-700)`
          : `Remove ${Math.round((words - 900) / 20)} less important details (currently ${words} words, target 400-700)`;
        tips.push({
          title: '📏 Optimize Resume Length',
          description: 'Balance detail and brevity for optimal ATS and recruiter readability.',
          action: advice
        });
      }
      
      const hasMetrics = /\d+%|\d+\$|\b\d+k\b|\b\d+x\b|increased?|reduced?|improved?|saved?/.test(resumeText);
      if (!hasMetrics || (resumeText.match(/\d+%/g) || []).length < 2) {
        tips.push({
          title: '💯 Add Quantifiable Results',
          description: 'Numbers and metrics make achievements concrete and memorable.',
          action: 'Add: % improvement, $ saved, team size, project scope, time reduction'
        });
      }
      
      // Role-specific tips
      if (selectedRole.toLowerCase().includes('engineer') || selectedRole.toLowerCase().includes('developer')) {
        const techMentioned = /github|portfolio|projects?|deployed?|built?/i.test(resumeText);
        if (!techMentioned) {
          tips.push({
            title: '🔧 Technical Portfolio Missing',
            description: 'Include GitHub profile, portfolio links, or project repositories.',
            action: 'Add links to your technical work and contributions'
          });
        }
      }
      setScore(scoreObj);
      setImprovements(tips);
      setAnalysisTime(performance.now()-start);
      setLastAnalyzedHash(currentHash); // Save hash for consistency check
      setLoading(false);
    }, 400); // simulate processing
  }, [resumeText, keywords, actionVerbs, score, lastAnalyzedHash]);

  const downloadReport = () => {
    if (!score) return;
    const blob = new Blob([JSON.stringify({score, improvements, role: selectedRole, timestamp: new Date().toISOString()}, null, 2)], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ats_report.json';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><Sparkles className="w-8 h-8 text-primary"/>ATS Resume Analyzer</h1>
            <p className="text-muted-foreground">Upload or paste your resume to evaluate ATS readiness for a target role.</p>
          </div>
          {score && (
            <Card className="p-4 flex items-center gap-4 bg-card/60 backdrop-blur">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Overall Score</p>
                <p className="text-3xl font-bold">{score.overall}</p>
              </div>
              <div className="w-24">
                <Progress value={score.overall} />
              </div>
              <Button variant="outline" size="sm" onClick={downloadReport}><Download className="w-4 h-4 mr-1"/>Report</Button>
            </Card>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 bg-card/60 backdrop-blur">
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="flex-1">
                  <label className="text-sm font-medium">Target Role</label>
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select role"/></SelectTrigger>
                    <SelectContent>
                      {roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium">Paste Resume Text</label>
                  <Textarea rows={6} value={resumeText} onChange={e=>setResumeText(e.target.value)} placeholder="Paste your resume text here..." className="mt-1 resize-none" />
                </div>
              </div>

              <div 
                onDrop={onDrop}
                onDragEnter={prevent}
                onDragOver={prevent}
                onDragLeave={prevent}
                className={`border-2 border-dashed rounded-md p-6 text-center transition-all ${dragActive? 'border-primary bg-primary/5':'border-border bg-muted/20'}`}
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground"/>
                <p className="text-sm mb-2">Drag & drop resume file (.txt / .md) or <span className="font-medium">paste above</span></p>
                <Input type="file" accept=".txt,.md,.json" onChange={e=> e.target.files && handleFileUpload(e.target.files[0])} />
              </div>

              <div className="flex justify-end mt-4 gap-2">
                <Button variant="outline" disabled={!resumeText} onClick={()=>{setResumeText(''); setScore(null); setImprovements([]);}}>Reset</Button>
                <Button onClick={analyze} disabled={!resumeText || loading} className="gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Rocket className="w-4 h-4"/>}
                  Analyze Resume
                </Button>
              </div>
              {analysisTime && <p className="text-xs text-muted-foreground mt-2">Analysis time: {(analysisTime/1000).toFixed(2)}s</p>}
              {duplicateMessage && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md flex items-center gap-2 animate-in fade-in-0 slide-in-from-top-2 duration-300">
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <p className="text-sm text-green-700 font-medium">{duplicateMessage}</p>
                </div>
              )}
            </Card>

            {score && (
              <Card className="p-6 space-y-4 bg-card/60 backdrop-blur">
                <h2 className="text-lg font-semibold flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-500"/>Score Breakdown</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {([
                    ['Keyword Match', score.keywordMatch],
                    ['Action Verbs', score.actionVerbs],
                    ['Formatting', score.formatting],
                    ['Content Length', score.length]
                  ] as const).map(([label,val]) => (
                    <div key={label} className="space-y-2">
                      <div className="flex items-center justify-between text-sm"><span>{label}</span><span className="font-medium">{val}</span></div>
                      <Progress value={val} />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {improvements.length > 0 && (
              <Card className="p-6 space-y-4 bg-amber-50/70 dark:bg-amber-900/10 border-amber-300/40">
                <h2 className="text-lg font-semibold flex items-center gap-2 text-amber-700 dark:text-amber-300"><AlertTriangle className="w-5 h-5"/>Improvement Suggestions</h2>
                <div className="grid gap-4">
                  {improvements.map((tip,i)=>(
                    <div key={i} className="p-4 rounded-md bg-white/60 dark:bg-background/60 border border-amber-200/40 dark:border-amber-600/30">
                      <h3 className="font-medium flex items-center gap-2"><Wand2 className="w-4 h-4 text-amber-600"/>{tip.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 mb-2">{tip.description}</p>
                      <Badge variant="outline" className="text-xs bg-amber-100 dark:bg-amber-800/40 border-amber-300/40 dark:border-amber-600/40">{tip.action}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="p-6 bg-card/60 backdrop-blur">
              <h2 className="font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5"/>Role Keywords</h2>
              <ScrollArea className="h-72 pr-2">
                <div className="space-y-2">
                  {keywords.map(k => (
                    <div key={k.keyword} className="flex items-center justify-between text-sm px-3 py-2 rounded-md bg-muted/40">
                      <span>{k.keyword}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{width: `${Math.round(k.weight*100)}%`}}/>
                        </div>
                        <span className="text-[10px] text-muted-foreground">{Math.round(k.weight*100)}</span>
                      </div>
                    </div>
                  ))}
                  {keywords.length === 0 && <p className="text-xs text-muted-foreground">No keyword data for this role yet.</p>}
                </div>
              </ScrollArea>
            </Card>

            <Card className="p-6 bg-card/60 backdrop-blur">
              <h2 className="font-semibold mb-3">Action Verbs</h2>
              <div className="flex flex-wrap gap-2">
                {actionVerbs.slice(0,20).map(v => <Badge key={v} variant="secondary" className="text-xs">{v}</Badge>)}
              </div>
            </Card>

            <Card className="p-6 bg-card/60 backdrop-blur">
              <h2 className="font-semibold mb-3">Scoring Model</h2>
              <ul className="text-xs space-y-1 text-muted-foreground">
                <li><strong>Overall</strong> = Keywords(45%) + Verbs(15%) + Formatting(20%) + Length(20%)</li>
                <li>Heuristic, on-device only (no upload)</li>
                <li>Use suggestions to raise score above 85</li>
                <li>Future: PDF parsing & dynamic role models</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ATSAnalyzer;
