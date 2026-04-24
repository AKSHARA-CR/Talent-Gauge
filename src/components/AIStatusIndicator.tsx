import { useInterviewStore } from '@/store/useInterviewStore';
import { Badge } from '@/components/ui/badge';
import { Brain, Camera, Zap } from 'lucide-react';

export const AIStatusIndicator = () => {
  const { isDemoMode, isLowPowerMode } = useInterviewStore();

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {isDemoMode ? (
        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">
          <Zap className="w-3 h-3 mr-1" />
          Demo Mode
        </Badge>
      ) : (
        <Badge variant="outline" className="bg-success/10 text-success border-success/30">
          <Brain className="w-3 h-3 mr-1" />
          AI Active
        </Badge>
      )}
      
      {isLowPowerMode && (
        <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/30">
          <Zap className="w-3 h-3 mr-1" />
          Low Power
        </Badge>
      )}
      
      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
        <Camera className="w-3 h-3 mr-1" />
        Live Analysis
      </Badge>
    </div>
  );
};
