import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to prevent crash if key is temporarily missing
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please check your Secrets in the panel.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// 1. API Route: AI Travel Planner Itinerary Generator
app.post("/api/itinerary/generate", async (req, res) => {
  try {
    const { destination, days, budget, companion, style, notes } = req.body;

    if (!destination) {
      return res.status(400).json({ error: "請提供目的地方能為您規劃行程。" });
    }

    const durationDays = parseInt(days, 10) || 3;
    const styleString = Array.isArray(style) ? style.join("、") : (style || "悠閒旅行");
    const budgetString = budget || "標準";
    const companionString = companion || "獨自旅行";
    const additionalNotes = notes ? `額外需求：${notes}` : "無特別額外需求。";

    const prompt = `
你可以扮演專業的在地導遊。
請為我規劃一份【${destination}】的 ${durationDays} 天行程。
規格要求：
- 旅行天數：${durationDays} 天
- 預算風格：${budgetString}
- 伴侶/旅伴類型：${companionString}
- 喜愛主題/風格：${styleString}
- 注意事項或偏好：${additionalNotes}

請根據以上規格，生成一個流暢、符合邏輯且豐富的每日行程規劃。
每天請規劃 3 到 4 個主要景點或美食點，並且依時間順序（如 09:00 - 11:30、12:00 - 13:30、14:00 - 17:00 等）序列排列。
請將輸出完全轉換為繁體中文，並結構化為 JSON 數組（符合 Response Schema）。
`;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是一位精通全球旅遊的專業行程規劃大師。請用熱切、專業、貼心的繁體中文（台灣口吻）協助規劃，推薦最具在地特色與實際可行性的行程與私房景點。",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "每日行程的清單",
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.INTEGER, description: "日數編號，從 1 開始" },
              title: { type: Type.STRING, description: "這一天的主題標題，例如：現代科技與經典地標之旅" },
              spots: {
                type: Type.ARRAY,
                description: "這一天行程中的各個時間段活動點",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    time: { type: Type.STRING, description: "活動時間範圍，例如：09:30 - 12:00" },
                    name: { type: Type.STRING, description: "景點或美食單位的名稱，例如：台北市立動物園" },
                    description: { type: Type.STRING, description: "針對此點的詳細遊玩導覽、推薦菜色、特色看點或貼心交通攻略" }
                  },
                  required: ["time", "name", "description"]
                }
              }
            },
            required: ["day", "title", "spots"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("AI 並未回傳有效的行程資訊。");
    }

    const itineraryData = JSON.parse(jsonText.trim());
    return res.json({ success: true, itinerary: itineraryData });
  } catch (error: any) {
    console.error("生成行程失敗:", error);
    return res.status(500).json({ error: error.message || "伺服器內部錯誤，生成失敗。" });
  }
});

// 2. API Route: AI Travel Companion Chat Agent
app.post("/api/itinerary/chat", async (req, res) => {
  try {
    const { messages, companionContext } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "訊息歷史紀錄為空。" });
    }

    const ai = getAiClient();

    // Context setting
    const contextPrompt = companionContext 
      ? `目前使用者正在查看一份行程規劃："${companionContext}"。` 
      : "";

    const userMessage = messages[messages.length - 1].content;
    const history = messages.slice(0, messages.length - 1).map((msg: any) => ({
      role: msg.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...history,
        { role: "user" as const, parts: [{ text: `${contextPrompt}\n\n使用者提問：${userMessage}` }] }
      ],
      config: {
        systemInstruction: "你是一位兼具細心、溫暖、幽默感的貼身 AI 旅遊秘書。你可以為使用者提供當地的天氣建議、文化禮儀、道地美食、手信推薦、收拾行李清單，以及解答任何關於旅遊或行程微調的問題。請用台灣繁體中文自然流暢地交談。"
      }
    });

    const replyText = response.text || "抱歉，我現在無法理解您的訊息。";
    return res.json({ success: true, reply: replyText });
  } catch (error: any) {
    console.error("AI 助理交談失敗:", error);
    return res.status(500).json({ error: error.message || "交談助理暫時無法回應，請稍候重試。" });
  }
});

// 3. Setup Vite Dev Middleware / Production Static Server
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server attached to express middlewares.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production build from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Application running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch(err => {
  console.error("Failed to start server:", err);
});
