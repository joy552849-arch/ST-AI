import { GoogleGenAI } from "@google/genai";

// Initialize the client
// IMPORTANT: The API key MUST be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ImageGenerationOptions {
  prompt: string;
  aspectRatio: string;
}

export const generateImage = async (options: ImageGenerationOptions): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: options.prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: options.aspectRatio as "1:1" | "3:4" | "4:3" | "16:9" | "9:16",
        outputMimeType: 'image/jpeg',
      },
    });

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
    
    return imageUrl;
  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};