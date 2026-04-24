import { useState, useEffect } from 'react';
import { faceDetectionService } from '@/services/faceDetectionService';

export const useFaceDetection = () => {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initializeModel = async () => {
    if (isModelLoaded) return true;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const success = await faceDetectionService.initialize();
      setIsModelLoaded(success);
      
      if (!success) {
        setError('Failed to load AI model. Using simulated analysis.');
      }
      
      return success;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`AI model error: ${errorMessage}`);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      faceDetectionService.dispose();
    };
  }, []);

  return {
    isModelLoaded,
    isLoading,
    error,
    initializeModel,
  };
};
