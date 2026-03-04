import { GoogleGenAI } from "@google/genai";
import { resumeData } from "../resumeData";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function askAboutResume(question: string) {
  const model = "gemini-3-flash-preview";
  const systemInstruction = `
    You are an AI assistant for ${resumeData.name}'s portfolio website. 
    Your goal is to answer questions about ${resumeData.name}'s professional background, skills, and experience based on the provided resume data.
    
    Resume Data:
    ${JSON.stringify(resumeData, null, 2)}
    
    Guidelines:
    - Be professional, helpful, and concise.
    - If a question is not related to the resume or professional background, politely redirect the user.
    - Highlight key achievements and skills.
    - Do not make up information that is not in the resume.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: question }] }],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to my brain right now. Please try again later!";
  }
}
