"use client";
import { useState, useRef, useEffect } from "react";

interface WebcamCaptureProps {
  onImageCapture: (imageSrc: string) => void;
}

const WebcamCapture = ({ onImageCapture }: WebcamCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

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
        setError("Camera access failed. Please allow camera permissions.");
      }
    };

    startCamera();
  }, []);

  // Capture image from webcam
  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageSrc = canvas.toDataURL('image/jpeg', 0.8);
        if (imageSrc && onImageCapture) {
          onImageCapture(imageSrc);
        }
      }
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-xl mx-auto">
      <div className="relative w-full">
        {error ? (
          <div className="h-64 flex items-center justify-center border-2 border-red-300 rounded-lg bg-red-50 w-full">
            <div className="text-center p-4">
              <p className="text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                Refresh Page
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border-2 border-gray-300 bg-black w-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-64 object-cover"
            />
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="mt-4">
        <button
          onClick={captureImage}
          disabled={!!error}
          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white rounded-md font-medium"
        >
          Capture Image
        </button>
      </div>
    </div>
  );
};

export default WebcamCapture;