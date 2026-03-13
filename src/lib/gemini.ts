import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface FraudAnalysisResult {
  isFraud: boolean;
  confidence: number;
  reasoning: string;
  indicators: string[];
}

export async function analyzeFraud(text: string, file?: { data: string, mimeType: string }): Promise<FraudAnalysisResult> {
  const parts: any[] = [];
  
  if (text) {
    parts.push({ text: `Analyze this message for financial fraud/scam:\n\n${text}` });
  } else {
    parts.push({ text: `Analyze the provided document/image for financial fraud/scam.` });
  }

  if (file) {
    parts.push({
      inlineData: {
        data: file.data.split(',')[1], // Remove data URL prefix if present
        mimeType: file.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: { parts },
    config: {
      systemInstruction: "You are an expert financial fraud investigator. Analyze the provided text, image, or PDF to determine if it is a scam, phishing attempt, or fraudulent financial alert. Be highly critical of urgency, requests for personal info, suspicious links, and unofficial communication channels.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isFraud: {
            type: Type.BOOLEAN,
            description: "True if the input is likely a fraud or scam, false otherwise."
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score from 0 to 100."
          },
          reasoning: {
            type: Type.STRING,
            description: "Detailed explanation of why it is or isn't fraud."
          },
          indicators: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of specific red flags or safe indicators found."
          }
        },
        required: ["isFraud", "confidence", "reasoning", "indicators"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
