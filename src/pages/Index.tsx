import { useInterviewStore } from '@/store/useInterviewStore';
import { InterviewSetup } from '@/components/InterviewSetup';
import { InterviewDashboard } from '@/components/InterviewDashboard';
import { InterviewReport } from '@/components/InterviewReport';

const Index = () => {
  const { currentSession } = useInterviewStore();

  // Show report if session is completed
  if (currentSession && currentSession.endTime) {
    return (
      <div className="animate-in fade-in-0 slide-in-from-right-5 duration-500">
        <InterviewReport />
      </div>
    );
  }

  // Show dashboard if session is active
  if (currentSession && currentSession.isActive) {
    return (
      <div className="animate-in fade-in-0 slide-in-from-left-5 duration-500">
        <InterviewDashboard />
      </div>
    );
  }

  // Show setup screen by default
  return (
    <div className="animate-in fade-in-0 zoom-in-95 duration-700">
      <InterviewSetup />
    </div>
  );
};

export default Index;
