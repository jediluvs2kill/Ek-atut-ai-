
import { GoogleGenAI, Type } from "@google/genai";
import { Scorecard, EntityType, Layer, Question } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDiagnosticQuestions = async (entityType: EntityType): Promise<Question[]> => {
  const ai = getAI();
  const prompt = `
    Generate a diagnostic protocol for a ${entityType} using the EK-ATUT framework.
    Total 9 questions (exactly 1 question per metric).
    Metrics: [energy, assets, momentum, legitimacy, fairness, competence, ego_cut, decay_removal, reset_ability]
    
    Language: HINGLISH (Mix of Hindi and English, conversational and easy to understand).
    Style: Direct, blunt, but simple. Like a mentor asking a tough question.
    
    For each question, provide 5 unique Hinglish answer options.
    Values: 0 (Sabse bekaar), 1 (Thoda sa), 3 (Medium), 4 (Solid), 5 (Top Level).
    
    Return JSON array of objects with fields: id (q1 to q9), metricId, text, weight (1), and options (array of {label, value}).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              metricId: { type: Type.STRING },
              text: { type: Type.STRING },
              weight: { type: Type.NUMBER },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.NUMBER }
                  },
                  required: ["label", "value"]
                }
              }
            },
            required: ["id", "metricId", "text", "weight", "options"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Question Generation Error:", error);
    return []; 
  }
};

export const generateBrutalVerdict = async (scorecard: Scorecard, entityType: EntityType): Promise<string> => {
  const ai = getAI();
  const prompt = `
    As the EK-ATUT Judgment Engine, provide a BRUTAL, one-sentence verdict for this ${entityType} in HINGLISH.
    Logic: Build: ${scorecard.build}/30, Govern: ${scorecard.govern}/30, Purge: ${scorecard.purge}/30.
    Be very direct and blunt.
  `;
  const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
  return response.text || "Diagnostic failed.";
};

export const generateLayerInsight = async (layer: Layer, score: number, entityType: string): Promise<string> => {
  const ai = getAI();
  const prompt = `Analyze structural health of ${layer} layer for a ${entityType} in HINGLISH. Score: ${score}/30. Short and punchy.`;
  const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
  return response.text || "Failed.";
};

export const generateRemediationProtocol = async (scorecard: Scorecard, entityType: string): Promise<string[]> => {
  const ai = getAI();
  const prompt = `3 punchy HINGLISH remediation steps for ${entityType} (B:${scorecard.build}, G:${scorecard.govern}, P:${scorecard.purge}).`;
  const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
  return (response.text || "").split('\n').filter(l => l.trim()).slice(0, 3);
};
