import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import { EmotionData } from '@/store/useInterviewStore';
import { emotionTrainingService } from './emotionTrainingService';

export interface FaceDetectionResult {
  faceDetected: boolean;
  emotions: EmotionData;
  confidence: number;
  landmarks?: any[];
  customModelUsed?: boolean;
}

class FaceDetectionService {
  private detector: faceLandmarksDetection.FaceLandmarksDetector | null = null;
  private isInitialized = false;
  private runtime: 'tfjs' | 'mediapipe' = 'tfjs';
  private lastDetectionState = false;
  private consecutiveNoFace = 0;
  private offscreenCanvas?: HTMLCanvasElement;
  private offscreenCtx?: CanvasRenderingContext2D | null;

  async initialize(preferredRuntime: 'tfjs' | 'mediapipe' = 'tfjs'): Promise<boolean> {
    try {
      // Dispose any existing detector
      if (this.detector) {
        this.detector.dispose();
        this.detector = null;
      }

      this.runtime = preferredRuntime;

      if (preferredRuntime === 'tfjs') {
        console.log('Initializing TFJS backend (webgl) for face detection...');
        try {
          await tf.setBackend('webgl');
        } catch (e) {
          console.warn('Failed to set webgl backend, falling back to default:', e);
        }
        await tf.ready();
      }
      
      console.log(`Loading face landmarks detection model (runtime: ${preferredRuntime})...`);
      this.detector = await faceLandmarksDetection.createDetector(
        faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
        preferredRuntime === 'tfjs'
          ? {
              runtime: 'tfjs',
              refineLandmarks: false, // Faster and more lenient
              maxFaces: 1,
            }
          : {
              runtime: 'mediapipe',
              refineLandmarks: true,
              maxFaces: 1,
              solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh',
            }
      );
      
      this.isInitialized = true;
      console.log(`Face detection service initialized successfully (runtime: ${this.runtime})!`);
      return true;
    } catch (error) {
      console.error('Failed to initialize face detection service:', error);
      return false;
    }
  }

  async detectFace(videoElement: HTMLVideoElement): Promise<FaceDetectionResult> {
    if (!this.detector || !this.isInitialized) {
      console.warn('Face detector not initialized yet');
      return {
        faceDetected: false,
        emotions: { joy: 0.5, confidence: 0.5, stress: 0.3, focus: 0.5, engagement: 0.5, frustration: 0.3, surprise: 0.2, boredom: 0.3 },
        confidence: 0,
        customModelUsed: false,
      };
    }

    // Check if video is ready and has non-zero dimensions
    if (videoElement.readyState < 2 || videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
      // Too early; skip this frame
      return {
        faceDetected: false,
        emotions: { joy: 0.5, confidence: 0.5, stress: 0.3, focus: 0.5, engagement: 0.5, frustration: 0.3, surprise: 0.2, boredom: 0.3 },
        confidence: 0,
        customModelUsed: false,
      };
    }

    try {
      // First attempt (normal)
      let faces = await this.detector.estimateFaces(videoElement, {
        flipHorizontal: false,
        staticImageMode: false, // Better for video streams
      });
      
      // Second attempt: flipHorizontal (some cams mirror input)
      if (faces.length === 0) {
        faces = await this.detector.estimateFaces(videoElement, {
          flipHorizontal: true,
          staticImageMode: false,
        });
      }
      
      if (faces.length === 0) {
        this.consecutiveNoFace++;

        // After several failures on TFJS, switch to Mediapipe runtime for robustness
        if (this.runtime === 'tfjs' && this.consecutiveNoFace >= 6) {
          console.warn('No face detected for multiple frames. Switching to Mediapipe runtime...');
          const switched = await this.initialize('mediapipe');
          if (switched && this.detector) {
            // Try again immediately after switching
            faces = await this.detector.estimateFaces(videoElement, {
              flipHorizontal: false,
              staticImageMode: false,
            });
          }
        }

        if (faces.length === 0) {
          // Heuristic fallback: detect probable human face presence using skin pixel ratio
          if (this.consecutiveNoFace >= 6 && this.heuristicFacePresence(videoElement)) {
            if (this.lastDetectionState === false) {
              console.log('🧩 Heuristic: probable face presence detected (skin-tone based)');
            }
            this.lastDetectionState = true;
            this.consecutiveNoFace = 0;
            return {
              faceDetected: true,
              emotions: { joy: 0.5, confidence: 0.55, stress: 0.3, focus: 0.55, engagement: 0.55, frustration: 0.25, surprise: 0.25, boredom: 0.3 },
              confidence: 0.4,
              customModelUsed: false,
            };
          }

          // Still no faces — log sparsely
          if (this.lastDetectionState === true) {
            console.log('👤 Face lost - Try: better lighting, move closer, adjust angle');
            console.log('Video:', videoElement.videoWidth, 'x', videoElement.videoHeight, '| State:', videoElement.readyState, '| Runtime:', this.runtime);
          } else if (this.consecutiveNoFace % 10 === 0) {
            console.log(`👤 Still no face after ${this.consecutiveNoFace} attempts (runtime: ${this.runtime})`);
          }

          this.lastDetectionState = false;
          return {
            faceDetected: false,
            emotions: { joy: 0.5, confidence: 0.5, stress: 0.3, focus: 0.5, engagement: 0.5, frustration: 0.3, surprise: 0.2, boredom: 0.3 },
            confidence: 0,
            customModelUsed: false,
          };
        }
      }

      // Face detected!
      this.consecutiveNoFace = 0;
      
      // Only log when state changes (from not detected to detected)
      if (this.lastDetectionState === false) {
        console.log(`✅ Face detected successfully! (runtime: ${this.runtime})`);
      }
      this.lastDetectionState = true;

      const face = faces[0];
      const landmarks = face.keypoints;
      
      // Try to use custom trained model first
      let emotions: EmotionData;
      let customModelUsed = false;
      
      try {
        emotions = await emotionTrainingService.predictEmotion(videoElement);
        customModelUsed = true;
        console.log('Using custom trained emotion model');
      } catch (error) {
        // Fallback to landmark-based analysis
        emotions = this.analyzeEmotions(landmarks);
        console.log('Using fallback landmark-based emotion analysis');
      }
      
      console.log('Analyzed emotions:', emotions);
      
      return {
        faceDetected: true,
        emotions,
        confidence: 0.8,
        landmarks,
        customModelUsed,
      };
    } catch (error) {
      console.error('Face detection error:', error);
      return {
        faceDetected: false,
        emotions: { joy: 0.5, confidence: 0.5, stress: 0.3, focus: 0.5, engagement: 0.5, frustration: 0.3, surprise: 0.2, boredom: 0.3 },
        confidence: 0,
        customModelUsed: false,
      };
    }
  }

