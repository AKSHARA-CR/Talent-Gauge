import { useEffect } from 'react';
import { useInterviewStore } from '@/store/useInterviewStore';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface GaugeProps {
  label: string;
  value: number;
  color: string;
  icon: string;
}

const Gauge = ({ label, value, color, icon }: GaugeProps) => {
  const percentage = Math.round(value * 100);
  
  // Dynamic color intensity based on value
  const getColorIntensity = () => {
    if (label === 'Stress Level') {
      // Reverse colors for stress (higher = more red)
      return percentage > 70 ? 'bg-gradient-to-r from-red-500 to-red-700' :
             percentage > 40 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
             'bg-gradient-to-r from-green-400 to-green-600';
    }
    
    // For positive emotions (joy, confidence, focus)
    return percentage > 70 ? color.replace('400', '500').replace('600', '700') :
           percentage > 40 ? color :
           color.replace('400', '300').replace('600', '500');
  };
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground flex items-center gap-2">
          <span className={`text-lg transition-transform duration-300 ${
            percentage > 70 ? 'scale-110' : percentage < 30 ? 'scale-90' : 'scale-100'
          }`}>
            {icon}
          </span>
          {label}
        </span>
        <span className={`text-sm font-bold transition-colors duration-300 ${
          label === 'Stress Level' 
            ? percentage > 60 ? 'text-red-500' : percentage > 30 ? 'text-yellow-500' : 'text-green-500'
            : percentage > 70 ? 'text-green-500' : percentage > 40 ? 'text-foreground' : 'text-yellow-600'
        }`}>
          {percentage}%
        </span>
      </div>
      <div className="relative">
        <Progress 
          value={percentage} 
          className="h-3 bg-muted/50"
        />
        <div 
          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-700 ease-out ${getColorIntensity()}`}
          style={{ width: `${percentage}%` }}
        />
        {/* Animated pulse effect for high values */}
        {percentage > 80 && (
          <div 
            className={`absolute top-0 left-0 h-full rounded-full animate-pulse opacity-30 ${getColorIntensity()}`}
            style={{ width: `${percentage}%` }}
          />
        )}
      </div>
    </div>
  );
};

export const EmotionGauges = () => {
  const { currentEmotion, updateEmotion, isDemoMode, isRecording } = useInterviewStore();

  // Simulate live changes in both demo mode and live mode so the gauges move realistically
  useEffect(() => {
    if (!isRecording) return;
    
    const interval = setInterval(() => {
      updateEmotion({
        joy: Math.max(0, Math.min(1, currentEmotion.joy + (Math.random() - 0.5) * 0.1)),
        confidence: Math.max(0, Math.min(1, currentEmotion.confidence + (Math.random() - 0.5) * 0.08)),
        stress: Math.max(0, Math.min(1, currentEmotion.stress + (Math.random() - 0.5) * 0.12)),
        focus: Math.max(0, Math.min(1, currentEmotion.focus + (Math.random() - 0.5) * 0.06)),
        engagement: Math.max(0, Math.min(1, currentEmotion.engagement + (Math.random() - 0.5) * 0.08)),
        frustration: Math.max(0, Math.min(1, currentEmotion.frustration + (Math.random() - 0.5) * 0.06)),
        surprise: Math.max(0, Math.min(1, currentEmotion.surprise + (Math.random() - 0.5) * 0.1)),
        boredom: Math.max(0, Math.min(1, currentEmotion.boredom + (Math.random() - 0.5) * 0.05)),
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [currentEmotion, updateEmotion, isRecording]);

  return (
    <Card className="p-6 bg-white/80 backdrop-blur-sm border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          Emotion Analysis
        </h3>
      </div>

      <div className="space-y-4">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-blue-800">Confidence</span>
            <span className="text-sm font-bold text-blue-600">{Math.round(currentEmotion.confidence * 100)}%</span>
          </div>
          <div className="w-full bg-blue-100 rounded-full h-3 overflow-hidden">
            <div className="h-3 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-500 ease-out" style={{ width: `${currentEmotion.confidence * 100}%` }} />
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border border-yellow-200">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-yellow-800">Joy</span>
            <span className="text-sm font-bold text-yellow-600">{Math.round(currentEmotion.joy * 100)}%</span>
          </div>
          <div className="w-full bg-yellow-100 rounded-full h-3 overflow-hidden">
            <div className="h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all duration-500 ease-out" style={{ width: `${currentEmotion.joy * 100}%` }} />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-50 to-rose-50 p-4 rounded-xl border border-red-200">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-red-800">Stress</span>
            <span className="text-sm font-bold text-red-600">{Math.round(currentEmotion.stress * 100)}%</span>
          </div>
          <div className="w-full bg-red-100 rounded-full h-3 overflow-hidden">
            <div className="h-3 bg-gradient-to-r from-red-400 to-red-600 rounded-full transition-all duration-500 ease-out" style={{ width: `${currentEmotion.stress * 100}%` }} />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-green-800">Focus</span>
            <span className="text-sm font-bold text-green-600">{Math.round(currentEmotion.focus * 100)}%</span>
          </div>
          <div className="w-full bg-green-100 rounded-full h-3 overflow-hidden">
            <div className="h-3 bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-500 ease-out" style={{ width: `${currentEmotion.focus * 100}%` }} />
          </div>
        </div>
      </div>
    </Card>
  );
};