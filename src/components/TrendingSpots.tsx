import React from "react";
import { Compass, Sparkles, MapPin, Search, Star, Heart, Landmark, PlusCircle } from "lucide-react";
import { motion } from "motion/react";

interface TrendingSpotsProps {
  onSelectDestination: (dest: string) => void;
}

const TRENDING_PLACES = [
  {
    city: "京都",
    country: "日本",
    tag: "文化經典 ⛩️",
    rating: 4.9,
    description: "造訪千本鳥居、金閣寺與古色古香的清水寺，沈浸在濃厚的歷史文化氣息中。",
    highlights: ["伏見稻荷大社", "嵐山竹林", "祇園花街"]
  },
  {
    city: "東京",
    country: "日本",
    tag: "現代科技 🗼",
    rating: 4.8,
    description: "結合潮流時尚、經典動漫與米其林美食。從澀谷十字路口到清幽的明治神宮。",
    highlights: ["淺草寺", "東京晴空塔", "新宿御苑"]
  },
  {
    city: "巴黎",
    country: "法國",
    tag: "浪漫藝術 🏰",
    rating: 4.9,
    description: "走過塞納河畔、香榭麗舍大道，並在浮宮內一睹蒙娜麗莎的迷人魅力。",
    highlights: ["艾菲爾鐵塔", "凱旋門", "凡爾賽宮"]
  },
  {
    city: "紐約",
    country: "美國",
    tag: "不夜繁華 🗽",
    rating: 4.7,
    description: "感受大蘋果的頂尖藝術能量，漫步於中央公園、時代廣場與百老匯歌劇。",
    highlights: ["大都會博物館", "自由女神像", "帝國大廈"]
  },
  {
    city: "曼谷",
    country: "泰國",
    tag: "南國夏夜 🌴",
    rating: 4.6,
    description: "體驗泰式奢華精油 SPA、古老玉佛寺、水上市場冒險以及酸辣道地的在地特色街頭美食。",
    highlights: ["鄭王廟", "經典大皇宮", "考山路夜市"]
  },
  {
    city: "墾丁",
    country: "台灣",
    tag: "蔚藍陽光 🏖️",
    rating: 4.7,
    description: "奔向國境之南的海風與沙灘。享受夜市小吃、浮潛衝浪，並在龍磐公園仰望無光害星空。",
    highlights: ["南灣衝浪", "鵝鑾鼻燈塔", "墾丁大街夜市"]
  }
];

export default function TrendingSpots({ onSelectDestination }: TrendingSpotsProps) {
  return (
    <div className="space-y-6" id="trending-spots-container">
      {/* Introduction */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
          <Compass className="w-6.5 h-6.5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">全球超人氣熱門探索景點</h2>
          <p className="text-xs text-slate-500">
            精選探險目的地。點擊任何城市卡片即可自動為您預載，快速生成專屬行程！
          </p>
        </div>
      </div>

      {/* Grid of Trending Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TRENDING_PLACES.map((place, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: idx * 0.05 }}
            whileHover={{ y: -4, transition: { duration: 0.15 } }}
            className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md flex flex-col justify-between h-full group"
            id={`trending-card-${place.city}`}
          >
            <div className="space-y-4">
              {/* Card top flags */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-amber-50 rounded px-2.5 py-0.5 text-amber-700 font-bold border border-amber-100">
                  {place.tag}
                </span>
                <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <span>{place.rating}</span>
                </div>
              </div>

              {/* Destination Title */}
              <div>
                <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-1.5 group-hover:text-amber-600 transition-colors">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  {place.city}，{place.country}
                </h3>
                <p className="text-slate-500 text-xs mt-1.5 leading-relaxed font-sans">
                  {place.description}
                </p>
              </div>

              {/* Highlight bullets */}
              <div className="space-y-1.5 pt-1.5 border-t border-slate-50">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">經典必遊</span>
                <div className="flex flex-wrap gap-1.5">
                  {place.highlights.map((h, hIdx) => (
                    <span 
                      key={hIdx} 
                      className="bg-slate-50 border border-slate-100/50 text-slate-605 text-[10px] font-semibold px-2 py-0.5 rounded-md"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Selector trigger */}
            <button
              onClick={() => onSelectDestination(place.city)}
              className="mt-6 w-full py-2.5 bg-slate-50 hover:bg-emerald-600 text-slate-700 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98]"
              id={`select-trend-btn-${place.city}`}
            >
              <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
              帶我去規劃 {place.city}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
