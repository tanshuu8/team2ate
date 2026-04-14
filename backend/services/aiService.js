import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Fetches an AI Compatibility score and reasoning between two users
 */
export const getAICompatibility = async (userProfile, candidateProfile) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return null;
    }

    const prompt = `
      You are an expert tech recruiter and matchmaker for a college team-building platform called Team2ate.
      Evaluate the compatibility between User A and User B. Focus on complementary skills, domain interests, and personality fit.

      User A:
      - Name: ${userProfile.userId?.name || 'Student'}
      - Skills: ${(userProfile.skills || []).join(', ')}
      - Focus/Domain: ${(userProfile.domain || []).join(', ')}
      - Bio/Personality: ${userProfile.personalityQuestions || 'Not provided'}

      User B:
      - Name: ${candidateProfile.user?.name || candidateProfile.userId?.name || 'Student'}
      - Skills: ${(candidateProfile.profile?.skills || candidateProfile.skills || []).join(', ')}
      - Focus/Domain: ${(candidateProfile.profile?.domain || candidateProfile.domain || []).join(', ')}

      Respond EXACTLY with a JSON object in this format, and nothing else (no markdown blocks, no backticks):
      {
        "aiScore": <number between 50 and 99>,
        "aiReason": "<A single short, engaging, enthusiastic 1-sentence reason why they match>"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    });

    const resultText = response.text;
    const parsed = JSON.parse(resultText);
    
    return {
      aiScore: parsed.aiScore || 80,
      aiReason: parsed.aiReason || "You have great complementary tech skills!"
    };
  } catch (error) {
    console.error("AI Matchmaker Error:", error.message);
    return null;
  }
};
