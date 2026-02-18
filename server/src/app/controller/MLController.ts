import { Request, Response } from 'express';
import fs from 'fs';
import { InferenceClient } from "@huggingface/inference"; 

// Apnar token
const HF_TOKEN = process.env.HF_TOKEN || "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";

const client = new InferenceClient(HF_TOKEN);

interface ClassificationResult {
  status: 'success' | 'error';
  model?: string;
  disease?: string;
  confidence?: string;
  message?: string;
  details?: Record<string, unknown> | string;

}

interface UploadedRequest extends Request {
  file?: Express.Multer.File;
}

export const classifyDiseaseController = async (
  req: UploadedRequest,
  res: Response<ClassificationResult>
): Promise<void> => {
  const file = req.file;

  if (!file) {
    res.status(400).json({
      status: 'error',
      message: 'No image file uploaded. Please upload a file with the field name "leafImage".',
    });
    return;
  }

  const imageFilePath = file.path;

try {
    const imageBuffer = fs.readFileSync(imageFilePath);

    const mimeType = file.mimetype || 'image/jpeg'; 
    const imageBlob = new Blob([imageBuffer], { type: mimeType }); 

    // Ebar Blob data-ta client e pathano hocche
    const results = await client.imageClassification({
      data: imageBlob, 
      model: "linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification",
      provider: "hf-inference",
    });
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

    // Kaaj sheshe temp file delete kore deya
    fs.unlinkSync(imageFilePath);
    res.status(200).json(classificationResult);

  // FIX 2: error type ke unknown hisebe dhora hocche
  } catch (error: unknown) {
    if (fs.existsSync(imageFilePath)) {
      fs.unlinkSync(imageFilePath);
    }

    // Error message ber korar jonno safe check
    let errorMessage = "An unknown error occurred during classification.";
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error("Error details:", errorMessage);

    res.status(500).json({
      status: 'error',
      message: 'Failed to get classification from Hugging Face API.',
      details: errorMessage,
    });
  }
}