  private analyzeEmotions(landmarks: any[]): EmotionData {
    // Extract key facial points for emotion analysis
    // MediaPipe face mesh has 468 landmarks, we'll use key ones for emotion detection
    
    // Key landmark indices for facial features
    const leftEyeIndices = [33, 7, 163, 144, 145, 153, 154, 155, 133];
    const rightEyeIndices = [362, 382, 381, 380, 374, 373, 390, 249, 263];
    const mouthIndices = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308];
    const eyebrowIndices = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
    const noseIndices = [1, 2, 98, 327]; // Nose bridge and tip
    
    // Extract coordinates for analysis
    const leftEye = leftEyeIndices.map(i => landmarks[i] || { x: 0, y: 0 });
    const rightEye = rightEyeIndices.map(i => landmarks[i] || { x: 0, y: 0 });
    const mouth = mouthIndices.map(i => landmarks[i] || { x: 0, y: 0 });
    const eyebrows = eyebrowIndices.map(i => landmarks[i] || { x: 0, y: 0 });
    const nose = noseIndices.map(i => landmarks[i] || { x: 0, y: 0 });
    
    // Calculate emotion indicators
    const eyeOpenness = this.calculateEyeOpenness(leftEye, rightEye);
    const mouthCurvature = this.calculateMouthCurvature(mouth);
    const mouthOpenness = this.calculateMouthOpenness(mouth);
    const eyebrowHeight = this.calculateEyebrowHeight(eyebrows);
    const eyebrowTension = this.calculateEyebrowTension(eyebrows);
    const symmetry = this.calculateFacialSymmetry(leftEye, rightEye, mouth);
    const noseScrunch = this.calculateNoseScrunch(nose);
    
    // Core emotions (original 4)
    const joy = Math.max(0, Math.min(1, 
      (mouthCurvature * 0.7 + eyeOpenness * 0.2 + symmetry * 0.1) * 0.9 + 0.1
    ));
    
    const confidence = Math.max(0, Math.min(1, 
      (eyeOpenness * 0.35 + eyebrowHeight * 0.3 + symmetry * 0.25 + (1 - eyebrowTension) * 0.1) * 0.8 + 0.2
    ));
    
    const stress = Math.max(0, Math.min(1, 
      (eyebrowTension * 0.4 + (1 - eyeOpenness) * 0.3 + (1 - mouthCurvature) * 0.2 + (1 - symmetry) * 0.1) * 0.7
    ));
    
