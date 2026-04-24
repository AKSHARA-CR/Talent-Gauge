import React, { useEffect, useState } from 'react';
import { useInterviewStore } from '@/store/useInterviewStore';
import { temporalAnalysisService } from '@/services/temporalAnalysisService';
import { EmotionPattern } from '@/store/useInterviewStore';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, Brain, Zap } from 'lucide-react';

export const EmotionTemporalPanel: React.FC = () => {
  const { currentEmotion, currentSession, isCalibrating, calibrationProgress } = useInterviewStore();
  const [summary, setSummary] = useState<any>(null);
  const [showCalibration, setShowCalibration] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      const emotionalSummary = temporalAnalysisService.getEmotionalSummary();
      setSummary(emotionalSummary);
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, []);

  const getTrendIcon = (trend: 'increasing' | 'decreasing' | 'stable') => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'decreasing':
        return <TrendingDown className="w-3 h-3 text-red-500" />;
      case 'stable':
        return <Minus className="w-3 h-3 text-gray-400" />;
    }
  };

  const getPatternIcon = (type: EmotionPattern['type']) => {
    switch (type) {
      case 'stress_spike':
        return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'confidence_drop':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      case 'engagement_loss':
        return <Brain className="w-4 h-4 text-yellow-500" />;
      case 'recovery':
        return <Zap className="w-4 h-4 text-blue-500" />;
      case 'sustained_positive':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getPatternColor = (type: EmotionPattern['type']) => {
    switch (type) {
      case 'stress_spike':
        return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'confidence_drop':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'engagement_loss':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'recovery':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'sustained_positive':
        return 'bg-green-50 border-green-200 text-green-700';
    }
  };

  const formatPatternType = (type: EmotionPattern['type']) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  if (isCalibrating) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 border border-blue-200">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-800">Calibrating Baseline...</h3>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${calibrationProgress}%` }}
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Establishing your normal emotional state. Stay relaxed!
        </p>
      </div>
    );
  }

  if (!summary || !summary.baseline) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Expanded Emotions Grid */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          Emotional State (8 Dimensions)
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Core Emotions */}
          {(['joy', 'confidence', 'stress', 'focus'] as const).map((emotion) => {
            const value = currentEmotion[emotion];
            const trend = summary.trends[emotion];
            const deviation = summary.deviations?.[emotion] || 0;
            
            return (
              <div key={emotion} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 capitalize">{emotion}</span>
                  {getTrendIcon(trend)}
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {Math.round(value * 100)}%
                  </span>
                  {Math.abs(deviation) > 0.1 && (
                    <span className={`text-xs font-medium ${deviation > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {deviation > 0 ? '+' : ''}{Math.round(deviation * 100)}%
                    </span>
                  )}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${value * 100}%` }}
                  />
                </div>
              </div>
            );
          })}

          {/* Expanded Emotions */}
          {(['engagement', 'frustration', 'surprise', 'boredom'] as const).map((emotion) => {
            const value = currentEmotion[emotion];
            const trend = summary.trends[emotion];
            const deviation = summary.deviations?.[emotion] || 0;
            
            return (
              <div key={emotion} className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-blue-700 capitalize flex items-center gap-1">
                    {emotion}
                    <span className="text-xs bg-blue-200 text-blue-800 px-1.5 py-0.5 rounded">NEW</span>
                  </span>
                  {getTrendIcon(trend)}
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {Math.round(value * 100)}%
                  </span>
                  {Math.abs(deviation) > 0.1 && (
                    <span className={`text-xs font-medium ${deviation > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {deviation > 0 ? '+' : ''}{Math.round(deviation * 100)}%
                    </span>
                  )}
                </div>
                <div className="w-full bg-blue-200 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${value * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detected Patterns */}
      {summary.patterns && summary.patterns.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-600" />
            Live Patterns Detected
          </h3>
          <div className="space-y-2">
            {summary.patterns.slice(0, 3).map((pattern: EmotionPattern, idx: number) => (
              <div
                key={idx}
                className={`rounded-lg p-3 border ${getPatternColor(pattern.type)}`}
              >
                <div className="flex items-start gap-2">
                  {getPatternIcon(pattern.type)}
                  <div className="flex-1">
                    <div className="font-semibold text-sm">
                      {formatPatternType(pattern.type)}
                    </div>
                    <div className="text-xs mt-1 opacity-80">
                      {pattern.context}
                    </div>
                    <div className="text-xs mt-1 font-medium">
                      Intensity: {Math.round(pattern.intensity * 100)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Baseline Comparison */}
      {summary.baseline && (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg shadow-md p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-2 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            Baseline Established
          </h3>
          <p className="text-xs text-gray-600">
            Your emotional baseline was calibrated at the start. Deviations help identify stress moments.
          </p>
        </div>
      )}
    </div>
  );
};
