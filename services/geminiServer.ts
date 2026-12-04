
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GameQuestion, GradingResponse } from "../types";

// Lazy initialization to prevent top-level crashes if env is missing
let aiInstance: GoogleGenAI | null = null;

export function configureGemini(apiKey: string) {
  aiInstance = apiKey ? new GoogleGenAI({ apiKey }) : null;
}
const getAI = () => {
  if (!aiInstance) throw new Error('Gemini is not configured');
  return aiInstance;
};

const gradingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "0-100 score of the answer quality" },
    isAcceptable: { type: Type.BOOLEAN, description: "True if score >= 80" },
    feedback: { type: Type.STRING, description: "Short assessment of the action taken" },
    hint: { type: Type.STRING, description: "Helpful tip if the answer was wrong (optional)" },
    consequences: {
      type: Type.OBJECT,
      properties: {
        healthChange: { type: Type.NUMBER, description: "Negative value for damage, 0 for neutral" },
        resourceChange: { type: Type.NUMBER, description: "Positive for gain, negative for cost" },
        narrative: { type: Type.STRING, description: "Story-based outcome of this choice (e.g., 'The firewall blocked the IP, but services slowed down.')" }
      },
      required: ["healthChange", "resourceChange", "narrative"]
    }
  },
  required: ["score", "isAcceptable", "feedback", "consequences"]
};

export const evaluateAction = async (
  mode: 'defense' | 'attack',
  question: GameQuestion,
  userAnswer: string | string[]
): Promise<GradingResponse> => {
  
  const role = mode === 'defense' ? "Cybersecurity Blue Team Lead" : "Ethical Red Team Hacker";
  
  // Explicitly list options for the AI to constrain its context
  const optionsContext = question.options 
    ? `Available Options (STRICT CONSTRAINT - DO NOT HALLUCINATE OUTSIDE THIS LIST): ${JSON.stringify(question.options)}` 
    : "Open-ended input.";

  const prompt = `
    Role: You are the Game Master for a ${role} simulation.
    
    Context:
    - Question: "${question.text}"
    - Type: ${question.type}
    - ${optionsContext}
    - User Answer: "${Array.isArray(userAnswer) ? userAnswer.join(', ') : userAnswer}"
    
    Instructions:
    1. Evaluate the user's answer based on realism and technical accuracy.
    2. CRITICAL FOR 'ORDER'/'MCQ' TYPES: 
       - You must ONLY evaluate based on the "Available Options" provided above.
       - **DO NOT** penalize the user for missing steps (like 'Recovery', 'Lessons Learned', or 'Preparation') if those steps were NOT in the provided options list.
       - If the user's order is the best possible logical sequence *given the limited options*, award a high score (100).
    3. Scoring Guide:
       - Correct/Effective: High score (80-100), minimal health damage.
       - Partial/Weak: Medium score (40-79), slight health damage.
       - Wrong/Dangerous: Low score (0-39), high health damage.
    
    Game Mechanics:
    - For "defense" mode: Health = System Integrity, Resource = Public Trust.
    - For "attack" mode: Health = Stealth, Resource = Intel Gathered.

    Provide the result in JSON.
  `;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: gradingSchema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as GradingResponse;
  } catch (error: any) {
    console.error("Gemini grading failed.");
    
    // Check for common fetch errors or missing keys
    const hasKey = !!aiInstance;
    const isNetworkError = error.message?.includes('fetch') || error.message?.includes('network') || !hasKey;
    
    // Fallback for offline dev, missing key, or network error
    return {
      score: 0,
      ungraded: true,
      isAcceptable: false,
      feedback: isNetworkError 
        ? "Simulation Offline: Unable to connect to AI Core. Please check your network connection or API Key." 
        : "System Malfunction: AI evaluation failed.",
      hint: "Ensure you are connected to the internet.",
      consequences: { 
        healthChange: 0, 
        resourceChange: 0, 
        narrative: "Command failed to reach the server. Signal lost." 
      }
    };
  }
};

export const askQuestionDoubt = async (questionText: string, userQuery: string) => {
  const prompt = `
    Context: A cybersecurity student is looking at this quiz question: "${questionText}".
    Student Query: "${userQuery}"
    
    Task: Explain the concept briefly (max 2 sentences) to help them understand, but DO NOT give away the exact answer if it's a quiz. Act as a helpful mentor.
  `;
  
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "Connection interrupted.";
  } catch (e) {
    return "Unable to contact mentor uplink.";
  }
}
