"use client";
import { useState, ChangeEvent } from "react";
import WebcamCapture from "./WebcamCapture";

interface AnalysisResult {
  prediction: string;
  confidence?: number;
  description?: string;
}

interface UploadedFile {
  file: File;
  preview: string;
}

const ImageAnalyzer = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const handleImageCapture = (imageSrc: string) => {
    setCapturedImage(imageSrc);
    setUploadedFile(null);
    setAnalysis(null);
    setError(null);
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedFile({
          file,
          preview: reader.result as string
        });
        setCapturedImage(null);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeWebcamImage = async () => {
    if (!capturedImage) {
      setError("No image captured. Please capture an image first.");
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);

      const response = await fetch("http://127.0.0.1:8000/analyze-webcam", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: capturedImage }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data: AnalysisResult = await response.json();
      setAnalysis(data);
    } catch (error) {
      console.error("Error analyzing image:", error);
      setError(`Failed to analyze image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analyzeUploadedImage = async () => {
    if (!uploadedFile) {
      setError("No file selected. Please upload an image first.");
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);

      const formData = new FormData();
      formData.append("file", uploadedFile.file);

      const response = await fetch("http://127.0.0.1:8000/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data: AnalysisResult = await response.json();
      setAnalysis(data);
    } catch (error) {
      console.error("Error analyzing image:", error);
      setError(`Failed to analyze image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Capture with Webcam</h2>
        <WebcamCapture onImageCapture={handleImageCapture} />
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Or Upload an Image</h2>
        <div className="flex flex-col items-center">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="mb-4"
          />
        </div>
      </div>

      {(capturedImage || uploadedFile) && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Image Preview</h2>
          <div className="flex justify-center">
            <div className="relative w-full max-w-md border-2 border-gray-300 rounded-lg overflow-hidden">
              <img
                src={capturedImage || uploadedFile?.preview}
                alt="Preview"
                className="w-full h-auto"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-center">
            <button
              onClick={capturedImage ? analyzeWebcamImage : analyzeUploadedImage}
              disabled={isAnalyzing}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md disabled:opacity-50"
            >
              {isAnalyzing ? "Analyzing..." : "Analyze Image"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-8 p-4 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {analysis && (
        <div className="mb-8 p-6 bg-amber-500 border-2 border-gray-300 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-purple-700">Analysis Results</h2>
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Prediction:</h3>
            <div className="flex items-center">
              <span className="text-xl mr-2">{analysis.prediction}</span>
              {analysis.confidence && (
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-sm">
                  {analysis.confidence}% confidence
                </span>
              )}
            </div>
          </div>
          {analysis.description && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Description:</h3>
              <div className="p-4 bg-amber-100 text-black rounded-md whitespace-pre-line">
                {analysis.description}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageAnalyzer;