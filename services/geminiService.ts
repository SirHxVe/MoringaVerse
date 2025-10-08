
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getModel = () => {
  if (!API_KEY) {
    throw new Error("API_KEY not configured for Gemini");
  }
  return ai.models;
};

export const generateBio = async (prompt: string): Promise<string> => {
  try {
    const models = getModel();
    const response = await models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a professional and engaging user bio for a Moringa-related social network. The user provided this information: "${prompt}". The bio should be around 2-3 sentences.`,
      config: {
        temperature: 0.7,
        topP: 1,
        topK: 32,
        maxOutputTokens: 100,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating bio:", error);
    return "Error: Could not generate bio. Please check your API key and try again.";
  }
};

export const generatePostCaption = async (postContent: string, imageBase64?: string): Promise<string> => {
  try {
    const models = getModel();
    const contents = [];

    if (imageBase64) {
      contents.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64,
        },
      });
      contents.push({ text: `Based on this image and the user's text "${postContent}", generate a catchy and relevant social media caption for a post on MoringaVerse. Include 2-3 relevant hashtags.` });
    } else {
      contents.push({ text: `Based on the user's text "${postContent}", generate a catchy and relevant social media caption for a post on MoringaVerse. Include 2-3 relevant hashtags.` });
    }

    const response = await models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: contents },
      config: {
        temperature: 0.8,
        topP: 1,
        topK: 40,
        maxOutputTokens: 150,
      }
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating post caption:", error);
    return "Error: Could not generate caption.";
  }
};
