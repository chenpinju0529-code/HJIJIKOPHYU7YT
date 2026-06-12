import React, { useState } from "react";
import { Itinerary, Spot, DayPlan } from "../types";
import { 
  ArrowLeft, Calendar, MapPin, Sparkles, Clock, Edit3, Trash2, 
  Plus, Check, X, Download, Flame, Eye, Share2, Compass, MessageCircle, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ItineraryDetailProps {
  itinerary: Itinerary;
  onBack: () => void;
  onSave: (updated: Itinerary) => void;
  onAskAI: (itineraryContext: string) => void;
}

export default function ItineraryDetail({ itinerary, onBack, onSave, onAskAI }: ItineraryDetailProps) {
  const [activeDay, setActiveDay] = useState<number>(1);
  const [editingSpot, setEditingSpot] = useState<{ dayIndex: number; spotIndex: number } | null>(null);
  const [tempSpot, setTempSpot] = useState<Spot>({ time: "", name: "", description: "" });
  
  // Custom spot creator
  const [showAddForm, setShowAddForm] = useState<number | null>(null); // State: dayNumber
  const [newSpot, setNewSpot] = useState<Spot>({ time: "18:00 - 19:30", name: "", description: "" });

  const handleEditSpotClick = (dayIndex: number, spotIndex: number, spot: Spot) => {
    setEditingSpot({ dayIndex, spotIndex });
    setTempSpot({ ...spot });
  };

  const handleSaveSpotEdit = () => {
    if (!editingSpot) return;
    const updatedPlan = [...itinerary.plan];
    updatedPlan[editingSpot.dayIndex].spots[editingSpot.spotIndex] = { ...tempSpot };
    
    // Save updated itinerary
    onSave({
      ...itinerary,
      plan: updatedPlan
    });
    setEditingSpot(null);
  };

  const handleDeleteSpot = (dayIndex: number, spotIndex: number) => {
    if (window.confirm("確定要刪除此行程點嗎？")) {
      const updatedPlan = [...itinerary.plan];
      updatedPlan[dayIndex].spots.splice(spotIndex, 1);
      
      onSave({
        ...itinerary,
        plan: updatedPlan
      });
      // Reset active editing states if matched
      if (editingSpot && editingSpot.dayIndex === dayIndex && editingSpot.spotIndex === spotIndex) {
        setEditingSpot(null);
      }
    }
  };

  const handleAddStop = (dayNumber: number) => {
    if (!newSpot.name.trim()) return;
    
    const dayIndex = itinerary.plan.findIndex(d => d.day === dayNumber);
    if (dayIndex === -1) return;

    const updatedPlan = [...itinerary.plan];
    updatedPlan[dayIndex].spots.push({ ...newSpot });

    // Order spots by tentative starting time if possible, or leave as sequence
    onSave({
      ...itinerary,
      plan: updatedPlan
    });

    // Reset
    setShowAddForm(null);
    setNewSpot({ time: "18:00 - 19:30", name: "", description: "" });
  };

  const handleExportCSV = () => {
    let csvContent = "\uFEFF"; // BOM for excel zh-TW decoding
    csvContent += "天數,當日主題,時間,景點/餐廳名稱,內容說明\n";

    itinerary.plan.forEach((dayData) => {
      dayData.spots.forEach((spot) => {
        const cleanName = spot.name.replace(/"/g, '""');
        const cleanDesc = spot.description.replace(/"/g, '""');
        const cleanTitle = dayData.title.replace(/"/g, '""');
        csvContent += `"第 ${dayData.day} 天","${cleanTitle}","${spot.time}","${cleanName}","${cleanDesc}"\n`;
      });
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${itinerary.destination}_${itinerary.days}天行程規劃表.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(itinerary, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${itinerary.destination}_行程規劃.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const triggerAskAIContext = () => {
    const summary = `${itinerary.destination} ${itinerary.days}天行程。第1天主題為${itinerary.plan[0]?.title || "無"}... 請向助理詢問交通或行李打包建議。`;
    onAskAI(summary);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="itinerary-detail-container">
      {/* Back Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors group cursor-pointer inline-flex self-start"
          id="back-list-btn"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          返回行程清單
        </button>

        {/* Action button groupings */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={triggerAskAIContext}
            className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-105 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            id="detail-ask-ai-btn"
          >
            <MessageCircle className="w-3.8 h-3.8" />
            問 AI 這趟旅程建議
          </button>
          
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            id="detail-csv-export-btn"
          >
            <Download className="w-3.8 h-3.8" />
            導出 Excel (CSV)
          </button>

          <button
            onClick={handleExportJSON}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer hover:border-slate-300"
            id="detail-json-export-btn"
          >
            儲存備份 JSON
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            id="detail-print-btn"
          >
            列印 / 存為 PDF
          </button>
        </div>
      </div>

      {/* Main card metadata Hero */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-md">
        <div className="absolute right-0 bottom-0 opacity-10 translate-x-1/10 translate-y-1/10 text-white">
          <Compass className="w-64 h-64" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-400 font-medium text-[11px] rounded-full border border-blue-500/30">
                {itinerary.days} 天行程
              </span>
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-400 font-medium text-[11px] rounded-full border border-amber-500/30">
                {itinerary.budget} 預算
              </span>
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-400 font-medium text-[11px] rounded-full border border-indigo-500/30">
                {itinerary.companion}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              探索景點：{itinerary.destination}
            </h1>

            {itinerary.styles && itinerary.styles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-xs text-slate-300 items-center">
                <span>風格：</span>
                {itinerary.styles.map((style, idx) => (
                  <span key={idx} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                    {style}
                  </span>
                ))}
              </div>
            )}

            {itinerary.notes && (
              <p className="text-xs text-slate-400 max-w-xl italic mt-1 bg-slate-800/40 p-2.5 rounded-lg border border-slate-800/80">
                ✏️ 秘書提醒的備註：{itinerary.notes}
              </p>
            )}
          </div>

          <div className="shrink-0 flex md:flex-col bg-white/5 border border-white/10 rounded-xl p-4 text-center justify-around md:justify-center md:gap-2">
            <div>
              <div className="text-[10px] text-slate-400">總行程天數</div>
              <div className="text-xl font-bold font-mono text-blue-400">{itinerary.days} Days</div>
            </div>
            <div className="h-8 w-[1px] bg-white/10 md:w-full md:h-[1px]"></div>
            <div>
              <div className="text-[10px] text-slate-400">總計停留點</div>
              <div className="text-xl font-bold font-mono text-blue-400">
                {itinerary.plan.reduce((sum, day) => sum + day.spots.length, 0)} 個
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Days Tabs Selection */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3 font-medium">
        {itinerary.plan.map((dayData) => (
          <button
            key={dayData.day}
            onClick={() => setActiveDay(dayData.day)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeDay === dayData.day
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100"
            }`}
          >
            第 {dayData.day} 天：{dayData.title.split("：")[1] || dayData.title.split(":")[1] || "精選景點"}
          </button>
        ))}
      </div>

      {/* Single Day Detail Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {itinerary.plan.map((dayData, dayIdx) => {
            if (dayData.day !== activeDay) return null;
            return (
              <div key={dayData.day} className="space-y-6">
                {/* Day Header Editable Title */}
                <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-blue-600 font-bold tracking-wider uppercase block">DAY {dayData.day} Schedule</span>
                    <input
                      type="text"
                      value={dayData.title}
                      onChange={(e) => {
                        const updatedPlan = [...itinerary.plan];
                        updatedPlan[dayIdx].title = e.target.value;
                        onSave({ ...itinerary, plan: updatedPlan });
                      }}
                      className="text-sm font-bold text-slate-850 bg-transparent border-b border-transparent hover:border-slate-350 focus:border-blue-500 focus:outline-none w-full max-w-md py-0.5 mt-0.5 font-sans"
                    />
                  </div>
                  <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse shrink-0"></div>
                </div>

                {/* Spots Listing - Interactive Timeline */}
                <div className="relative border-l-2 border-slate-100 pl-6 ml-3.5 space-y-8">
                  {dayData.spots.map((spot, spotIdx) => {
                    const isEditingThis = editingSpot?.dayIndex === dayIdx && editingSpot?.spotIndex === spotIdx;
                    return (
                      <div key={spotIdx} className="relative group/spot">
                        {/* Bullet circle */}
                        <div className="absolute -left-[32px] top-1.5 p-1 bg-white border-2 border-blue-500 rounded-full text-blue-600">
                          <Clock className="w-3 h-3" />
                        </div>

                        {isEditingThis ? (
                          // Editing Card mode
                          <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-200 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[10px] text-indigo-700 font-bold mb-1">停留時間</label>
                                <input
                                  type="text"
                                  value={tempSpot.time}
                                  onChange={(e) => setTempSpot({ ...tempSpot, time: e.target.value })}
                                  className="w-full text-xs px-2 py-1.5 bg-white border border-indigo-200 rounded focus:outline-indigo-500 font-mono font-sans"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[10px] text-indigo-700 font-bold mb-1">景點或活動名稱</label>
                                <input
                                  type="text"
                                  value={tempSpot.name}
                                  onChange={(e) => setTempSpot({ ...tempSpot, name: e.target.value })}
                                  className="w-full text-xs px-2 py-1.5 bg-white border border-indigo-200 rounded focus:outline-indigo-500 font-sans"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] text-indigo-700 font-bold mb-1">活動簡介與貼心提醒</label>
                              <textarea
                                value={tempSpot.description}
                                onChange={(e) => setTempSpot({ ...tempSpot, description: e.target.value })}
                                rows={2}
                                className="w-full text-xs p-2 bg-white border border-indigo-200 rounded focus:outline-indigo-500 font-sans"
                              />
                            </div>

                            <div className="flex justify-end gap-2 text-xs font-semibold">
                              <button
                                onClick={() => setEditingSpot(null)}
                                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                              >
                                取消
                              </button>
                              <button
                                onClick={handleSaveSpotEdit}
                                className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1 transition"
                              >
                                <Check className="w-3.5 h-3.5" /> 儲存修改
                              </button>
                            </div>
                          </div>
                        ) : (
                          // View Spot Card Mode
                          <div className="bg-white hover:bg-slate-50/50 p-4 border border-slate-100 rounded-xl transition-all shadow-sm hover:shadow-md relative">
                            {/* Action overlay buttons */}
                            <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 group-hover/spot:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleEditSpotClick(dayIdx, spotIdx, spot)}
                                className="p-1.5 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 border border-slate-150 rounded text-slate-400 transition"
                                title="編輯此項目"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSpot(dayIdx, spotIdx)}
                                className="p-1.5 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 border border-slate-150 rounded text-slate-400 transition"
                                title="刪除此目"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-start md:gap-4">
                              <div className="flex items-center gap-1 text-xs font-semibold text-blue-605 bg-blue-50 border border-blue-100 rounded px-2 py-0.5 shrink-0 self-start mb-2 sm:mb-0">
                                <Clock className="w-3 h-3 text-blue-500" />
                                {spot.time}
                              </div>
                              <div className="space-y-1.5 pr-14">
                                <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                                  {spot.name}
                                </h4>
                                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                                  {spot.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add spot trigger button */}
                {showAddForm === dayData.day ? (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-blue-50/50 border border-blue-100 rounded-xl space-y-4"
                  >
                    <h4 className="text-xs font-bold text-slate-800">新增行程活動點</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">停留時間</label>
                        <input
                          type="text"
                          value={newSpot.time}
                          onChange={(e) => setNewSpot({ ...newSpot, time: e.target.value })}
                          placeholder="例如：19:30 - 21:00"
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-1">活動/景點名稱 <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          value={newSpot.name}
                          onChange={(e) => setNewSpot({ ...newSpot, name: e.target.value })}
                          placeholder="例如：台北市觀光夜市吃飯 / 超商購物"
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 mb-1">簡單內容備忘 / 交通備註</label>
                      <textarea
                        value={newSpot.description}
                        onChange={(e) => setNewSpot({ ...newSpot, description: e.target.value })}
                        placeholder="例如：捷運可直達、要記得品嚐地道的起司馬鈴薯跟大腸包小腸。"
                        rows={2}
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        onClick={() => setShowAddForm(null)}
                        className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => handleAddStop(dayData.day)}
                        disabled={!newSpot.name.trim()}
                        className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
                      >
                        確認加入行程一覽
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <button
                    onClick={() => setShowAddForm(dayData.day)}
                    className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-blue-400 text-slate-500 hover:text-blue-700 hover:bg-blue-50/20 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    新增此天的停留點/景點
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Info Section */}
        <div className="space-y-4">
          <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              旅遊常識與提醒
            </h3>
            
            <ul className="text-xs text-slate-500 space-y-2.5 leading-relaxed list-disc list-inside">
              <li>此處為本系統一鍵即時生成的建議。您可自由點選個別行程進行修正與刪除。</li>
              <li>任何新增行程或更動，皆會自動儲存至您的個人帳號資料庫（瀏覽器本機）。</li>
              <li>點選右上角的「問 AI 行程建議」可以常駐詢問您的貼身旅遊助理！</li>
            </ul>
          </div>

          <div className="p-4 bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl shadow-sm relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10">
              <Compass className="w-32 h-32" />
            </div>
            
            <h3 className="font-extrabold text-xs uppercase tracking-wider mb-2">需要幫忙調整行程？</h3>
            <p className="text-[11px] text-slate-300 leading-normal mb-3">
              例如：「可以把第二天下午的行程移到第三天嗎？」或「幫我評估第二天的時間安排會不會太緊？」
            </p>
            <button
              onClick={triggerAskAIContext}
              className="w-full py-2 bg-white hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-650" />
              與 AI 秘書商量調整
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
