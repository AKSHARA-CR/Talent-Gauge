import { InterviewSession, FeedbackItem } from '@/store/useInterviewStore';

export interface StoredReport {
  id: string;
  sessionId: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  scores: {
    overall: number;
    confidence: number;
    clarity: number;
    pace: number;
  };
  createdAt: string;
}

class LocalStorageService {
  private readonly SESSIONS_KEY = 'talent-gauge-sessions';
  private readonly REPORTS_KEY = 'talent-gauge-reports';
  private readonly SETTINGS_KEY = 'talent-gauge-settings';

  // Session Management
  saveSession(session: InterviewSession): void {
    try {
      const sessions = this.getSessions();
      const existingIndex = sessions.findIndex(s => s.id === session.id);
      
      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
      } else {
        sessions.push(session);
      }
      
      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }

  getSessions(): InterviewSession[] {
    try {
      const stored = localStorage.getItem(this.SESSIONS_KEY);
      if (!stored) return [];
      
      const sessions = JSON.parse(stored);
      // Convert date strings back to Date objects
      return sessions.map((session: any) => ({
        ...session,
        startTime: new Date(session.startTime),
        endTime: session.endTime ? new Date(session.endTime) : undefined,
      }));
    } catch (error) {
      console.error('Failed to load sessions:', error);
      return [];
    }
  }

  getSession(id: string): InterviewSession | null {
    const sessions = this.getSessions();
    return sessions.find(s => s.id === id) || null;
  }

  deleteSession(id: string): void {
    try {
      const sessions = this.getSessions().filter(s => s.id !== id);
      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(sessions));
      
      // Also delete related report
      this.deleteReport(id);
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  // Report Management
  saveReport(report: StoredReport): void {
    try {
      const reports = this.getReports();
      const existingIndex = reports.findIndex(r => r.sessionId === report.sessionId);
      
      if (existingIndex >= 0) {
        reports[existingIndex] = report;
      } else {
        reports.push(report);
      }
      
      localStorage.setItem(this.REPORTS_KEY, JSON.stringify(reports));
    } catch (error) {
      console.error('Failed to save report:', error);
    }
  }

  getReports(): StoredReport[] {
    try {
      const stored = localStorage.getItem(this.REPORTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load reports:', error);
      return [];
    }
  }

  getReport(sessionId: string): StoredReport | null {
    const reports = this.getReports();
    return reports.find(r => r.sessionId === sessionId) || null;
  }

  deleteReport(sessionId: string): void {
    try {
      const reports = this.getReports().filter(r => r.sessionId !== sessionId);
      localStorage.setItem(this.REPORTS_KEY, JSON.stringify(reports));
    } catch (error) {
      console.error('Failed to delete report:', error);
    }
  }

  // Settings Management
  saveSettings(settings: Record<string, any>): void {
    try {
      const currentSettings = this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  getSettings(): Record<string, any> {
    try {
      const stored = localStorage.getItem(this.SETTINGS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Failed to load settings:', error);
      return {};
    }
  }

  // Utilities
  clearAllData(): void {
    try {
      localStorage.removeItem(this.SESSIONS_KEY);
      localStorage.removeItem(this.REPORTS_KEY);
      localStorage.removeItem(this.SETTINGS_KEY);
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  }

  getStorageUsage(): { used: number; available: number } {
    try {
      const totalSize = new Blob(Object.values(localStorage)).size;
      const available = 5 * 1024 * 1024; // 5MB typical limit
      return { used: totalSize, available };
    } catch (error) {
      return { used: 0, available: 5 * 1024 * 1024 };
    }
  }

  exportData(): string {
    return JSON.stringify({
      sessions: this.getSessions(),
      reports: this.getReports(),
      settings: this.getSettings(),
      exportedAt: new Date().toISOString(),
    }, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.sessions) {
        localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(data.sessions));
      }
      if (data.reports) {
        localStorage.setItem(this.REPORTS_KEY, JSON.stringify(data.reports));
      }
      if (data.settings) {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(data.settings));
      }
      
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}

export const localStorageService = new LocalStorageService();