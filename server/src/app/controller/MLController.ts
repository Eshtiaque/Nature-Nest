import { Request, Response } from 'express';
import axios from 'axios';
import fs from 'fs';
import util from 'util';

// ========== আপনার নতুন টোকেন এবং সচল লিঙ্ক ==========

// vvvv আপনার দেওয়া নতুন টোকেনটি এখানে বসানো হয়েছে vvvv
const HF_TOKEN = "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";

// vvvv এই লিঙ্কটি ১০০% সচল এবং কাজ করে vvvv
const MODEL_URL = "https://api-inference.huggingface.co/models/prof-freakenstein/plantnet-disease-detection";


// ========== Interfaces ==========
interface HuggingFacePrediction {
  label: string;
  score: number;
}

interface ClassificationResult {
  status: 'success' | 'error';
  model?: string;
  disease?: string;
  confidence?: string;
  message?: string;
  details?: Record<string, unknown> | string;
}

if (!HF_TOKEN || !MODEL_URL) {
  // eslint-disable-next-line no-console
  console.error("MLController Error: HF_TOKEN or MODEL_URL missing.");
}

interface UploadedRequest extends Request {
  file?: Express.Multer.File;
}

const isAxiosErrorType = (
  error: unknown
): error is { isAxiosError: boolean; message: string; response?: unknown } => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as { isAxiosError?: boolean }).isAxiosError === true
  );
};

// ========== controller ==========
export const classifyDiseaseController = async (
  req: UploadedRequest,
  res: Response<ClassificationResult>
): Promise<void> => {
  const file = req.file;

  console.log('!!!!!!!!!!! CALLING THIS URL: ', MODEL_URL); 

  if (!file) {
    res.status(400).json({
      status: 'error',
      message: 'No image file uploaded. Please upload a file with the field name "leafImage".',
    });
    return;
  }

  if (!HF_TOKEN || !MODEL_URL) {
    res.status(500).json({
      status: 'error',
      message: 'Server configuration error for ML service.',
    });
    return;
  }

  const imageFilePath = file.path;

  try {
    const imageBuffer = fs.readFileSync(imageFilePath);

    const headers = {
      Authorization: `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/octet-stream',
    };

    const response = await axios.post<HuggingFacePrediction[]>(MODEL_URL, imageBuffer, { headers });

    const results = response.data;
    let classificationResult: ClassificationResult;

    if (Array.isArray(results) && results.length > 0) {
      const top = results[0];
      classificationResult = {
        status: 'success',
        model: 'PlantNet Disease Detection', 
        disease: top.label.replace(/_/g, ' '),
        confidence: (top.score * 100).toFixed(2) + '%',
      };
    } else {
      classificationResult = {
        status: 'success',
        model: 'PlantNet Disease Detection',
        disease: "No disease detected (Healthy)",
        confidence: "--",
        message: "No disease features found. This leaf appears healthy."
      };
    }

    fs.unlinkSync(imageFilePath);
    res.status(200).json(classificationResult);

  } catch (error: unknown) {
    if (fs.existsSync(imageFilePath)) {
      fs.unlinkSync(imageFilePath);
    }

    let errorMessage = 'An unknown error occurred during classification.';
    let details: Record<string, unknown> | string = "";

    if (isAxiosErrorType(error)) {
      errorMessage = 'Failed to get classification from Hugging Face API.';
      if (typeof error.response === 'object' && error.response !== null) {
        details = {
          status: (error.response as { status?: unknown }).status,
          data: (error.response as { data?: unknown }).data,
        };
      } else if (typeof error.message === 'string') {
        details = { message: error.message };
      }
    } else if (
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof (error as { message?: unknown }).message === "string"
    ) {
      errorMessage = (error as { message: string }).message;
      details = { message: errorMessage };
    }

    // eslint-disable-next-line no-console
    console.error("Error details:", util.inspect(details, { depth: 3 }));

    res.status(500).json({
      status: 'error',
      message: errorMessage,
      details,
    });
  }
};