import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

export const generateRedesignedImage = async (file: File, style: string): Promise<string> => {
  const base64Data = await fileToBase64(file);
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          },
        },
        {
          text: `Bu odayı baştan sona ${style} tarzında yeniden tasarla. Tüm resmin dönüştürüldüğünden emin ol.`,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const firstPart = response.candidates?.[0]?.content?.parts[0];
  if (firstPart && firstPart.inlineData) {
    return firstPart.inlineData.data;
  }
  throw new Error("No image was generated.");
};

export const editImageWithPrompt = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts[0];
    if (firstPart && firstPart.inlineData) {
        return firstPart.inlineData.data;
    }
    throw new Error("Failed to edit the image.");
};

export const getChatResponse = async (chatHistory: ChatMessage[], newMessage: string): Promise<ChatMessage> => {
  const searchKeywords = ['shop', 'buy', 'find', 'link', 'product', 'satın al', 'bul', 'link', 'ürün', 'mağaza'];
  const isSearchQuery = searchKeywords.some(keyword => newMessage.toLowerCase().includes(keyword));

  const history = chatHistory.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  const recentHistory = history.slice(-5);

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: recentHistory,
    config: {
        ...(isSearchQuery && { tools: [{ googleSearch: {} }] })
    }
  });

  // FIX: The `sendMessage` method expects an object with a `message` property, not a plain string.
  const result: GenerateContentResponse = await chat.sendMessage({ message: newMessage });
  
  const groundingMetadata = result.candidates?.[0]?.groundingMetadata;
  const links = groundingMetadata?.groundingChunks
    ?.map(chunk => chunk.web)
    .filter(web => web?.uri && web?.title) as { uri: string; title: string }[] | undefined;

  return {
    role: 'model',
    content: result.text,
    links: links || [],
  };
};