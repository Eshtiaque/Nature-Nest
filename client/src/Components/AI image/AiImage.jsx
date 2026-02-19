import React, { useState } from "react";

const API_URL = "https://nature-nest-backend.onrender.com/api/v1/classify-disease";
//  http://localhost:5000
//  https://nature-nest-backend.onrender.com/
// https://nature-nest-backend.onrender.com

const AiImage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [diseaseInfo, setDiseaseInfo] = useState(null);
  const [demoGuideline, setDemoGuideline] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const defaultGuidelines = [
    "Ensure the leaf is clear and well-lit in the image.",
    "Avoid uploading blurry or shadowy images.",
    "Use a plain background for better detection accuracy.",
    "The file size should be less than 5MB.",
  ];

  const handleFileChange = (file) => {
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewImage(reader.result);
        setDemoGuideline(defaultGuidelines);
        setDiseaseInfo(null);
        setApiError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileChange(file);
  };

  const detectDisease = async () => {
    if (!selectedFile) {
      setApiError("Please select a leaf image to start detection.");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setApiError("File too big! Please upload an image smaller than 5MB.");
      return;
    }

    setIsLoading(true);
    setDiseaseInfo(null);
    setApiError(null);

    try {
      const formData = new FormData();
      formData.append("leafImage", selectedFile);

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        setApiError(errorData.message || "Server returned an error");
        setDemoGuideline(null);
        setIsLoading(false);
        return;
      }

      const data = await response.json();

      setDiseaseInfo({
        name: data.disease,
        confidence: data.confidence,
        steps: [
          `Detected Disease: ${data.disease} (Confidence: ${data.confidence})`,
          "Consult a local agricultural expert for exact treatment, as recommendations vary by region.",
          "Check the environment for high humidity or poor air circulation.",
        ],
      });
      setDemoGuideline(null);
    } catch (error) {
      setApiError("Cannot connect to the detection server. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative z-40 flex flex-col items-center py-8 px-4 ">
      <h1 className="text-4xl font-extrabold text-green-800 mb-6 font-inter">
        Leaf Disease Detection
      </h1>
      <div className="w-full max-w-7xl bg-white shadow-xl rounded-xl p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* Image/Upload Area (left) */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center w-full h-64 border-4 ${isDragging ? "border-green-500 bg-green-100" : "border-dashed border-green-400"
              } rounded-lg shadow-inner transition-all duration-300 relative overflow-hidden`}
          >
            {previewImage ? (
              <img src={previewImage} alt="Uploaded Leaf" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-center p-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-10 h-10 text-green-500 mb-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 14.899A7 7 0 0 1 15.71 8h1.79a5 5 0 0 1 0 10h-2.2"></path>
                  <path d="m16 20-3-3m0 0 3-3m-3 3h7"></path>
                </svg>
                <span className="text-gray-500">
                  Drag and drop a leaf image here, or{" "}
                  <label htmlFor="file-input" className="text-green-600 font-semibold underline cursor-pointer hover:text-green-800">
                    browse
                  </label>
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  className="hidden"
                  id="file-input"
                />
              </div>
            )}
          </div>

          {/* Guidelines & Confidence (right) */}
          <div>
            <h2 className="text-2xl font-semibold text-green-700 mb-4 font-inter border-b border-green-300 pb-2">
              Guidelines & Status
            </h2>

            {demoGuideline && (
              <ul className="space-y-2 mb-6">
                {demoGuideline.map((item, index) => (
                  <li key={index} className="text-gray-700 bg-green-50 p-3 rounded-lg shadow">
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {diseaseInfo && (
              <div className="flex flex-col items-center mt-8">
                <div className="text-gray-700 text-xl mb-2">Confidence Level</div>
                <div className="text-green-700 font-extrabold text-7xl mb-2 drop-shadow-lg">
                  {diseaseInfo.confidence}
                </div>
                {diseaseInfo.name && (
                  <div className="text-xl mt-2 font-extrabold text-red-700">
                    <span className="font-bold text-red-800"></span> {diseaseInfo.name}
                  </div>
                )}
              </div>
            )}

            {apiError && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md mt-4" role="alert">
                <p className="font-bold">Detection Error</p>
                <p>{apiError}</p>
              </div>
            )}
          </div>
        </div>

        {/* Detect Disease Button */}
        <div className="text-center mb-10">
          <button
            onClick={detectDisease}
            disabled={!selectedFile || isLoading}
            className={`font-inter font-semibold py-3 px-10 rounded-xl shadow-lg transform transition duration-300 w-full md:w-auto
              ${!selectedFile || isLoading
                ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 text-white hover:scale-[1.02]"
              }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Detecting...
              </div>
            ) : (
              "Detect Disease"
            )}
          </button>
        </div>

        {/* FULL DETAILED RESULT PART (BOTTOM) */}
        {diseaseInfo && (
          <div className="bg-green-50 p-6 rounded-xl shadow mt-8">
            <h2 className="text-3xl font-bold text-green-800 mb-4 font-inter">
              Disease Detected: <span className="text-red-700">{diseaseInfo.name}</span>
            </h2>
            <p className="text-xl text-green-600 font-medium mb-4">
              Confidence Level: <span className="font-bold text-red-700">{diseaseInfo.confidence}</span>
            </p>
            <h3 className="text-xl font-semibold text-gray-700 mb-3 border-b pb-2">Recommended Steps:</h3>
            <ul className="space-y-3">
              {diseaseInfo.steps.map((step, index) => (
                <li
                  key={index}
                  className="text-gray-700 bg-white p-3 rounded-lg shadow-sm border-l-4 border-green-500"
                >
                  <span className="font-bold text-green-600 mr-2">Step {index + 1}:</span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiImage;
