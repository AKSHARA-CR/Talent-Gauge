import { useEffect } from 'react';
import { useInterviewStore } from '@/store/useInterviewStore';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Mic, Smile } from 'lucide-react';

export const AudioMetrics = () => {
  const { currentAudio, updateAudio, isDemoMode, isRecording, currentEmotion } = useInterviewStore();

  // FIX: Only simulate audio metrics in demo mode, NOT filler words
  // Filler words are now counted accurately from actual speech in LiveTranscript.tsx
  useEffect(() => {
    if (!isRecording || !isDemoMode) return;
    
    const interval = setInterval(() => {
      // Only update volume and pitch in demo mode - speaking rate and filler words come from real speech analysis
      updateAudio({
        ...currentAudio,
        volumeLevel: Math.max(0.1, Math.min(1, currentAudio.volumeLevel + (Math.random() - 0.5) * 0.15)),
        pitchVariance: Math.max(0, Math.min(1, currentAudio.pitchVariance + (Math.random() - 0.5) * 0.12)),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentAudio, updateAudio, isRecording, isDemoMode]);

  // Calculate facial expression accuracy based on emotion detection
  const facialAccuracy = Math.round(
    ((currentEmotion.confidence + currentEmotion.focus + currentEmotion.joy + (1 - currentEmotion.stress)) / 4) * 100
  );

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-3 rounded-xl shadow-lg">
          <Mic className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">Audio Analysis</h3>
          <p className="text-sm text-gray-600">Real-time voice metrics</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {/* Speaking Rate */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-blue-700">Speaking Rate</span>
            <span className="text-lg font-bold text-blue-800">{Math.round(currentAudio.speakingRate)} WPM</span>
          </div>
          <div className="h-2 bg-blue-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500"
              style={{ width: `${(currentAudio.speakingRate / 200) * 100}%` }}
            />
          </div>
        </div>
        
        {/* Volume Level */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-green-700">Volume Level</span>
            <span className="text-lg font-bold text-green-800">{Math.round(currentAudio.volumeLevel * 100)}%</span>
          </div>
          <div className="h-2 bg-green-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500"
              style={{ width: `${currentAudio.volumeLevel * 100}%` }}
            />
          </div>
        </div>
        
        {/* Pitch Variance */}
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-200">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-purple-700">Pitch Variance</span>
            <span className="text-lg font-bold text-purple-800">{Math.round(currentAudio.pitchVariance * 100)}%</span>
          </div>
          <div className="h-2 bg-purple-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
              style={{ width: `${currentAudio.pitchVariance * 100}%` }}
            />
          </div>
        </div>
        
        {/* Filler Words - Now with progress bar */}
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border border-orange-200">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-orange-700">Filler Words</span>
            <span className={`text-2xl font-bold ${
              currentAudio.fillerWords > 5 ? 'text-red-600' : 
              currentAudio.fillerWords > 2 ? 'text-orange-600' : 'text-green-600'
            }`}>
              {currentAudio.fillerWords}
            </span>
          </div>
          <div className="h-2 bg-orange-200 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${
                currentAudio.fillerWords > 5 ? 'bg-gradient-to-r from-red-400 to-red-600' : 
                currentAudio.fillerWords > 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600' : 
                'bg-gradient-to-r from-green-400 to-green-600'
              }`}
              style={{ width: `${Math.min(currentAudio.fillerWords * 10, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">um, uh, like, you know...</p>
        </div>

        {/* Facial Expression Accuracy - NEW */}
        <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-200">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-pink-700 flex items-center gap-2">
              <Smile className="h-4 w-4" />
              Facial Expression
            </span>
            <span className={`text-lg font-bold ${
              facialAccuracy > 70 ? 'text-green-600' : 
              facialAccuracy > 50 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {facialAccuracy}%
            </span>
          </div>
          <div className="h-2 bg-pink-200 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${
                facialAccuracy > 70 ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                facialAccuracy > 50 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 
                'bg-gradient-to-r from-red-400 to-red-600'
              }`}
              style={{ width: `${facialAccuracy}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">Based on confidence, focus & emotion</p>
        </div>
      </div>
    </div>
  );
};