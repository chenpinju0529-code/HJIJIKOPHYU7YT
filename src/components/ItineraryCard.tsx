import React from "react";
import { Itinerary } from "../types";
import { Calendar, Users, MapPin, Trash2, ArrowRight, DollarSign, Compass, Layers } from "lucide-react";
import { motion } from "motion/react";

interface ItineraryCardProps {
  key?: string;
  itinerary: Itinerary;
  onSelect: (itinerary: Itinerary) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

// Generate aesthetic pastel gradient background presets based on name length or content
function getCardStyle(destination: string) {
  const gradients = [
    "from-blue-600 to-cyan-500",
    "from-blue-500 to-indigo-600",
    "from-amber-500 to-orange-600",
    "from-purple-500 to-pink-600",
    "from-sky-500 to-cyan-600",
    "from-rose-500 to-pink-600"
  ];
  const charCodeSum = destination.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const index = charCodeSum % gradients.length;
  return gradients[index];
}

export default function ItineraryCard({ itinerary, onSelect, onDelete }: ItineraryCardProps) {
  const gradientClass = getCardStyle(itinerary.destination);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={() => onSelect(itinerary)}
      className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md cursor-pointer overflow-hidden flex flex-col h-full group"
      id={`itinerary-card-${itinerary.id}`}
    >
      {/* Visual Header Grid Banner */}
      <div className={`p-4 bg-gradient-to-r ${gradientClass} text-white relative h-36 flex flex-col justify-between shrink-0`}>
        {/* Subtle decorative grid pattern background overlay */}
        <div className="absolute inset-0 bg-white/5 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none"></div>

        <div className="flex items-start justify-between relative z-10">
          <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-widest flex items-center gap-1">
            <Layers className="w-3 h-3" />
            {itinerary.days} 天旅遊
          </span>

          <button
            onClick={(e) => onDelete(itinerary.id, e)}
            className="p-1.5 bg-black/15 hover:bg-rose-600 text-white hover:text-white rounded-lg transition-all absolute right-0 top-0"
            title="刪除行程"
            id={`delete-btn-${itinerary.id}`}
          >
            <Trash2 className="w-3.8 h-3.8" />
          </button>
        </div>

        <div className="relative z-10 space-y-1 mt-auto">
          <div className="text-xs text-white/80 font-semibold tracking-wider flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-white/90" />
            <span>探索城市</span>
          </div>
          <h3 className="text-xl font-black tracking-tight leading-none drop-shadow-sm truncate">
            {itinerary.destination}
          </h3>
        </div>
      </div>

      {/* Content Metadata */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Main info row */}
          <div className="grid grid-cols-2 gap-2 text-slate-500 text-xs">
            <div className="flex items-center gap-1 text-slate-600 font-medium">
              <Users className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="truncate">{itinerary.companion}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-600 font-medium justify-end">
              <DollarSign className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{itinerary.budget}預算</span>
            </div>
          </div>

          {/* Style Pills list */}
          {itinerary.styles && itinerary.styles.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {itinerary.styles.slice(0, 3).map((style, idx) => (
                <span
                  key={idx}
                  className="bg-slate-50 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-slate-100"
                >
                  {style}
                </span>
              ))}
              {itinerary.styles.length > 3 && (
                <span className="text-[10px] text-slate-400 font-medium px-1 py-0.5">
                  +{itinerary.styles.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Quick excerpt */}
          <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
            第一天：{itinerary.plan[0]?.title || "精彩旅程規劃中"}。預計探索{" "}
            {itinerary.plan[0]?.spots?.map(s => s.name).slice(0, 2).join("、") || "各大名勝地標"}。
          </p>
        </div>

        {/* Card Footer action link */}
        <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-blue-600 group-hover:text-blue-700 shrink-0">
          <span>開啟行程詳情</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
        </div>
      </div>
    </motion.div>
  );
}
