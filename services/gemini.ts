import { GoogleGenAI, Modality } from "@google/genai";

// Initialize the Gemini AI client.
// It's recommended to initialize it once and reuse it.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

/**
 * Generates speech from text using the Gemini text-to-speech model.
 * @param text The text to convert to speech.
 * @returns A promise that resolves to a base64 encoded audio string, or null on failure.
 */
export const generateSpeech = async (text: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      // FIX: Corrected the payload structure. The API requires the contents
      // to be in the format: [{ parts: [{ text: "..." }] }].
      // The previous implementation sent a plain string, which is incorrect.
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // A clear and pleasant voice for Arabic.
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      return base64Audio;
    } else {
      console.error("No audio data received from API.", response);
      return null;
    }
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
};
