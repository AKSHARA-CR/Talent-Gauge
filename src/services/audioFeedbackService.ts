class AudioFeedbackSystem {
  private synthesis: SpeechSynthesis;
  private isEnabled = true;
  private lastFeedbackTime = 0;
  private feedbackCooldown = 8000; // 8 seconds between similar feedback
  private feedbackHistory: Set<string> = new Set();

  // Predefined feedback messages
  private feedbackMessages = {
    grammar: [
      "Please look after your grammar",
      "Mind your grammar usage",
      "Check your sentence structure",
      "Review your grammar"
    ],
    confidence: [
      "Work on building your confidence",
      "Speak with more certainty",
      "Sound more confident",
      "Be more assertive in your speech",
      "Express yourself with confidence"
    ],
    fluency: [
      "Be more fluent",
      "Try to reduce pauses",
      "Speak more smoothly",
      "Maintain your speech flow",
      "Keep your momentum going"
    ],
    pace: [
      "Slow down your speaking pace",
      "Speed up a little",
      "Maintain a steady pace"
    ],
    volume: [
      "Speak a bit louder",
      "Your voice is too quiet",
      "Project your voice better"
    ],
    fillerWords: [
      "Avoid filler words",
      "Reduce um and uh",
      "Speak more directly"
    ]
  };

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.loadVoiceSettings();
  }

  private loadVoiceSettings() {
    // Wait for voices to load
    if (this.synthesis.getVoices().length === 0) {
      this.synthesis.addEventListener('voiceschanged', () => {
        this.loadVoiceSettings();
      });
    }
  }

  private getRandomMessage(category: keyof typeof this.feedbackMessages): string {
    const messages = this.feedbackMessages[category];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  private canProvideFeedback(message: string): boolean {
    const currentTime = Date.now();
    
    // Check cooldown
    if (currentTime - this.lastFeedbackTime < this.feedbackCooldown) {
      return false;
    }

    // Check if similar feedback was given recently
    const messageKey = message.toLowerCase().replace(/[^a-z]/g, '');
    if (this.feedbackHistory.has(messageKey)) {
      return false;
    }

    return true;
  }

  private speakFeedback(message: string, priority: 'low' | 'medium' | 'high' = 'medium') {
    if (!this.isEnabled) return;

    // Cancel current speech for high priority messages
    if (priority === 'high' && this.synthesis.speaking) {
      this.synthesis.cancel();
    }

    // Don't interrupt for low priority
    if (priority === 'low' && this.synthesis.speaking) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(message);
    
    // Configure voice settings based on priority
    switch (priority) {
      case 'high':
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.volume = 0.9;
        break;
      case 'medium':
        utterance.rate = 0.8;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;
        break;
      case 'low':
        utterance.rate = 0.7;
        utterance.pitch = 0.9;
        utterance.volume = 0.7;
        break;
    }

    // Select appropriate voice
    const voices = this.synthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Female') || 
      voice.name.includes('Google') ||
      voice.lang.startsWith('en')
    ) || voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    // Track feedback
    const messageKey = message.toLowerCase().replace(/[^a-z]/g, '');
    this.feedbackHistory.add(messageKey);
    this.lastFeedbackTime = Date.now();

    // Clear history after 30 seconds
    setTimeout(() => {
      this.feedbackHistory.delete(messageKey);
    }, 30000);

    utterance.onend = () => {
      console.log('Feedback delivered:', message);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
    };

    this.synthesis.speak(utterance);
  }

  // Public methods for different types of feedback
  public provideGrammarFeedback(specificIssue?: string) {
    if (!this.canProvideFeedback('grammar')) return;
    
    const message = specificIssue || this.getRandomMessage('grammar');
    this.speakFeedback(message, 'high');
  }

  public provideConfidenceFeedback(confidenceLevel: number) {
    if (!this.canProvideFeedback('confidence')) return;
    
    let message = this.getRandomMessage('confidence');
    
    // Customize message based on confidence level
    if (confidenceLevel < 0.3) {
      message = "You sound uncertain. Speak with more authority";
    } else if (confidenceLevel < 0.5) {
      message = "Work on building your confidence";
    }
    
    this.speakFeedback(message, 'medium');
  }

  public provideFluencyFeedback(fluencyScore: number, pauseCount: number, avgPauseLength: number) {
    if (!this.canProvideFeedback('fluency')) return;
    
    let message = this.getRandomMessage('fluency');
    
    // Customize based on specific fluency issues
    if (avgPauseLength > 3000) {
      message = "You're pausing too long. Keep the conversation flowing";
    } else if (pauseCount > 10) {
      message = "Too many pauses. Try to speak more continuously";
    } else if (fluencyScore < 0.4) {
      message = "Be more fluent. Connect your thoughts smoothly";
    }
    
    this.speakFeedback(message, 'medium');
  }

  public providePaceFeedback(wordsPerMinute: number) {
    // Pace feedback is now only shown in the UI (RealTimeFeedback component)
    // No audio alerts for pace to avoid interrupting the user
    return;
  }

  public provideVolumeFeedback(volumeLevel: number) {
    if (!this.canProvideFeedback('volume')) return;
    
    if (volumeLevel < 0.3) {
      const message = this.getRandomMessage('volume');
      this.speakFeedback(message, 'medium');
    }
  }

  public provideFillerWordFeedback(fillerWordCount: number) {
    if (!this.canProvideFeedback('fillerWords')) return;
    
    if (fillerWordCount > 5) {
      const message = this.getRandomMessage('fillerWords');
      this.speakFeedback(message, 'low');
    }
  }

  // Advanced feedback for specific patterns
  public provideCustomFeedback(
    message: string, 
    priority: 'low' | 'medium' | 'high' = 'medium',
    force = false
  ) {
    if (!force && !this.canProvideFeedback(message)) return;
    this.speakFeedback(message, priority);
  }

  // Control methods
  public enable() {
    this.isEnabled = true;
  }

  public disable() {
    this.isEnabled = false;
    if (this.synthesis.speaking) {
      this.synthesis.cancel();
    }
  }

  public stopCurrentFeedback() {
    if (this.synthesis.speaking) {
      this.synthesis.cancel();
    }
  }

  public setCooldown(milliseconds: number) {
    this.feedbackCooldown = milliseconds;
  }

  public isCurrentlySpeaking(): boolean {
    return this.synthesis.speaking;
  }

  public clearHistory() {
    this.feedbackHistory.clear();
    this.lastFeedbackTime = 0;
  }
}

export default new AudioFeedbackSystem();
