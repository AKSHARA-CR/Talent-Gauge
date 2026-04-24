import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Brain, Camera, Mic, Database, Info, Zap } from 'lucide-react';
import { EmotionTrainingPanel } from '@/components/EmotionTrainingPanel';
import { useInterviewStore } from '@/store/useInterviewStore';

export const AdvancedSettings = () => {
  const { isDemoMode, isLowPowerMode, toggleDemo, toggleLowPower } = useInterviewStore();
  const [useCustomModel, setUseCustomModel] = useState(true);
  const [enableHighAccuracy, setEnableHighAccuracy] = useState(true);
  const [enableRealtimeAnalysis, setEnableRealtimeAnalysis] = useState(true);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="w-6 h-6 text-blue-500" />
        <h2 className="text-2xl font-bold text-foreground">Advanced Settings</h2>
        <Badge variant="outline" className="ml-auto">
          Enhanced with Custom Dataset
        </Badge>
      </div>

      <Tabs defaultValue="training" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="training" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            AI Training
          </TabsTrigger>
          <TabsTrigger value="detection" className="flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Face Detection
          </TabsTrigger>
          <TabsTrigger value="audio" className="flex items-center gap-2">
            <Mic className="w-4 h-4" />
            Audio Analysis
          </TabsTrigger>
          <TabsTrigger value="dataset" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Dataset Info
          </TabsTrigger>
        </TabsList>

        <TabsContent value="training" className="space-y-6">
          <EmotionTrainingPanel />
        </TabsContent>

        <TabsContent value="detection" className="space-y-6">
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Face Detection Settings
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">Use Custom Emotion Model</h4>
                  <p className="text-sm text-muted-foreground">
                    Use the trained model from your facial expression dataset for better accuracy
                  </p>
                </div>
                <Switch
                  checked={useCustomModel}
                  onCheckedChange={setUseCustomModel}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">High Accuracy Mode</h4>
                  <p className="text-sm text-muted-foreground">
                    Use higher resolution face detection (may impact performance)
                  </p>
                </div>
                <Switch
                  checked={enableHighAccuracy}
                  onCheckedChange={setEnableHighAccuracy}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">Real-time Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    Continuously analyze emotions during interview (10fps)
                  </p>
                </div>
                <Switch
                  checked={enableRealtimeAnalysis}
                  onCheckedChange={setEnableRealtimeAnalysis}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">Demo Mode</h4>
                  <p className="text-sm text-muted-foreground">
                    Use simulated data instead of real camera input
                  </p>
                </div>
                <Switch
                  checked={isDemoMode}
                  onCheckedChange={toggleDemo}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">Low Power Mode</h4>
                  <p className="text-sm text-muted-foreground">
                    Reduce processing frequency to save battery
                  </p>
                </div>
                <Switch
                  checked={isLowPowerMode}
                  onCheckedChange={toggleLowPower}
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="audio" className="space-y-6">
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Mic className="w-5 h-5" />
              Audio Analysis Settings
            </h3>
            
            <div className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">Current Configuration</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Sample Rate:</span>
                    <span className="ml-2 font-mono">44.1kHz</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Update Rate:</span>
                    <span className="ml-2 font-mono">~12fps</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Analysis:</span>
                    <span className="ml-2">RMS Volume, FFT Pitch</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Features:</span>
                    <span className="ml-2">Speech Detection, WPM</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                      Enhanced Audio Processing
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Our audio analysis uses advanced algorithms to detect speaking patterns, 
                      measure vocal variety, and identify speech characteristics that correlate 
                      with confidence and stress levels during interviews.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="dataset" className="space-y-6">
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Database className="w-5 h-5" />
              Facial Expression Dataset
            </h3>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-foreground">Dataset Overview</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Subjects:</span>
                      <span className="font-medium">41 people</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gender Distribution:</span>
                      <span className="font-medium">21 Female, 20 Male</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Images:</span>
                      <span className="font-medium">~700+ expressions</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Image Quality:</span>
                      <span className="font-medium">High Definition</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-foreground">Expressions Covered</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Badge variant="outline" className="justify-center">😠 Angry</Badge>
                    <Badge variant="outline" className="justify-center">🤢 Disgust</Badge>
                    <Badge variant="outline" className="justify-center">😨 Fear</Badge>
                    <Badge variant="outline" className="justify-center">😊 Happy</Badge>
                    <Badge variant="outline" className="justify-center">😐 Neutral</Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Special Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h5 className="font-medium text-sm mb-2">📸 Multiple Lighting Conditions</h5>
                    <p className="text-xs text-muted-foreground">
                      Each expression captured under different lighting scenarios to improve model robustness
                    </p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h5 className="font-medium text-sm mb-2">🎭 Stress Variations</h5>
                    <p className="text-xs text-muted-foreground">
                      Separate stress and non-stress versions for interview-specific emotion detection
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-4 border border-green-200 dark:border-green-800">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                      Why This Improves Your Interview Practice
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      By training on this diverse facial expression dataset, the AI learns to recognize 
                      subtle emotional cues that are crucial for interview success. It can detect when 
                      you appear confident vs. nervous, engaged vs. distracted, and provide real-time 
                      feedback to help you improve your interview performance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
