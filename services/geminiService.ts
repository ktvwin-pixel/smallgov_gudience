import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

export const initializeGemini = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing in environment variables.");
    return;
  }
  genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const startChatSession = (govUrl: string) => {
  if (!genAI) initializeGemini();
  if (!genAI) throw new Error("Gemini Client not initialized");

  // Initial prompt to set the context with the URL
  const history = [
    {
      role: "user",
      parts: [{ text: `소속 지자체 홈페이지 주소는 ${govUrl} 입니다. 이 정보를 바탕으로 답변해 주세요.` }],
    },
    {
      role: "model",
      parts: [{ text: `✅ ${govUrl} 정보 확인 완료! 해당 지자체의 최신 공지사항, 조직도, 조례 정보를 바탕으로 민원 답변을 작성해 드리겠습니다. 민원 내용을 말씀해 주세요.` }],
    },
  ];

  chatSession = genAI.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleSearch: {} }], // Enable Search Grounding
    },
    history: history,
  });

  return history;
};

export const sendMessageToGemini = async (
  message: string,
  onStream: (text: string, isFinal: boolean, grounding?: any) => void
) => {
  if (!chatSession) {
    throw new Error("Chat session not started");
  }

  try {
    const resultStream = await chatSession.sendMessageStream({ message });

    let fullText = "";
    let groundingMetadata = null;

    for await (const chunk of resultStream) {
        const responseChunk = chunk as GenerateContentResponse;
        
        // Extract text
        if (responseChunk.text) {
          fullText += responseChunk.text;
          onStream(fullText, false);
        }

        // Extract grounding metadata if available (usually in the final chunk or accumulated)
        if (responseChunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
            groundingMetadata = responseChunk.candidates[0].groundingMetadata.groundingChunks;
        }
    }
    
    onStream(fullText, true, groundingMetadata);
    return fullText;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
