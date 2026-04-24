// Simple utility to test camera availability
export const testCameraAccess = async (): Promise<{
  available: boolean;
  error?: string;
  devices?: MediaDeviceInfo[];
}> => {
  try {
    // Check if mediaDevices API is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return {
        available: false,
        error: 'Camera API not supported in this environment'
      };
    }

    // List available devices
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(device => device.kind === 'videoinput');
    
    if (videoDevices.length === 0) {
      return {
        available: false,
        error: 'No camera devices found',
        devices: videoDevices
      };
    }

    // Test actual access
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { width: 640, height: 480 } 
    });
    
    // Stop the stream immediately
    stream.getTracks().forEach(track => track.stop());
    
    return {
      available: true,
      devices: videoDevices
    };

  } catch (error) {
    let errorMessage = 'Unknown error';
    
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Add specific error context
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera permission denied';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No camera found';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera already in use';
      }
    }
    
    return {
      available: false,
      error: errorMessage
    };
  }
};

// Test function to call from console
(window as any).testCamera = testCameraAccess;
