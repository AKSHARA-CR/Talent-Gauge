import { EmotionData, EmotionBaseline, EmotionPattern } from '@/store/useInterviewStore';

/**
 * Temporal Analysis Service
 * Tracks emotion patterns over time, detects anomalies, and provides context-aware insights
 */
class TemporalAnalysisService {
  private emotionHistory: EmotionData[] = [];
  private baseline: EmotionBaseline | null = null;
  private calibrationSamples: EmotionData[] = [];
  private readonly CALIBRATION_DURATION = 5000; // 5 seconds
  private readonly PATTERN_DETECTION_WINDOW = 10000; // 10 seconds
  private readonly DEVIATION_THRESHOLD = 0.25; // 25% deviation from baseline

  /**
   * Start calibration phase to establish user's baseline emotional state
   */
  startCalibration(): void {
    this.calibrationSamples = [];
    console.log('🎯 Starting emotion baseline calibration...');
  }

  /**
   * Add emotion sample during calibration
   */
  addCalibrationSample(emotion: EmotionData): number {
    this.calibrationSamples.push(emotion);
    const progress = Math.min(
      (this.calibrationSamples.length / (this.CALIBRATION_DURATION / 500)) * 100,
      100
    );
    return progress;
  }

  /**
   * Complete calibration and calculate baseline
   */
  completeCalibration(): EmotionBaseline | null {
    if (this.calibrationSamples.length < 5) {
      console.warn('Not enough calibration samples');
      return null;
    }

    const baseline: EmotionBaseline = {
      joy: this.average(this.calibrationSamples, 'joy'),
      confidence: this.average(this.calibrationSamples, 'confidence'),
      stress: this.average(this.calibrationSamples, 'stress'),
      focus: this.average(this.calibrationSamples, 'focus'),
      engagement: this.average(this.calibrationSamples, 'engagement'),
      frustration: this.average(this.calibrationSamples, 'frustration'),
      surprise: this.average(this.calibrationSamples, 'surprise'),
      boredom: this.average(this.calibrationSamples, 'boredom'),
      calibratedAt: Date.now(),
    };

    this.baseline = baseline;
    console.log('✅ Baseline calibrated:', baseline);
    return baseline;
  }

  /**
   * Add emotion to history for temporal tracking
   */
  trackEmotion(emotion: EmotionData): void {
    const emotionWithTimestamp = {
      ...emotion,
      timestamp: emotion.timestamp || Date.now(),
    };
    
    this.emotionHistory.push(emotionWithTimestamp);

    // Keep only recent history (last 2 minutes)
    const twoMinutesAgo = Date.now() - 120000;
    this.emotionHistory = this.emotionHistory.filter(
      e => (e.timestamp || 0) > twoMinutesAgo
    );
  }

  /**
   * Detect emotional patterns based on recent history
   */
  detectPatterns(): EmotionPattern[] {
    if (!this.baseline || this.emotionHistory.length < 5) {
      return [];
    }

    const patterns: EmotionPattern[] = [];
    const now = Date.now();
    const recentWindow = this.emotionHistory.filter(
      e => (e.timestamp || 0) > now - this.PATTERN_DETECTION_WINDOW
    );

    if (recentWindow.length === 0) return [];

    // Detect stress spike
    const avgStress = this.average(recentWindow, 'stress');
    if (avgStress > this.baseline.stress + this.DEVIATION_THRESHOLD) {
      patterns.push({
        type: 'stress_spike',
        startTime: recentWindow[0].timestamp || now,
        endTime: now,
        intensity: avgStress - this.baseline.stress,
        context: 'Elevated stress detected',
      });
    }

    // Detect confidence drop
    const avgConfidence = this.average(recentWindow, 'confidence');
    if (avgConfidence < this.baseline.confidence - this.DEVIATION_THRESHOLD) {
      patterns.push({
        type: 'confidence_drop',
        startTime: recentWindow[0].timestamp || now,
        endTime: now,
        intensity: this.baseline.confidence - avgConfidence,
        context: 'Confidence decreased significantly',
      });
    }

    // Detect engagement loss
    const avgEngagement = this.average(recentWindow, 'engagement');
    if (avgEngagement < this.baseline.engagement - this.DEVIATION_THRESHOLD) {
      patterns.push({
        type: 'engagement_loss',
        startTime: recentWindow[0].timestamp || now,
        endTime: now,
        intensity: this.baseline.engagement - avgEngagement,
        context: 'Engagement level dropping',
      });
    }

    // Detect recovery (stress decreasing, confidence increasing)
    if (recentWindow.length >= 5) {
      const firstHalf = recentWindow.slice(0, Math.floor(recentWindow.length / 2));
      const secondHalf = recentWindow.slice(Math.floor(recentWindow.length / 2));
      
      const stressDecreasing = 
        this.average(secondHalf, 'stress') < this.average(firstHalf, 'stress') - 0.15;
      const confidenceIncreasing = 
        this.average(secondHalf, 'confidence') > this.average(firstHalf, 'confidence') + 0.15;

      if (stressDecreasing && confidenceIncreasing) {
        patterns.push({
          type: 'recovery',
          startTime: recentWindow[0].timestamp || now,
          endTime: now,
          intensity: 0.5,
          context: 'Emotional recovery in progress',
        });
      }
    }

    // Detect sustained positive state
    const avgJoy = this.average(recentWindow, 'joy');
    if (
      avgJoy > this.baseline.joy + 0.15 &&
      avgConfidence > this.baseline.confidence + 0.1 &&
      avgStress < this.baseline.stress
    ) {
      patterns.push({
        type: 'sustained_positive',
        startTime: recentWindow[0].timestamp || now,
        endTime: now,
        intensity: 0.7,
        context: 'Maintaining positive emotional state',
      });
    }

    return patterns;
  }

