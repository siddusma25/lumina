
import { GoogleGenAI, Type } from "@google/genai";
import { Channel } from '../types';

export async function getAIRecommendations(prompt: string, availableChannels: Channel[]): Promise<string[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const channelContext = availableChannels.slice(0, 100).map(c => ({
    name: c.name,
    group: c.group,
    country: c.country
  }));

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this user request: "${prompt}", which of these channels would they like? 
      Only return a JSON array of exact channel names.
      Context: ${JSON.stringify(channelContext)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const recommendedNames: string[] = JSON.parse(response.text || "[]");
    return recommendedNames;
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    return [];
  }
}

export async function generateInviteEmail(userName: string, userRole: string, inviteLink: string): Promise<{ subject: string; body: string }> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Draft a premium, professional invitation email for a new user joining "LUMINA IPTV" (CyberStream Experience).
      Name: ${userName}
      Role: ${userRole}
      Activation Link: ${inviteLink}
      The tone should be upscale, like Netflix or a premium concierge service.
      Crucial: The email body MUST clearly include the Activation Link: ${inviteLink} so the user can click it.
      Return JSON format with "subject" and "body" fields.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING }
          },
          required: ["subject", "body"]
        }
      }
    });

    return JSON.parse(response.text || `{"subject": "Welcome to LUMINA", "body": "Hello ${userName}, welcome to your premium IPTV platform. Click here to activate: ${inviteLink}"}`);
  } catch (error) {
    console.error("Gemini Email Draft Error:", error);
    return {
      subject: "Welcome to LUMINA IPTV",
      body: `Hello ${userName}, you've been invited to join Lumina as a ${userRole}. Use your personal magic link below to start watching: ${inviteLink}`
    };
  }
}
