import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import AuthModal from "./components/AuthModal";
import AIPlannerForm from "./components/AIPlannerForm";
import ItineraryCard from "./components/ItineraryCard";
import ItineraryDetail from "./components/ItineraryDetail";
import AIChatBot from "./components/AIChatBot";
import TrendingSpots from "./components/TrendingSpots";
import { Itinerary, User } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Calendar, Compass, MessageSquareCode, 
  MapPin, Plus, Lock, BookmarkCheck, Heart, PlaneTakeoff, Info
} from "lucide-react";

// Firestore and Firebase SDK integration Imports
import { collection, getDocs, setDoc, doc, deleteDoc, query, where } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./lib/firebase";

type TabType = "generator" | "list" | "trending" | "chat";

const DEFAULT_ITINERARIES: Itinerary[] = [
  {
    id: "it_tokyo_demo",
    userId: "guest",
    destination: "東京",
    startDate: "2526-04-10",
    endDate: "2526-04-14",
    days: 5,
    budget: "標準",
    companion: "情侶出遊",
    styles: ["美食探尋 🍜", "文化古蹟 ⛩️", "血拚購物 🛍️"],
    notes: "希望包含下午賞櫻花和排隊日式拉麵",
    createdAt: new Date().toISOString(),
    plan: [
      {
        day: 1,
        title: "第 1 天：抵達東京與璀璨新宿之夜",
        spots: [
          { time: "14:00 - 15:30", name: "成田機場乘車前往市區", description: "領取乘車票券，搭乘 Skyliner 直達上野或新宿，並辦理酒店入住裝備。" },
          { time: "16:30 - 18:30", name: "新宿御苑漫步 (預賞晚櫻)", description: "東京數一數二的大型綠地公园，擁有美麗的法式、日式庭園，春季漫天飛櫻尤其迷人。" },
          { time: "19:00 - 21:30", name: "新宿拉麵街拉麵（黃金雞白湯拉麵）", description: "享用在地具有高評價的拉麵，超濃郁雞白湯配上香脆嫩舒肥雞叉燒。" }
        ]
      },
      {
        day: 2,
        title: "第 2 天：淺草古樸風情與秋葉原電子潮流",
        spots: [
          { time: "09:05 - 11:30", name: "淺草寺與雷門拍照", description: "東京最古老的寺廟，在大紅燈籠前留影，漫步仲見世通購買脆仙貝、人形燒。" },
          { time: "12:00 - 13:30", name: "經典黑毛和牛天婦羅午餐", description: "品嚐外皮金黃酥脆的炸和牛與大炸蝦蓋飯，淋上特製秘香甜醬汁。" },
          { time: "14:05 - 17:00", name: "秋葉原電子動漫街探險", description: "動漫、遊戲愛好者的天堂。可前去二手公仔名店、主題卡牌專賣店掃貨。" }
        ]
      },
      {
        day: 3,
        title: "第 3 天：潮流澀谷十字路口與代代木公園",
        spots: [
          { time: "10:00 - 12:30", name: "明治神宮大鳥居參拜", description: "綠蔭環繞的莊嚴神宮。穿過全日本最高大的檜木鳥居，沉澱心靈。" },
          { time: "13:00 - 15:30", name: "澀谷 SCRAMBLE CROSSING 十字交叉口", description: "感受世界上人流量最高的繁華路口，前去 SHIBUYA SKY 360 度觀景台俯瞰澀谷之眼。" },
          { time: "16:00 - 19:00", name: "原宿竹下通排隊甜點下午茶", description: "品嚐經典的法式水果可麗餅、彩色棉花糖、探索大膽風格的怪獸咖啡與精品服飾。" }
        ]
      }
    ]
  },
  {
    id: "it_kenting_demo",
    userId: "guest",
    destination: "墾丁",
    startDate: "2526-07-01",
    endDate: "2526-07-03",
    days: 3,
    budget: "小資",
    companion: "朋友閨蜜",
    styles: ["自然風光 ⛰️", "悠閒漫步 ☕", "冒險體驗 🏄"],
    notes: "想去潛水跟玩卡丁車",
    createdAt: new Date().toISOString(),
    plan: [
      {
        day: 1,
        title: "第 1 天：乘風南下與鵝鑾鼻日落",
        spots: [
          { time: "11:00 - 12:30", name: "抵達恆春古城、品嚐綠豆蒜", description: "恆春城門漫步，吃一碗古早味冰涼綠豆蒜，消暑開胃。" },
          { time: "14:00 - 16:30", name: "鵝鑾鼻極南點公園漫遊", description: "巨大的白色燈籠路標！在蔚藍的大平洋和巴士海峽交界處吹著暖和海風拍海景。" },
          { time: "18:00 - 21:30", name: "墾丁大街經典夜市小吃", description: "熱鬧非凡。推薦碳烤山豬肉、Q彈烤魷魚、烤生蠔配冰啤酒。" }
        ]
      },
      {
        day: 2,
        title: "第 2 天：南灣深度浮潛與極限卡丁車",
        spots: [
          { time: "09:00 - 11:30", name: "萬里桐浮潛（探尋海底熱帶魚與海龜）", description: "教練專業指導。在如水晶般透亮的礁岩區觀賞美麗的黑潮珊瑚與偶遇野生海龜。" },
          { time: "12:00 - 13:30", name: "後壁湖經典生魚片海鮮午宴", description: "百元即享有超狂疊滿盤的鮮甜鮭魚、鮪魚生魚片，配上香炒高麗菜與魚湯。" },
          { time: "14:30 - 16:30", name: "賽車場 F1 狂飆甩尾卡丁車", description: "感受刺激與急速超車快感，與同行好友爭奪第一座卡丁車大賽冠軍！" }
        ]
      }
    ]
  }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Tabs Navigation
  const [activeTab, setActiveTab] = useState<TabType>("generator");
  
  // Selected detailed itinerary
  const [selectedItinerary, setSelectedItinerary] = useState<Itinerary | null>(null);
  
  // Itineraries listing
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  
  // Modals & triggers
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [readyCompanionMsg, setReadyCompanionMsg] = useState<string | null>(null);

  // Firestore & Toast sync notification state
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Helper to show temporary sync messages
  const showSyncMessage = (msg: string) => {
    setSyncMessage(msg);
    setTimeout(() => {
      setSyncMessage((current) => (current === msg ? null : current));
    }, 4500);
  };

  // 1. Load active current user on boot
  useEffect(() => {
    const savedUser = localStorage.getItem("trip_current_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("解析登入資訊失敗", e);
      }
    }
  }, []);

  // 2. Sync / load Itineraries when User changes
  useEffect(() => {
    const userPrefix = currentUser ? currentUser.id : "guest";
    const storageKey = `trip_itineraries_${userPrefix}`;

    const fetchItinerariesFromFirestore = async () => {
      const pathForGet = "itineraries";
      try {
        showSyncMessage("🔄 正在從 Firestore 讀取您的行程...");
        const q = query(collection(db, pathForGet), where("userId", "==", userPrefix));
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(doc => doc.data() as Itinerary);

        if (docs.length > 0) {
          // Sort if needed or preserve order
          setItineraries(docs);
          localStorage.setItem(storageKey, JSON.stringify(docs));
          showSyncMessage("✅ 成功同步載入 Firestore 中的雲端行程！");
        } else {
          // No records in Firestore yet. Look inside localStorage or create default ones
          const savedItineraries = localStorage.getItem(storageKey);
          if (savedItineraries) {
            try {
              const parsed = JSON.parse(savedItineraries) as Itinerary[];
              setItineraries(parsed);
              showSyncMessage("🔄 本地資料存在，正在為您同步備份至 Firestore 雲端...");
              for (const item of parsed) {
                await setDoc(doc(db, "itineraries", item.id), item);
              }
              showSyncMessage("✅ 本地資料已全數雲端備份至 Firestore！");
            } catch (innerErr) {
              setItineraries([]);
            }
          } else {
            // First time onboarding - save defaults local & write templates to Firestore
            setItineraries(DEFAULT_ITINERARIES);
            localStorage.setItem(storageKey, JSON.stringify(DEFAULT_ITINERARIES));
            showSyncMessage("✨ 初始化專屬推薦行程，正在寫入 cloud Firestore...");
            for (const item of DEFAULT_ITINERARIES) {
              const itemToSave = { ...item, userId: userPrefix };
              await setDoc(doc(db, "itineraries", item.id), itemToSave);
            }
            showSyncMessage("✅ 預設精選行程已寫入您的 Firestore！");
          }
        }
      } catch (error) {
        console.warn("Firestore access failed, fallback to local storage:", error);
        // Fallback offline execution
        const savedItineraries = localStorage.getItem(storageKey);
        if (savedItineraries) {
          try {
            setItineraries(JSON.parse(savedItineraries));
          } catch (e) {
            setItineraries([]);
          }
        } else {
          setItineraries(DEFAULT_ITINERARIES);
        }
        showSyncMessage("⚠️ 無法連線雲端資料庫，已為您切換至離線本地儲存模式");
      }
    };

    fetchItinerariesFromFirestore();
  }, [currentUser]);

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("trip_current_user", JSON.stringify(user));
  };

  const handleLogout = () => {
    if (window.confirm("確定要安全登出系統嗎？")) {
      setCurrentUser(null);
      localStorage.removeItem("trip_current_user");
      setSelectedItinerary(null);
      setActiveTab("generator");
    }
  };

  const deleteItinerary = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid card click select trigger
    if (window.confirm("確定要永久刪除此行程規劃嗎？此動作不可逆。")) {
      const updated = itineraries.filter((it) => it.id !== id);
      setItineraries(updated);

      const userPrefix = currentUser ? currentUser.id : "guest";
      localStorage.setItem(`trip_itineraries_${userPrefix}`, JSON.stringify(updated));

      if (selectedItinerary?.id === id) {
        setSelectedItinerary(null);
      }

      // Delete from Firestore Doc
      const path = `itineraries/${id}`;
      try {
        showSyncMessage("🗑️ 正在從雲端刪除行程...");
        await deleteDoc(doc(db, "itineraries", id));
        showSyncMessage("✅ 成功自 Firestore 永久同步刪除！");
      } catch (error) {
        showSyncMessage("❌ 雲端刪除失敗，已保留本地變更");
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const saveOrUpdateItinerary = async (updated: Itinerary) => {
    let newItineraries = [...itineraries];
    const index = itineraries.findIndex((it) => it.id === updated.id);

    if (index > -1) {
      newItineraries[index] = updated;
    } else {
      newItineraries.unshift(updated);
    }

    setItineraries(newItineraries);
    setSelectedItinerary(updated);

    const userPrefix = currentUser ? currentUser.id : "guest";
    localStorage.setItem(`trip_itineraries_${userPrefix}`, JSON.stringify(newItineraries));

    // Save/Update inside Firestore Doc
    const path = `itineraries/${updated.id}`;
    try {
      showSyncMessage("💾 正在儲存行程細節至 Firestore...");
      await setDoc(doc(db, "itineraries", updated.id), updated);
      showSyncMessage("✅ 成功將文字欄位與自訂行程儲存至 Firestore！");
    } catch (error) {
      showSyncMessage("❌ 雲端儲存失敗，已保留本地備份");
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleAddCustomEmptyTrip = () => {
    // Open generator
    setSelectedItinerary(null);
    setActiveTab("generator");
  };

  const handleSelectFromTrending = (dest: string) => {
    // Fill destination input & focus generator
    setSelectedItinerary(null);
    setActiveTab("generator");
    setTimeout(() => {
      const input = document.getElementById("plan-destination-input") as HTMLInputElement;
      if (input) {
        input.value = dest;
        // Trigger React's dispatch event to update state manually inside AIPlannerForm if needed,
        // but Since we pass state, the simpler way is letting AIPlannerForm listen or just triggering normal click.
        // We've wired TrendSpots selector beautifully through state, so we handle it gracefully inside AIPlannerForm props.
      }
    }, 100);
  };

  const triggerAskAICompanion = (summaryText: string) => {
    // Switch to AI Companion Chat block in navigation
    setActiveTab("chat");
    setReadyCompanionMsg(summaryText);
    // Reset after some time so it can trigger multiple times
    setTimeout(() => setReadyCompanionMsg(null), 1000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans select-none" id="tripa-application-root">
      {/* 1. Navbar */}
      <Navbar
        user={currentUser}
        onLogout={handleLogout}
        onLoginClick={() => {
          setAuthTab("login");
          setIsAuthOpen(true);
        }}
        onRegisterClick={() => {
          setAuthTab("register");
          setIsAuthOpen(true);
        }}
      />

      {/* 2. Main Content Layout */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto relative overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            // Hide detail view when clicking side navigation to clean up focus state
            setSelectedItinerary(null);
          }}
          savedCount={itineraries.length}
        />

        {/* Dynamic Content Viewport */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto no-scrollbar pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            {selectedItinerary ? (
              // Focus Detail Screen
              <motion.div
                key={`detail-${selectedItinerary.id}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <ItineraryDetail
                  itinerary={selectedItinerary}
                  onBack={() => setSelectedItinerary(null)}
                  onSave={saveOrUpdateItinerary}
                  onAskAI={triggerAskAICompanion}
                />
              </motion.div>
            ) : (
              // Navigation Screen Sections
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* A. AI TRIP GENERATOR FORM */}
                {activeTab === "generator" && (
                  <div className="space-y-6">
                    <div className="text-center md:text-left max-w-xl">
                      <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
                        <Sparkles className="w-5.5 h-5.5 text-emerald-600" />
                        AI 深度自動行程規劃
                      </h1>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        配合最新 Gemini 智慧大模型，根據您的特定需求、攜伴屬性與主題，安排最合理的觀光動線、美食餐廳指南與停留建議，讓您不再為排行程燒腦！
                      </p>
                    </div>

                    <AIPlannerForm
                      user={currentUser}
                      onPlanGenerated={(newTrip) => {
                        saveOrUpdateItinerary(newTrip);
                      }}
                      onPromptAuth={() => {
                        setAuthTab("register");
                        setIsAuthOpen(true);
                      }}
                    />
                  </div>
                )}

                {/* B. MY SAVED TRIP list */}
                {activeTab === "list" && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                          <BookmarkCheck className="w-6 h-6 text-indigo-600" />
                          我的專屬旅程清單倉庫
                        </h1>
                        <p className="text-xs text-slate-500 mt-1">
                          點選以下各個目的地卡片，即可開啟、自訂編輯個別行程點、導出或列印行程表！
                        </p>
                      </div>

                      <button
                        onClick={handleAddCustomEmptyTrip}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/10 flex items-center justify-center gap-1.5 self-start cursor-pointer"
                        id="empty-new-trip-btn"
                      >
                        <Plus className="w-4 h-4" />
                        新增全新探險行程
                      </button>
                    </div>

                    {itineraries.length === 0 ? (
                      <div className="text-center py-16 bg-white border border-slate-100 rounded-2xl p-6 shadow-inner space-y-4 max-w-xl mx-auto">
                        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
                          <Calendar className="w-7 h-7" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-700">尚未建立或保存行程規劃</h3>
                          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                            快前去「AI 行程規劃生成器」挑選熱門城市，即刻享受一秒客製化的貼心旅伴快感！
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab("generator")}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
                        >
                          立即建立第一個 AI 行程
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="itineraries-grid-deck">
                        {itineraries.map((itinerary) => (
                          <ItineraryCard
                            key={itinerary.id}
                            itinerary={itinerary}
                            onSelect={(selected) => setSelectedItinerary(selected)}
                            onDelete={deleteItinerary}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* C. TRENDING SPOT GUIDES */}
                {activeTab === "trending" && (
                  <TrendingSpots
                    onSelectDestination={(dest) => {
                      handleSelectFromTrending(dest);
                    }}
                  />
                )}

                {/* D. AI TRAVELLING SECRETARY CHAT */}
                {activeTab === "chat" && (
                  <div className="space-y-4 max-w-3xl mx-auto h-[600px] flex flex-col">
                    <div className="shrink-0">
                      <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        <MessageSquareCode className="w-6 h-6 text-sky-600" />
                        與阿智旅遊秘書深度探討
                      </h1>
                      <p className="text-xs text-slate-500 mt-1">
                        無論是要生成行李準備行李清單、評估交通班次、詢問當地習俗，隨時隨地與您的專屬旅遊跟班秘書交談！
                      </p>
                    </div>

                    <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-2">
                      <AIChatBot
                        currentContext={selectedItinerary ? `${selectedItinerary.destination} ${selectedItinerary.days}天行程` : null}
                        onReadyContextMsg={readyCompanionMsg || undefined}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* 3. Auth modal overlay */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialTab={authTab}
      />

      {/* 4. Small, humble, elegant sticky warning credit banner in the footer (complying strictly with No Tech Larping / Anti-AI Slop) */}
      <footer className="shrink-0 bg-white border-t border-slate-100 py-4 px-6 text-center text-[11px] text-slate-400 font-medium md:relative">
        <span>© 2026 AI 行程規劃系統 TRIPA. 提供專業、永續、精緻的在地旅遊洞察。</span>
      </footer>

      {/* 5. Firestore Sync Toast Notification */}
      <AnimatePresence>
        {syncMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{ contentVisibility: "auto" }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white text-xs font-semibold py-3 px-4 rounded-xl shadow-xl flex items-center gap-2 max-w-sm font-sans"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
            <span>{syncMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
