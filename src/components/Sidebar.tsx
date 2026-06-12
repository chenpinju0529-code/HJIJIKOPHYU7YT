import React from "react";
import { 
  Sparkles, CalendarDays, Compass, MessageSquareCode, 
  MapPin, HelpCircle, Trophy, User, BookOpen 
} from "lucide-react";

type TabType = "generator" | "list" | "trending" | "chat";

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  savedCount: number;
}

export default function Sidebar({ activeTab, setActiveTab, savedCount }: SidebarProps) {
  const MENU_ITEMS = [
    {
      id: "generator" as const,
      label: "AI 行程規劃生成器",
      icon: Sparkles,
      color: "text-blue-400",
      bg: "hover:bg-slate-800"
    },
    {
      id: "list" as const,
      label: "我的旅程清單倉庫",
      icon: CalendarDays,
      badge: savedCount > 0 ? savedCount : undefined,
      color: "text-indigo-400",
      bg: "hover:bg-slate-800"
    },
    {
      id: "trending" as const,
      label: "熱門探索景點指南",
      icon: Compass,
      color: "text-amber-400",
      bg: "hover:bg-slate-800"
    },
    {
      id: "chat" as const,
      label: "AI 隨身旅遊秘書",
      icon: MessageSquareCode,
      color: "text-sky-400",
      bg: "hover:bg-slate-800"
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col p-4 space-y-6 shrink-0" id="main-navigation-sidebar">
      {/* Title description for Sidebar */}
      <div className="hidden md:block px-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">探險中心</span>
        <h2 className="text-xs text-slate-400 font-medium mt-1 leading-normal">
          從這裡開始您的智慧旅行，無論是 AI 自動生成或是全手動編輯。
        </h2>
      </div>

      {/* Menu links list */}
      <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-1.5 md:gap-1 p-1 md:p-0 no-scrollbar select-none shrink-0">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all grow md:grow-0 whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                  : `text-slate-300 ${item.bg} hover:text-white border border-transparent`
              }`}
              id={`sidebar-tab-${item.id}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : item.color}`} />
              <span className="flex-1 text-left hidden md:inline">{item.label}</span>
              
              {/* Optional dynamic badge */}
              {item.badge !== undefined && (
                <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold font-mono ml-auto ${
                  isActive ? "bg-white text-blue-700" : "bg-slate-800 text-slate-300"
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Aesthetic Quick Tips */}
      <div className="hidden md:flex flex-col gap-3 p-4 bg-slate-800 border border-slate-705/10 rounded-2xl shrink-0 mt-auto text-xs">
        <div className="flex items-center gap-1.5 text-blue-400 font-bold">
          <Trophy className="w-4 h-4" />
          <span>智遊旅行大師</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
          在「我的行程清單」中，您可以點進任何安排好的行程點，雙擊自訂修改時間或標題、刪除不合意景點，讓行程完全為您量身規劃！
        </p>
      </div>
    </aside>
  );
}