  /**
   * Get deviation from baseline for current emotion
   */
  getDeviationFromBaseline(emotion: EmotionData): {
    [key: string]: number;
  } | null {
    if (!this.baseline) return null;

    return {
      joy: emotion.joy - this.baseline.joy,
      confidence: emotion.confidence - this.baseline.confidence,
      stress: emotion.stress - this.baseline.stress,
      focus: emotion.focus - this.baseline.focus,
      engagement: emotion.engagement - this.baseline.engagement,
      frustration: emotion.frustration - this.baseline.frustration,
      surprise: emotion.surprise - this.baseline.surprise,
      boredom: emotion.boredom - this.baseline.boredom,
    };
  }

  /**
   * Get emotion trend (increasing/decreasing/stable)
   */
  getEmotionTrend(emotionKey: keyof EmotionData, windowSeconds: number = 30): 'increasing' | 'decreasing' | 'stable' {
    const cutoff = Date.now() - windowSeconds * 1000;
    const recentEmotions = this.emotionHistory.filter(e => (e.timestamp || 0) > cutoff);

    if (recentEmotions.length < 3) return 'stable';

    const values = recentEmotions.map(e => e[emotionKey] as number);
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const difference = avgSecond - avgFirst;

    if (difference > 0.1) return 'increasing';
    if (difference < -0.1) return 'decreasing';
    return 'stable';
  }

  /**
   * Get comprehensive emotional summary
   */
  getEmotionalSummary(): {
    currentState: EmotionData | null;
    baseline: EmotionBaseline | null;
    deviations: { [key: string]: number } | null;
    patterns: EmotionPattern[];
    trends: { [key: string]: 'increasing' | 'decreasing' | 'stable' };
  } {
    const currentState = this.emotionHistory[this.emotionHistory.length - 1] || null;
    const deviations = currentState ? this.getDeviationFromBaseline(currentState) : null;
    const patterns = this.detectPatterns();

    return {
      currentState,
      baseline: this.baseline,
      deviations,
      patterns,
      trends: {
        joy: this.getEmotionTrend('joy'),
        confidence: this.getEmotionTrend('confidence'),
        stress: this.getEmotionTrend('stress'),
        focus: this.getEmotionTrend('focus'),
        engagement: this.getEmotionTrend('engagement'),
        frustration: this.getEmotionTrend('frustration'),
        surprise: this.getEmotionTrend('surprise'),
        boredom: this.getEmotionTrend('boredom'),
      },
    };
  }

  /**
   * Reset all tracking data
   */
  reset(): void {
    this.emotionHistory = [];
    this.baseline = null;
    this.calibrationSamples = [];
  }

  /**
   * Helper: Calculate average for an emotion key
   */
  private average(emotions: EmotionData[], key: keyof EmotionData): number {
    if (emotions.length === 0) return 0.5;
    const values = emotions.map(e => e[key] as number).filter(v => typeof v === 'number');
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  /**
   * Get baseline if available
   */
  getBaseline(): EmotionBaseline | null {
    return this.baseline;
  }

  /**
   * Get full emotion history
   */
  getHistory(): EmotionData[] {
    return [...this.emotionHistory];
  }
}

export const temporalAnalysisService = new TemporalAnalysisService();
