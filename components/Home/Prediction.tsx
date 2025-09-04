"use client";
import { useState, useRef, useEffect } from "react";
import ParticleBackground from "@/components/ParticleBackground";

// Define TypeScript interfaces
interface PredictionData {
  prediction: string;
  description: string;
  error?: string;
}

export default function SimpleCameraApp() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [data, setData] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Start camera immediately on component mount
  useEffect(() => {
    const startCamera = async () => {
      try {
        console.log("Starting camera...");
        
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera not supported");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: false
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          console.log("Camera started successfully");
        }
      } catch (err) {
        console.error("Camera error:", err);
        setCameraError("Camera access failed. Please allow camera permissions.");
      }
    };

    startCamera();
  }, []);

  // Capture photo
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        analyzeImage(imageData);
      }
    }
  };

  // Handle file upload
  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setCapturedImage(result);
          analyzeImage(result);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  // Analyze image
  const analyzeImage = async (imageData: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("http://127.0.0.1:8000/", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageData
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const json: PredictionData = await response.json();
      setData(json);
    } catch (error) {
      console.error("Error analyzing image:", error);
      setError(error instanceof Error ? error.message : "Failed to analyze image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-bl from-slate-900 via-blue-900 to-purple-900 p-4 relative">
      {/* Particle Background */}
      <ParticleBackground className="absolute inset-0 z-0" />
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4">
            Eye Disease Detection
          </h1>
          <p className="text-gray-300 text-lg">
            Capture or upload an image for AI-powered analysis
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Camera Section */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-6">
              Camera Feed
            </h2>

            {/* Video Display */}
            <div className="relative bg-black rounded-2xl overflow-hidden mb-6 min-h-[400px]">
              {cameraError ? (
                <div className="w-full min-h-[400px] flex items-center justify-center text-gray-400">
                  <div className="text-center max-w-md p-6">
                    <p className="text-red-300 mb-4">{cameraError}</p>
                    <button
                      onClick={() => window.location.reload()}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      Refresh Page
                    </button>
                  </div>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover min-h-[400px]"
                />
              )}
            </div>

            <canvas ref={canvasRef} className="hidden" />

            {/* Control Buttons */}
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={capturePhoto}
                disabled={loading || !!cameraError}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors"
              >
                {loading ? "Processing..." : "Capture Photo"}
              </button>
              
              <button
                onClick={handleFileUpload}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors"
              >
                Upload Image
              </button>
            </div>
            
            {/* Status info */}
            <div className="text-center mt-4">
              {!cameraError ? (
                <p className="text-green-300 text-sm">
                  Camera ready - Click capture to take a photo
                </p>
              ) : (
                <p className="text-red-300 text-sm">Camera not available</p>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-6">
              Analysis Results
            </h2>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-3 border-blue-300/30 border-t-blue-300 mx-auto mb-4"></div>
                  <p className="text-blue-300 text-lg">Analyzing image...</p>
                </div>
              </div>
            ) : error ? (
              <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-6">
                <div className="text-red-300">
                  <p className="font-semibold">Error</p>
                  <p className="text-red-200">{error}</p>
                </div>
              </div>
            ) : data ? (
              <div className="space-y-6">
                {data.error ? (
                  <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-6">
                    <p className="text-red-200">
                      <strong>Server Error:</strong> {data.error}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Prediction Result */}
                    <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/30 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-2">
                        Prediction
                      </h3>
                      <p className="text-green-100 text-lg font-medium">
                        {data.prediction || 'No prediction available'}
                      </p>
                    </div>

                    {/* Description */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-3">Analysis Details</h3>
                      <div className="text-black leading-loose whitespace-pre-line">
                        {data.description || 'No description available'}
                      </div>
                    </div>
                  </>
                )}

                {/* Disclaimer */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4">
                  <p className="text-yellow-200 text-sm">
                    <strong>Medical Disclaimer:</strong> This AI analysis is for informational purposes only. 
                    Please consult with a qualified healthcare provider for accurate diagnosis and treatment.
                  </p>
                </div>
              </div>
            ) : capturedImage ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">👁️</span>
                </div>
                <p className="text-gray-300">Image captured! Analysis will start automatically.</p>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-4">👁️</div>
                <p>Capture or upload an image to see analysis results</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}