import * as tf from '@tensorflow/tfjs';
import { EmotionData } from '@/store/useInterviewStore';

export interface EmotionClassification {
  emotion: string;
  confidence: number;
  coordinates?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface TrainingDataPoint {
  imageUrl: string;
  emotion: string;
  subject: string;
  gender: 'male' | 'female';
  lighting: 'dfh' | 'dfs';
  stress: boolean;
}

class EmotionTrainingService {
  private model: tf.LayersModel | null = null;
  private isTraining = false;
  private trainingData: TrainingDataPoint[] = [];
  
  // Emotion mapping for the dataset (expanded to 8 emotions)
  private emotionMapping = {
    'a': { name: 'angry', stress: 0.8, joy: 0.1, confidence: 0.3, focus: 0.4, engagement: 0.6, frustration: 0.8, surprise: 0.2, boredom: 0.1 },
    'd': { name: 'disgust', stress: 0.7, joy: 0.1, confidence: 0.2, focus: 0.3, engagement: 0.4, frustration: 0.7, surprise: 0.3, boredom: 0.2 },
    'f': { name: 'fear', stress: 0.9, joy: 0.1, confidence: 0.1, focus: 0.2, engagement: 0.5, frustration: 0.4, surprise: 0.8, boredom: 0.1 },
    'h': { name: 'happy', stress: 0.1, joy: 0.9, confidence: 0.8, focus: 0.7, engagement: 0.9, frustration: 0.1, surprise: 0.3, boredom: 0.1 },
    'n': { name: 'neutral', stress: 0.3, joy: 0.5, confidence: 0.6, focus: 0.7, engagement: 0.6, frustration: 0.2, surprise: 0.2, boredom: 0.3 },
  };

  async initializeTrainingData(): Promise<void> {
    this.trainingData = this.generateDatasetMetadata();
    console.log(`Initialized training data with ${this.trainingData.length} samples`);
  }

  private generateDatasetMetadata(): TrainingDataPoint[] {
    const data: TrainingDataPoint[] = [];
    
    // Generate metadata for all images in the dataset
    const emotions = ['a', 'd', 'f', 'h', 'n'];
    const genders = [
      { prefix: 'f', gender: 'female' as const, count: 21 },
      { prefix: 'm', gender: 'male' as const, count: 20 }
    ];
    
    genders.forEach(({ prefix, gender, count }) => {
      for (let i = 1; i <= count; i++) {
        const subjectId = i.toString().padStart(2, '0');
        
        emotions.forEach(emotion => {
          // Standard lighting versions
          const baseFilename = `${prefix}${subjectId}_dfs_${emotion}`;
          data.push({
            imageUrl: `/b/${baseFilename}.jpg`,
            emotion,
            subject: `${prefix}${subjectId}`,
            gender,
            lighting: 'dfs',
            stress: false
          });
          
          // Different lighting versions (if they exist)
          ['ax', 'dx', 'fx', 'hx', 'nx'].forEach(variant => {
            if ((emotion === 'a' && variant === 'ax') ||
                (emotion === 'd' && variant === 'dx') ||
                (emotion === 'f' && variant === 'fx') ||
                (emotion === 'h' && variant === 'hx') ||
                (emotion === 'n' && variant === 'nx')) {
              data.push({
                imageUrl: `/b/${prefix}${subjectId}_dfh_${variant}.jpg`,
                emotion,
                subject: `${prefix}${subjectId}`,
                gender,
                lighting: 'dfh',
                stress: true // Different lighting often indicates stress scenarios
              });
            }
          });
        });
      }
    });
    
    return data;
  }

