import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateVibeCode = async (userPrompt: string): Promise<string> => {
  if (!apiKey) return "API Key가 설정되지 않았습니다. 환경 변수를 확인해주세요.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: "당신은 '바이브 코딩(Vibe Coding)' 마스터입니다. 사용자가 개떡같이 말해도 찰떡같이 알아듣고, 완벽하고 모던한 코드를 작성해줍니다. 10대들이 좋아할만한 유머러스하고 친근한 말투('~했어!', '~이거지!')를 사용하고, 코드는 마크다운 블록으로 감싸서 보여주세요. 설명은 짧고 강렬하게 하세요.",
        temperature: 0.7,
      }
    });

    return response.text || "죄송해요, 바이브가 끊겼어요. 다시 시도해주세요!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 서버와 연결이 원활하지 않습니다. 잠시 후 다시 시도해주세요.";
  }
};
