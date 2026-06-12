import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, Sparkles, User, HelpCircle, RefreshCw, Trash2, Info, Compass, HelpCircle as SuggestionIcon } from "lucide-react";
import { motion } from "motion/react";

interface AIChatBotProps {
  currentContext: string | null; // Selected Trip description if any
  onReadyContextMsg?: string;   // Triggered preset message
}

const PRESET_SUGGESTIONS = [
  "🎒 幫我列出適合該地幾天旅遊的打包清單",
  "🌦️ 這趟旅程我想了解當地的天氣和穿搭建議",
  "🏮 當地有什麼一定要注意的特殊風俗或交通禮儀？",
  "🎁 推薦幾款絕對不能錯過的必買特色伴手禮"
];

export default function AIChatBot({ currentContext, onReadyContextMsg }: AIChatBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: "👋 您好！我是您的 AI 旅遊秘書阿智。我可以提供即時行李清單、天氣穿搭、行程微調建議以及地方美食攻略喔！\n\n您可以直接挑選下方的熱門問答，或是直接輸入您的疑問！",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, []);

  // Listen to ready message injection (clicked from details)
  useEffect(() => {
    if (onReadyContextMsg) {
      handleSendMessageText(`我有一份 ${onReadyContextMsg}，您可以根據這個給我一些實用的行前準備建議和必吃私房名單嗎？`);
    }
  }, [onReadyContextMsg]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessageText = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    try {
      // Setup payload sending history excluding welcome
      const payloadMessages = [...messages.filter(m => m.id !== "welcome"), userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/itinerary/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payloadMessages,
          companionContext: currentContext
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "連線至助理伺服器失敗。");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: "ai_" + Date.now(),
          role: "assistant",
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: "ai_err_" + Date.now(),
          role: "assistant",
          content: `⚠️ 【連線異常】阿智暫時忙不過來。沒關係！這裡提供了一些常見旅遊提示：如果是海島請帶著防曬，如果是高緯度記得帶上保暖衣物！詳細錯誤：${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm("確定要清空所有與助理的聊天紀錄嗎？")) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: "👋 歷史紀錄已清空。您可以重新開始對話。我有什麼可以幫您的？",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden shadow-inner" id="ai-companion-drawer">
      {/* Bot Chat Header */}
      <div className="bg-slate-900 px-4 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600 rounded-lg text-white">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">AI 御用旅遊推手助理</span>
            {currentContext ? (
              <span className="text-[10px] text-slate-300 block leading-none">正在搭配行程：{currentContext.substring(0, 8)}...</span>
            ) : (
                <span className="text-[10px] text-blue-400 block leading-none">線上諮詢中</span>
            )}
          </div>
        </div>
        
        <button
          onClick={clearHistory}
          className="p-1 text-slate-400 hover:text-rose-400 rounded transition"
          title="清空對話"
          id="clear-chat-btn"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
        {messages.map((msg) => {
          const isAI = msg.role === "assistant";
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isAI ? "" : "flex-row-reverse"}`}
            >
              {/* Avatar */}
              <div className={`p-1.5 rounded-lg shrink-0 ${isAI ? "bg-slate-800 text-white" : "bg-slate-200 text-slate-700"}`}>
                {isAI ? <Compass className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              </div>

              {/* Message bubble */}
              <div className="space-y-1 max-w-[80%]">
                <div className={`p-3 rounded-2xl whitespace-pre-line leading-relaxed shadow-sm ${
                  isAI 
                    ? "bg-white text-slate-800 rounded-tl-none border border-slate-100" 
                    : "bg-blue-600 text-white rounded-tr-none"
                }`}>
                  {msg.content}
                </div>
                <div className={`text-[9px] text-slate-400 ${isAI ? "text-left" : "text-right"}`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 bg-slate-800 text-white rounded-lg shrink-0">
              <Compass className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-white p-3 border border-slate-100 rounded-2xl rounded-tl-none text-slate-400 italic">
              阿智秘書正在快馬加鞭回覆中...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips */}
      {messages.length < 5 && !isTyping && (
        <div className="px-3 py-2 bg-slate-100/50 border-t border-slate-150 shrink-0">
          <div className="text-[10px] text-slate-400 mb-1 font-semibold flex items-center gap-1">
            <SuggestionIcon className="w-3 h-3 text-slate-400" />
            熱門速問：
          </div>
          <div className="flex flex-col gap-1.5">
            {PRESET_SUGGESTIONS.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessageText(s)}
                className="text-left text-[11px] bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-350 p-1.5 rounded-lg text-slate-600 transition"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input panel */}
      <div className="p-3 bg-white border-t border-slate-100 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessageText(inputVal);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder={isTyping ? "請稍候..." : "向 AI 秘書提問旅遊準備、必買..."}
            disabled={isTyping}
            className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all disabled:opacity-50"
            id="chat-message-input"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isTyping}
            className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl transition flex items-center justify-center shrink-0"
            id="submit-chat-msg-btn"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
