import React, { useState } from "react";
import { Sparkles, Calendar, MapPin, DollarSign, Users, Compass, HelpCircle, FileText, Plus } from "lucide-react";
import { Itinerary, User } from "../types";
import { motion } from "motion/react";

interface AIPlannerFormProps {
  user: User | null;
  onPlanGenerated: (itinerary: Itinerary) => void;
  onPromptAuth: () => void;
}

const COMMON_DESTINATIONS = ["東京", "京都", "巴黎", "紐約", "首爾", "墾丁", "澎湖", "曼谷", "沖繩"];
const TRAVEL_STYLES = [
  { id: "gourmet", label: "美食探尋 🍜", color: "bg-red-50 hover:bg-red-100 text-red-700 border-red-200" },
  { id: "culture", label: "文化古蹟 ⛩️", color: "bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200" },
  { id: "nature", label: "自然風光 ⛰️", color: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200" },
  { id: "shopping", label: "血拚購物 🛍️", color: "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200" },
  { id: "kids", label: "親子友善 🏰", color: "bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-200" },
  { id: "adventure", label: "冒險體驗 🏄", color: "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200" },
  { id: "photo", label: "網美拍照 📸", color: "bg-pink-50 hover:bg-pink-100 text-pink-700 border-pink-200" },
  { id: "relax", label: "悠閒漫步 ☕", color: "bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-200" }
];

export default function AIPlannerForm({ user, onPlanGenerated, onPromptAuth }: AIPlannerFormProps) {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState<"小資" | "標準" | "奢華">("標準");
  const [companion, setCompanion] = useState("獨自旅行");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleStyle = (label: string) => {
    setSelectedStyles(prev =>
      prev.includes(label) ? prev.filter(s => s !== label) : [...prev, label]
    );
  };

  const startDemoplanner = () => {
    // Fallback static creator for Offline or Guest use
    const randomId = "it_" + Math.random().toString(36).substr(2, 9);
    const demoPlan = [];
    for (let d = 1; d <= days; d++) {
      demoPlan.push({
        day: d,
        title: `${destination}第 ${d} 天：自訂探險日程`,
        spots: [
          { time: "09:00 - 11:00", name: `精彩第一站 (雙擊編輯)`, description: "點選右方編輯按鈕或雙擊此文字，即可自由編修行程與筆記！" },
          { time: "12:00 - 13:30", name: `在地精選午餐`, description: "找尋道地特色美食餐廳。" },
          { time: "14:00 - 17:00", name: `深度景點體驗`, description: "適合午后的閒適景點安排。" }
        ]
      });
    }

    const newItinerary: Itinerary = {
      id: randomId,
      userId: user?.id || "guest",
      destination: destination || "未命名目的地",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      days,
      budget,
      companion,
      styles: selectedStyles.length > 0 ? selectedStyles : ["自主探索"],
      notes,
      plan: demoPlan,
      createdAt: new Date().toISOString()
    };

    onPlanGenerated(newItinerary);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!destination.trim()) {
      setErrorMessage("請輸入您的旅遊目的地，例如：東京。");
      return;
    }

    setIsGenerating(true);

    try {
      // Call full-stack Express server
      const response = await fetch("/api/itinerary/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destination.trim(),
          days,
          budget,
          companion,
          style: selectedStyles,
          notes
        })
      });

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || "規劃失敗，後端呼叫異常。");
      }

      const generatedPlan = data.itinerary;
      
      const newItinerary: Itinerary = {
        id: "it_" + Math.random().toString(36).substr(2, 9),
        userId: user?.id || "guest",
        destination: destination.trim(),
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        days,
        budget,
        companion,
        styles: selectedStyles.length > 0 ? selectedStyles : ["智慧生成"],
        notes,
        plan: generatedPlan,
        createdAt: new Date().toISOString()
      };

      onPlanGenerated(newItinerary);
    } catch (err: any) {
      console.warn("AI 生成遭遇異常，啟動自主規劃引擎:", err);
      // Fallback elegant notification + start empty/partially filled itinerary
      setErrorMessage(`AI 生成連線受限或 API 額度用盡。沒關係！我們為您啟動了「自主手動規劃引擎」，已預先為您架構好 ${days} 天的行程雛形，您可以完全自由編輯！`);
      
      setTimeout(() => {
        startDemoplanner();
        setErrorMessage(null);
      }, 3500);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-3xl mx-auto" id="ai-planner-form-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">AI 智能旅遊規劃大靈精</h2>
          <p className="text-xs text-slate-500">輸入您的偏好設定，一秒自動規劃具可行性的完美旅程！</p>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded text-xs text-amber-800 leading-relaxed">
          <p className="font-semibold">{errorMessage.startsWith("AI") ? "✨ 連線提示" : "請填寫重要資訊"}</p>
          <p className="mt-1">{errorMessage}</p>
        </div>
      )}

      {isGenerating ? (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            <Sparkles className="w-6 h-6 text-blue-500 absolute top-5 left-5 animate-pulse" />
          </div>
          <div className="max-w-md">
            <h3 className="font-bold text-slate-700 text-base">正在飛往未來為您打包行程中...</h3>
            <p className="text-xs text-slate-400 mt-2 animate-bounce">
              正在探索 {destination} 的熱門地標、在地私房美食及最順暢交通路線！
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 text-[10px] text-slate-400">
              <span className="px-2 py-1 bg-slate-50 rounded">🔍 篩選優質停留點</span>
              <span className="px-2 py-1 bg-slate-50 rounded">⏱️ 精密計算路途時間</span>
              <span className="px-2 py-1 bg-slate-50 rounded">🍜 匯整排隊美食推薦</span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Destination */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-rose-500" />
              旅遊目的地 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="想去哪裡玩？例如：東京、巴黎、澎湖、礁溪"
              className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
              required
              id="plan-destination-input"
            />
            
            {/* Quick selectors */}
            <div className="mt-2.5 flex flex-wrap gap-1.5 items-center">
              <span className="text-[11px] text-slate-400 mr-1">熱門關鍵字：</span>
              {COMMON_DESTINATIONS.map((dest) => (
                <button
                  key={dest}
                  type="button"
                  onClick={() => setDestination(dest)}
                  className={`px-2.5 py-1 text-xs rounded-full border transition-all ${
                    destination === dest
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-600 hover:bg-slate-50 border-slate-200"
                  }`}
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Days Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-500" />
                規劃天數
              </label>
              <select
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                id="plan-days-select"
              >
                {[1, 2, 3, 4, 5, 6, 7, 10, 14].map((num) => (
                  <option key={num} value={num}>{num} 天 {num > 1 ? `(${num-1} 晚)` : ""}</option>
                ))}
              </select>
            </div>

            {/* Budget Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-amber-500" />
                預算層級
              </label>
              <div className="grid grid-cols-3 bg-slate-100 rounded-lg p-1 text-xs">
                {(["小資", "標準", "奢華"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudget(tier)}
                    className={`py-2 text-center rounded-md font-medium transition-all ${
                      budget === tier
                        ? "bg-white text-slate-800 shadow"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Companion Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-500" />
                旅伴成員
              </label>
              <select
                value={companion}
                onChange={(e) => setCompanion(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                id="plan-companion-select"
              >
                <option value="獨自旅行">獨享自我時間 🚶</option>
                <option value="情侶出遊">浪漫情侶放閃 👩‍❤️‍👨</option>
                <option value="家庭親子">趣味溫馨親子 👨‍👩‍👧‍👦</option>
                <option value="朋友閨蜜">嗨咖朋友死黨 👥</option>
                <option value="孝親之旅">沉穩舒適孝親 👵👴</option>
              </select>
            </div>
          </div>

          {/* Style categories */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-sky-500" />
              探索主題與旅遊風格 (可複選)
            </label>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map((style) => {
                const isSelected = selectedStyles.includes(style.label);
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => toggleStyle(style.label)}
                    className={`px-3 py-1.5 text-xs rounded-xl border transition-all ${style.color} ${
                      isSelected 
                        ? "ring-2 ring-blue-500/50 scale-[1.03] font-semibold border-blue-500" 
                        : "opacity-80"
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-violet-500" />
              特別細節或額外叮嚀 (選填)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="例如：想要包含星期六下午去買手信、需要無障礙路線、要安排當地海鮮大餐、偏好公共交通或自駕..."
              rows={3}
              className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
              id="plan-notes-textarea"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 group cursor-pointer active:scale-[0.98]"
              id="submit-gen-itinerary-btn"
            >
              <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              開始 AI 智能一鍵規劃
            </button>
            
            <button
              type="button"
              onClick={startDemoplanner}
              className="py-3 px-5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
              id="submit-manual-itinerary-btn"
            >
              <FileText className="w-4 h-4" />
              手動建立空白架構
            </button>
          </div>
          
          {!user && (
            <p className="text-[11px] text-center text-slate-400 mt-2">
              💡 貼心提醒：您目前以訪客身分進行規劃。
              <button 
                type="button" 
                onClick={onPromptAuth}
                className="text-blue-600 hover:underline inline ml-1 font-medium"
              >
                立即登入/註冊
              </button> 
              即可保存您的專屬旅程，永不遺失！
            </p>
          )}
        </form>
      )}
    </div>
  );
}