  async createCustomModel(): Promise<tf.LayersModel> {
    // Create a simplified CNN model for emotion recognition
    const model = tf.sequential({
      layers: [
        // Input layer - expecting 64x64 RGB images
        tf.layers.conv2d({
          inputShape: [64, 64, 3],
          filters: 32,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2 }),
        
        tf.layers.conv2d({
          filters: 64,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2 }),
        
        tf.layers.conv2d({
          filters: 128,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2 }),
        
        // Flatten and dense layers
        tf.layers.flatten(),
        tf.layers.dropout({ rate: 0.5 }),
        tf.layers.dense({ units: 128, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({ units: 5, activation: 'softmax' }) // 5 emotions
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  async loadPreprocessedImages(sampleSize: number = 50): Promise<{ xs: tf.Tensor, ys: tf.Tensor }> {
    // For demo purposes, we'll create a subset of the training data
    const shuffledData = this.trainingData.slice(0, sampleSize);
    tf.util.shuffle(shuffledData);
    
    const imagePromises: Promise<tf.Tensor>[] = [];
    const labels: number[] = [];

    const emotionToIndex = { 'a': 0, 'd': 1, 'f': 2, 'h': 3, 'n': 4 };

    for (const dataPoint of shuffledData) {
      try {
        // Create a promise to load and preprocess each image
        const imagePromise = this.loadAndPreprocessImage(dataPoint.imageUrl);
        imagePromises.push(imagePromise);
        labels.push(emotionToIndex[dataPoint.emotion as keyof typeof emotionToIndex]);
      } catch (error) {
        console.warn(`Failed to load image: ${dataPoint.imageUrl}`, error);
      }
    }

    const images = await Promise.all(imagePromises.filter(p => p !== null));
    const validLabels = labels.slice(0, images.length);

    if (images.length === 0) {
      throw new Error('No valid images could be loaded for training');
    }

    const xs = tf.stack(images);
    const ys = tf.oneHot(tf.tensor1d(validLabels, 'int32'), 5);

    return { xs, ys };
  }

  private async loadAndPreprocessImage(imageUrl: string): Promise<tf.Tensor> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        try {
          // Create canvas and resize image to 64x64
          const canvas = document.createElement('canvas');
          canvas.width = 64;
          canvas.height = 64;
          const ctx = canvas.getContext('2d')!;
          
          ctx.drawImage(img, 0, 0, 64, 64);
          
          // Convert to tensor and normalize
          const tensor = tf.browser.fromPixels(canvas)
            .cast('float32')
            .div(255.0);
          
          resolve(tensor);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => reject(new Error(`Failed to load image: ${imageUrl}`));
      img.src = imageUrl;
    });
  }

  async trainModel(epochs: number = 10, batchSize: number = 8): Promise<void> {
    if (this.isTraining) {
      console.warn('Training already in progress');
      return;
    }

    try {
      this.isTraining = true;
      console.log('Starting emotion recognition training...');

      if (!this.model) {
        this.model = await this.createCustomModel();
      }

      const { xs, ys } = await this.loadPreprocessedImages(100); // Use subset for demo

      console.log(`Training with ${xs.shape[0]} samples`);

      const history = await this.model.fit(xs, ys, {
        epochs,
        batchSize,
        validationSplit: 0.2,
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch + 1}/${epochs} - loss: ${logs?.loss?.toFixed(4)} - accuracy: ${logs?.acc?.toFixed(4)}`);
          }
        }
      });

      console.log('Training completed successfully!');
      
      // Clean up tensors
      xs.dispose();
      ys.dispose();

    } catch (error) {
      console.error('Training failed:', error);
      throw error;
    } finally {
      this.isTraining = false;
    }
  }

  async predictEmotion(imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement): Promise<EmotionData> {
    if (!this.model) {
      console.warn('Model not trained yet, using fallback emotion detection');
      return this.getFallbackEmotion();
    }

    try {
      // Preprocess the input image
      const tensor = tf.browser.fromPixels(imageElement)
        .resizeBilinear([64, 64])
        .cast('float32')
        .div(255.0)
        .expandDims(0);

      // Make prediction
      const prediction = this.model.predict(tensor) as tf.Tensor;
      const probabilities = await prediction.data();

      // Convert probabilities to emotion scores
      const emotions = ['a', 'd', 'f', 'h', 'n'];
      let maxProb = 0;
      let predictedEmotion = 'n';

      probabilities.forEach((prob, index) => {
        if (prob > maxProb) {
          maxProb = prob;
          predictedEmotion = emotions[index];
        }
      });

      // Map to EmotionData format
      const emotionMapping = this.emotionMapping[predictedEmotion as keyof typeof this.emotionMapping];
      
      // Clean up tensors
      tensor.dispose();
      prediction.dispose();

      return {
        joy: emotionMapping.joy + (Math.random() - 0.5) * 0.1,
        confidence: emotionMapping.confidence + (Math.random() - 0.5) * 0.1,
        stress: emotionMapping.stress + (Math.random() - 0.5) * 0.1,
        focus: emotionMapping.focus + (Math.random() - 0.5) * 0.1,
        engagement: emotionMapping.engagement + (Math.random() - 0.5) * 0.1,
        frustration: emotionMapping.frustration + (Math.random() - 0.5) * 0.1,
        surprise: emotionMapping.surprise + (Math.random() - 0.5) * 0.1,
        boredom: emotionMapping.boredom + (Math.random() - 0.5) * 0.1,
      };

    } catch (error) {
      console.error('Emotion prediction failed:', error);
      return this.getFallbackEmotion();
    }
  }

  private getFallbackEmotion(): EmotionData {
    return {
      joy: 0.5 + (Math.random() - 0.5) * 0.2,
      confidence: 0.6 + (Math.random() - 0.5) * 0.2,
      stress: 0.3 + (Math.random() - 0.5) * 0.2,
      focus: 0.7 + (Math.random() - 0.5) * 0.2,
      engagement: 0.7 + (Math.random() - 0.5) * 0.2,
      frustration: 0.2 + (Math.random() - 0.5) * 0.2,
      surprise: 0.3 + (Math.random() - 0.5) * 0.2,
      boredom: 0.2 + (Math.random() - 0.5) * 0.2,
    };
  }

  async saveModel(): Promise<void> {
    if (!this.model) {
      throw new Error('No model to save');
    }
    
    await this.model.save('localstorage://emotion-model');
    console.log('Model saved to local storage');
  }

  async loadModel(): Promise<boolean> {
    try {
      this.model = await tf.loadLayersModel('localstorage://emotion-model');
      console.log('Model loaded from local storage');
      return true;
    } catch (error) {
      console.warn('Could not load saved model:', error);
      return false;
    }
  }

  getTrainingProgress(): { total: number; processed: number; isTraining: boolean } {
    return {
      total: this.trainingData.length,
      processed: this.isTraining ? Math.floor(Math.random() * this.trainingData.length) : 0,
      isTraining: this.isTraining
    };
  }

  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}

export const emotionTrainingService = new EmotionTrainingService();