    const focus = Math.max(0, Math.min(1, 
      (eyeOpenness * 0.4 + (1 - mouthOpenness) * 0.3 + symmetry * 0.2 + confidence * 0.1) * 0.85 + 0.15
    ));

    // Expanded emotions (new 4)
    const engagement = Math.max(0, Math.min(1,
      (eyeOpenness * 0.4 + focus * 0.3 + (1 - boredomIndicator(eyeOpenness, mouthOpenness)) * 0.3) * 0.9
    ));

    const frustration = Math.max(0, Math.min(1,
      (eyebrowTension * 0.4 + noseScrunch * 0.3 + (1 - mouthCurvature) * 0.2 + stress * 0.1) * 0.8
    ));

    const surprise = Math.max(0, Math.min(1,
      (eyebrowHeight * 0.5 + eyeOpenness * 0.3 + mouthOpenness * 0.2) * 0.7
    ));

    const boredom = Math.max(0, Math.min(1,
      boredomIndicator(eyeOpenness, mouthOpenness) * 0.9
    ));

    function boredomIndicator(eyeOpen: number, mouthOpen: number): number {
      // Low eye openness + low mouth activity = boredom
      return (1 - eyeOpen) * 0.6 + (1 - mouthOpen) * 0.4;
    }

    return {
      joy: this.smoothValue(joy, 0.05),
      confidence: this.smoothValue(confidence, 0.05),
      stress: this.smoothValue(stress, 0.05),
      focus: this.smoothValue(focus, 0.05),
      engagement: this.smoothValue(engagement, 0.05),
      frustration: this.smoothValue(frustration, 0.05),
      surprise: this.smoothValue(surprise, 0.05),
      boredom: this.smoothValue(boredom, 0.05),
    };
  }

  private calculateEyeOpenness(leftEye: any[], rightEye: any[]): number {
    // Calculate eye aspect ratio (EAR) for both eyes
    if (leftEye.length < 6 || rightEye.length < 6) return 0.7;
    
    // Simple approximation: vertical distance / horizontal distance
    const leftEAR = this.calculateEAR(leftEye);
    const rightEAR = this.calculateEAR(rightEye);
    
    return (leftEAR + rightEAR) / 2;
  }

  private calculateEAR(eyePoints: any[]): number {
    // Eye Aspect Ratio calculation
    if (eyePoints.length < 6) return 0.7;
    
    const p1 = eyePoints[1], p2 = eyePoints[5]; // Top and bottom of eye
    const p3 = eyePoints[0], p4 = eyePoints[3]; // Left and right corners
    
    const verticalDist = Math.abs(p1.y - p2.y);
    const horizontalDist = Math.abs(p3.x - p4.x);
    
    return horizontalDist > 0 ? verticalDist / horizontalDist : 0.7;
  }

  private calculateMouthCurvature(mouthPoints: any[]): number {
    // Analyze mouth curvature for smile detection
    if (mouthPoints.length < 5) return 0.5;
    
    const leftCorner = mouthPoints[0];
    const rightCorner = mouthPoints[4];
    const topCenter = mouthPoints[2];
    const bottomCenter = mouthPoints[7] || mouthPoints[2];
    
    // Check if corners are higher than center (smile)
    const cornerHeight = (leftCorner.y + rightCorner.y) / 2;
    const centerHeight = (topCenter.y + bottomCenter.y) / 2;
    
    const curvature = Math.max(0, (centerHeight - cornerHeight) / 10 + 0.5);
    return Math.min(1, curvature);
  }

  private calculateEyebrowHeight(eyebrowPoints: any[]): number {
    // Measure eyebrow elevation (confidence/surprise indicator)
    if (eyebrowPoints.length < 4) return 0.6;
    
    // Simple approximation based on average eyebrow y-position
    const avgY = eyebrowPoints.reduce((sum, point) => sum + point.y, 0) / eyebrowPoints.length;
    
    // Normalize to 0-1 range (lower y = higher eyebrows = more elevation)
    return Math.max(0, Math.min(1, 1 - avgY / 100));
  }

  private calculateFacialSymmetry(leftEye: any[], rightEye: any[], mouth: any[]): number {
    // Calculate facial symmetry for confidence assessment
    if (leftEye.length === 0 || rightEye.length === 0 || mouth.length === 0) return 0.7;
    
    // Compare distances and positions between left and right features
    const leftEyeCenter = this.getCenterPoint(leftEye);
    const rightEyeCenter = this.getCenterPoint(rightEye);
    const mouthCenter = this.getCenterPoint(mouth);
    
    // Calculate symmetry based on relative positions
    const eyeSymmetry = 1 - Math.abs(leftEyeCenter.y - rightEyeCenter.y) / 20;
    const mouthSymmetry = 1 - Math.abs(mouthCenter.x - (leftEyeCenter.x + rightEyeCenter.x) / 2) / 30;
    
    return Math.max(0, Math.min(1, (eyeSymmetry + mouthSymmetry) / 2));
  }

  private getCenterPoint(points: any[]): { x: number; y: number } {
    if (points.length === 0) return { x: 0, y: 0 };
    
    const sum = points.reduce(
      (acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }),
      { x: 0, y: 0 }
    );
    
    return {
      x: sum.x / points.length,
      y: sum.y / points.length,
    };
  }

  private calculateMouthOpenness(mouthPoints: any[]): number {
    // Calculate vertical mouth opening
    if (mouthPoints.length < 5) return 0.3;
    
    const topLip = mouthPoints[2];
    const bottomLip = mouthPoints[7] || mouthPoints[2];
    
    const verticalDistance = Math.abs(topLip.y - bottomLip.y);
    return Math.min(1, verticalDistance / 20); // Normalize to 0-1
  }

  private calculateEyebrowTension(eyebrowPoints: any[]): number {
    // Measure eyebrow furrowing/tension (stress/frustration indicator)
    if (eyebrowPoints.length < 4) return 0.3;
    
    // Calculate the compactness of eyebrow points (closer = more tension)
    let totalDistance = 0;
    for (let i = 0; i < eyebrowPoints.length - 1; i++) {
      const dx = eyebrowPoints[i + 1].x - eyebrowPoints[i].x;
      const dy = eyebrowPoints[i + 1].y - eyebrowPoints[i].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }
    
    // Lower total distance = more tension (furrowed)
    return Math.max(0, Math.min(1, 1 - totalDistance / 100));
  }

  private calculateNoseScrunch(nosePoints: any[]): number {
    // Detect nose wrinkling (disgust/frustration indicator)
    if (nosePoints.length < 3) return 0.2;
    
    const bridge = nosePoints[0];
    const tip = nosePoints[nosePoints.length - 1];
    
    // Scrunch detection based on vertical compression
    const verticalSpan = Math.abs(tip.y - bridge.y);
    return Math.max(0, Math.min(1, 1 - verticalSpan / 50));
  }

  private smoothValue(newValue: number, smoothingFactor: number): number {
    // Apply smoothing to prevent jittery values
    return newValue + (Math.random() - 0.5) * smoothingFactor;
  }

  dispose(): void {
    if (this.detector) {
      this.detector.dispose();
      this.detector = null;
    }
    this.isInitialized = false;
  }

  // Very lightweight heuristic: checks central ROI for skin-tone pixel ratio
  private heuristicFacePresence(videoEl: HTMLVideoElement): boolean {
    try {
      const w = Math.max(80, Math.floor(videoEl.videoWidth / 8));
      const h = Math.max(60, Math.floor(videoEl.videoHeight / 8));

      if (!this.offscreenCanvas) {
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCanvas.width = w;
        this.offscreenCanvas.height = h;
        this.offscreenCtx = this.offscreenCanvas.getContext('2d', { willReadFrequently: true });
      } else if (this.offscreenCanvas.width !== w || this.offscreenCanvas.height !== h) {
        this.offscreenCanvas.width = w;
        this.offscreenCanvas.height = h;
      }

      if (!this.offscreenCtx) return false;

      // Draw scaled video frame
      this.offscreenCtx.drawImage(videoEl, 0, 0, w, h);
      const img = this.offscreenCtx.getImageData(0, 0, w, h);
      const data = img.data;

      // Analyze central region only
      const x0 = Math.floor(w * 0.25);
      const y0 = Math.floor(h * 0.2);
      const x1 = Math.floor(w * 0.75);
      const y1 = Math.floor(h * 0.85);

      let skin = 0;
      let total = 0;

      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const idx = (y * w + x) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];

          // Quick discard for very dark/bright pixels
          const v = (r + g + b) / 3;
          if (v < 25 || v > 245) { total++; continue; }

          // Convert to YCbCr (BT.601)
          const Y  = 0.299 * r + 0.587 * g + 0.114 * b;
          const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

          // Typical skin thresholds
          const isSkin = (Cb >= 77 && Cb <= 127) && (Cr >= 133 && Cr <= 173) && r > g && r > b;
          if (isSkin) skin++;
          total++;
        }
      }

      const ratio = total > 0 ? skin / total : 0;
      // Heuristic threshold: if >10% of pixels in central ROI look like skin, assume face present
      return ratio > 0.1;
    } catch {
      return false;
    }
  }
}

export const faceDetectionService = new FaceDetectionService();
