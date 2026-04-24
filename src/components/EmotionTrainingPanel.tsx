import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Brain, Database, Play, Save, CheckCircle, Loader2 } from 'lucide-react';
import { emotionTrainingService } from '@/services/emotionTrainingService';

export const EmotionTrainingPanel = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [hasTrainedModel, setHasTrainedModel] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [totalEpochs, setTotalEpochs] = useState(10);
  const [trainingLogs, setTrainingLogs] = useState<string[]>([]);
  const [datasetInfo, setDatasetInfo] = useState({
    total: 0,
    processed: 0,
    isTraining: false
  });

  useEffect(() => {
    initializeService();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTraining) {
      interval = setInterval(() => {
        const progress = emotionTrainingService.getTrainingProgress();
        setDatasetInfo(progress);
        setTrainingProgress((progress.processed / progress.total) * 100);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTraining]);

  const initializeService = async () => {
    try {
      await emotionTrainingService.initializeTrainingData();
      
      // Try to load existing model
      const modelLoaded = await emotionTrainingService.loadModel();
      setHasTrainedModel(modelLoaded);
      
      setIsInitialized(true);
      addLog('✅ Emotion training service initialized');
      addLog(`📊 Dataset loaded: ${emotionTrainingService.getTrainingProgress().total} facial expressions`);
      
      if (modelLoaded) {
        addLog('🧠 Pre-trained model loaded from storage');
      }
    } catch (error) {
      addLog(`❌ Initialization failed: ${error}`);
    }
  };

  const startTraining = async () => {
    if (isTraining) return;
    
    setIsTraining(true);
    setTrainingProgress(0);
    setCurrentEpoch(0);
    addLog('🚀 Starting emotion recognition training...');
    addLog('📸 Processing facial expression images...');

    try {
      // Override console.log to capture training logs
      const originalLog = console.log;
      console.log = (...args) => {
        const message = args.join(' ');
        if (message.includes('Epoch')) {
          const epochMatch = message.match(/Epoch (\d+)\/(\d+)/);
          if (epochMatch) {
            setCurrentEpoch(parseInt(epochMatch[1]));
            setTotalEpochs(parseInt(epochMatch[2]));
          }
          addLog(`🔄 ${message}`);
        }
        originalLog(...args);
      };

      await emotionTrainingService.trainModel(totalEpochs, 8);
      
      // Restore original console.log
      console.log = originalLog;
      
      setHasTrainedModel(true);
      addLog('🎉 Training completed successfully!');
      addLog('💾 Model ready for emotion detection');
      
    } catch (error) {
      addLog(`❌ Training failed: ${error}`);
    } finally {
      setIsTraining(false);
      setTrainingProgress(100);
    }
  };

  const saveModel = async () => {
    try {
      await emotionTrainingService.saveModel();
      addLog('💾 Model saved to browser storage');
    } catch (error) {
      addLog(`❌ Save failed: ${error}`);
    }
  };

  const addLog = (message: string) => {
    setTrainingLogs(prev => [...prev.slice(-4), `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const getDatasetStats = () => {
    const total = datasetInfo.total;
    return {
      totalImages: total,
      maleSubjects: 20,
      femaleSubjects: 21,
      emotions: 5,
      variations: 'Multiple lighting conditions + stress variants'
    };
  };

  if (!isInitialized) {
    return (
      <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin mr-3" />
          <span className="text-lg">Initializing emotion training system...</span>
        </div>
      </Card>
    );
  }

  const stats = getDatasetStats();

  return (
    <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Brain className="w-6 h-6 text-blue-500" />
            AI Emotion Training
          </h3>
          <div className="flex items-center gap-2">
            {hasTrainedModel && (
              <Badge variant="outline" className="text-green-600 border-green-600">
                <CheckCircle className="w-3 h-3 mr-1" />
                Model Ready
              </Badge>
            )}
            <Badge variant="outline">
              <Database className="w-3 h-3 mr-1" />
              TFEID Dataset
            </Badge>
          </div>
        </div>

        {/* Dataset Information */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-500">{stats.totalImages}</div>
            <div className="text-xs text-muted-foreground">Total Images</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-purple-500">{stats.maleSubjects + stats.femaleSubjects}</div>
            <div className="text-xs text-muted-foreground">Subjects</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-orange-500">{stats.emotions}</div>
            <div className="text-xs text-muted-foreground">Emotions</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-green-500">HD</div>
            <div className="text-xs text-muted-foreground">Quality</div>
          </div>
        </div>

        {/* Training Progress */}
        {isTraining && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Training Progress</span>
              <span className="text-sm text-muted-foreground">
                Epoch {currentEpoch}/{totalEpochs}
              </span>
            </div>
            <Progress value={(currentEpoch / totalEpochs) * 100} className="h-2" />
            <div className="flex items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Training neural network on facial expressions...
            </div>
          </div>
        )}

        {/* Training Logs */}
        {trainingLogs.length > 0 && (
          <div className="bg-muted/20 rounded-lg p-4">
            <h4 className="text-sm font-semibold mb-2 text-foreground">Training Logs</h4>
            <div className="space-y-1 text-xs font-mono">
              {trainingLogs.map((log, index) => (
                <div key={index} className="text-muted-foreground">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={startTraining}
            disabled={isTraining}
            className="flex-1 flex items-center gap-2"
            variant={hasTrainedModel ? "outline" : "default"}
          >
            {isTraining ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {hasTrainedModel ? 'Retrain Model' : 'Train Model'}
          </Button>
          
          {hasTrainedModel && (
            <Button
              onClick={saveModel}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Model
            </Button>
          )}
        </div>

        {/* Information */}
        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
            <div className="space-y-2 text-sm">
              <div className="font-semibold text-blue-900 dark:text-blue-100">
                Enhanced Emotion Recognition
              </div>
              <div className="text-blue-700 dark:text-blue-300">
                This training will create a custom AI model using your facial expression dataset. 
                The trained model will provide more accurate emotion detection during interviews, 
                specifically tuned to recognize stress, confidence, and emotional states relevant to job interviews.
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant="secondary" className="text-xs">😠 Anger</Badge>
                <Badge variant="secondary" className="text-xs">🤢 Disgust</Badge>
                <Badge variant="secondary" className="text-xs">😨 Fear</Badge>
                <Badge variant="secondary" className="text-xs">😊 Happy</Badge>
                <Badge variant="secondary" className="text-xs">😐 Neutral</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
