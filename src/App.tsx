import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import { ATSAnalyzer } from "./ats/pages/ATSAnalyzer";
import { CoursesPage } from "./courses/pages/CoursesPage";
import { CourseDetailPage } from "./courses/pages/CourseDetailPage";
import { LessonViewerPage } from "./courses/pages/LessonViewerPage";
import { InterviewHistoryPage } from "./pages/InterviewHistoryPage";
import { QuickPracticePage } from "./pages/QuickPracticePage";
import { UserProfilePage } from "./pages/UserProfilePage";
import NotFound from "./pages/NotFound";
import { ResumeGallery } from "./components/ResumeGallery";
import { useEffect } from "react";
import { useInterviewStore } from "@/store/useInterviewStore";

const queryClient = new QueryClient();

const ThemeApplier = ({ children }: { children: React.ReactNode }) => {
  const { theme } = useInterviewStore();
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ThemeApplier>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/resumes" element={<ResumeGallery />} />
              <Route path="/ats" element={<ATSAnalyzer />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:courseId" element={<CourseDetailPage />} />
              <Route path="/courses/:courseId/lesson/:lessonId" element={<LessonViewerPage />} />
              <Route path="/history" element={<InterviewHistoryPage />} />
              <Route path="/quick-practice" element={<QuickPracticePage />} />
              <Route path="/profile" element={<UserProfilePage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ThemeApplier>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
