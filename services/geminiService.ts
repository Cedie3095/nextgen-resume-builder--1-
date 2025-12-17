
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export interface AnalysisResult {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
}

export const generateContent = async (prompt: string, context?: string): Promise<string> => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return "AI generation unavailable. Please configure API Key.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Context: ${context || 'Professional Resume/CV Creation for a Virtual Assistant/Professional'}. \n\nPrompt: ${prompt}\n\nKeep it professional, concise, and suitable for a CV. Return plain text only.`,
    });
    return response.text || '';
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating content. Please try again.";
  }
};

export const generateSkills = async (positions: string[]): Promise<string[]> => {
  if (!apiKey || positions.length === 0) return [];

  try {
    const prompt = `List 10 comma-separated hard and soft skills relevant for these roles: ${positions.join(', ')}. Return ONLY the comma-separated list.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text || '';
    return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Gemini Skills Error:", error);
    return [];
  }
};

export const generateImage = async (gender: string, style: string, originalImageBase64?: string | null): Promise<string> => {
  const fallbackImage = originalImageBase64 || `https://randomuser.me/api/portraits/${gender === 'male' ? 'men' : 'women'}/${Math.floor(Math.random() * 99)}.jpg`;

  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return fallbackImage;
  }

  try {
    const parts: any[] = [];
    
    // If we have an original image, we use it for Image-to-Image enhancement
    if (originalImageBase64) {
        // Extract base64 data and mime type
        const matches = originalImageBase64.match(/^data:(.+);base64,(.+)$/);
        let mimeType = 'image/jpeg';
        let base64Data = originalImageBase64;

        if (matches && matches.length === 3) {
            mimeType = matches[1];
            base64Data = matches[2];
        } else {
             // Try simple split if regex fails
             const split = originalImageBase64.split(',');
             if (split.length > 1) base64Data = split[1];
        }

        parts.push({
            inlineData: {
                mimeType: mimeType,
                data: base64Data
            }
        });
        
        parts.push({
            text: `Instruction: Create a professional corporate headshot based on this image.
            
            Strict Constraints:
            1. IDENTITY PRESERVATION: Keep the person's face, facial features, and expression EXACTLY THE SAME. The identity must not change.
            2. REALISM: The output must be a photorealistic 8k image with realistic skin texture, eyes, and hair. No cartoon or painting effects.
            3. ATTIRE: Change clothing to a modern, professional ${style} business suit (dark blue or charcoal grey).
            4. LIGHTING: Improve lighting to professional studio quality (soft lighting, rim light).
            5. BACKGROUND: Replace background with a clean, professional neutral grey or blurred office setting.
            
            Output: A single high-quality professional headshot.`
        });
    } else {
        // Text-to-Image generation from scratch
        parts.push({
            text: `Generate a photorealistic professional CV headshot of a ${gender} professional.
            
            Details:
            - Attire: Wearing modern ${style} business attire (suit/blazer).
            - Expression: Confident, approachable, looking directly at camera.
            - Quality: 8k resolution, highly detailed skin texture, realistic eyes, cinematic lighting.
            - Background: Neutral professional studio background.
            - Style: Corporate photography.`
        });
    }

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts },
    });

    // Check for image in response candidates
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
        for (const part of candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    }
    
    console.warn("Gemini did not return an image part. Returning fallback.");
    return fallbackImage;

  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    // Return original image if generation fails so user doesn't lose their upload
    return fallbackImage;
  }
};

export const parseCVDataFromText = async (text: string, improveContent: boolean = true): Promise<any> => {
  if (!apiKey) {
      console.warn("API Key missing");
      return null;
  }

  try {
    const prompt = `
    You are an expert Resume Writer and Data Parser. 
    
    TASK: Convert the following unstructured text into a structured CV JSON.
    The input text might be:
    1. A raw copy-paste from an existing resume.
    2. A "Question & Answer" export from Google Forms.
    3. A raw list of multiple job roles and daily tasks.
    
    INPUT TEXT:
    "${text}"

    ${improveContent ? `
    CRITICAL INSTRUCTION - IMPROVE CONTENT:
    - If the input lists multiple roles (e.g. "Sales Rep", "Cashier", "Encoder") that seem to be at the same place, treat them as separate 'experience' entries.
    - IMPORTANT: If they are at the same company, ensure the 'company' field is IDENTICAL string for all of them.
    - You MUST REWRITE the task lists. Do not just copy "Daily Tasks: Login to POS".
    - SUMMARIZE long task lists into 3-4 high-impact, results-oriented bullet points (e.g., "Managed daily financial operations...").
    - Fix all grammar and spelling errors.
    - Make it sound like a top-tier corporate professional.
    ` : `
    INSTRUCTION:
    - Extract the data exactly as it appears. Do not rewrite.
    `}

    Target JSON Structure:
    {
      "fullName": "string",
      "email": "string",
      "mobile": "string",
      "location": "string",
      "linkedin": "string",
      "objective": "string (professional summary)",
      "mission": "string",
      "goal": "string",
      "desiredPositions": ["string" (array of job titles)],
      "skills": ["string" (array of skills)],
      "experience": [
        {
          "company": "string",
          "position": "string",
          "startDate": "string",
          "endDate": "string",
          "isCurrent": boolean,
          "description": "string (summarized responsibilities)"
        }
      ],
      "education": [
        {
          "school": "string",
          "degree": "string",
          "year": "string"
        }
      ]
    }

    Rules:
    1. Infer 'desiredPositions' from experience.
    2. Format dates consistently (e.g., "2020" or "Jan 2020").
    3. Return ONLY the JSON object.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Parse Error", error);
    return null;
  }
};

export const analyzeCV = async (cvData: any): Promise<AnalysisResult | null> => {
    if (!apiKey) return null;

    try {
        const prompt = `
        Act as a strict expert ATS (Applicant Tracking System) Auditor and Hiring Manager.
        Analyze the following CV data JSON.
        
        CV Data:
        ${JSON.stringify(cvData).substring(0, 10000)}

        Provide a structured evaluation in JSON format with:
        1. "score": a number from 0-100 based on completeness, keyword relevance, and professional tone.
        2. "summary": A 2-sentence overall critique of the resume.
        3. "strengths": An array of 3 strings highlighting what is good.
        4. "weaknesses": An array of 3 strings highlighting what is missing or weak.
        5. "improvements": An array of 3 specific, actionable strings to improve the resume immediately.

        Be strict but helpful.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const jsonText = response.text || "{}";
        return JSON.parse(jsonText) as AnalysisResult;

    } catch (error) {
        console.error("Analysis Error", error);
        return null;
    }
};
