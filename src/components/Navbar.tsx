import React from "react";
import { User } from "../types";
import { User as UserIcon, LogOut, Compass, Sparkles, LogIn, Star, UserPlus } from "lucide-react";

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

export default function Navbar({ user, onLogout, onLoginClick, onRegisterClick }: NavbarProps) {
  return (
    <nav className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 z-30 sticky top-0 shrink-0" id="main-navigation-navbar">
      {/* Brand logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/10">
          <Compass className="w-5 h-5 animate-spin-slow text-white" />
        </div>
        <div>
          <span className="text-base font-black tracking-tight text-slate-800 block">
            智遊日誌 <span className="text-blue-650">TRIPA</span>
          </span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block -mt-1">
            AI 行程專家
          </span>
        </div>
      </div>

      {/* User authentication states */}
      <div className="flex items-center gap-2.5">
        {user ? (
          <div className="flex items-center gap-3">
            {/* User detail */}
            <div className="hidden sm:block text-right">
              <span className="text-xs font-extrabold text-slate-700 block">
                {user.username}
              </span>
              <span className="text-[10px] text-blue-600 block font-medium leading-none mt-0.5">
                探索玩家
              </span>
            </div>

            {/* Avatar block with logout dropdown button directly */}
            <div className="flex items-center gap-1.5 p-1 px-2.5 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold font-sans">
                {user.username.charAt(0).toUpperCase()}
              </div>
              
              <button
                onClick={onLogout}
                className="text-slate-400 hover:text-rose-600 transition p-1 hover:bg-slate-150 rounded"
                title="登出系統"
                id="navbar-logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              onClick={onLoginClick}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 transition cursor-pointer flex items-center gap-1"
              id="navbar-login-btn"
            >
              <LogIn className="w-3.5 h-3.5" />
              登入
            </button>
            <button
              onClick={onRegisterClick}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition shadow-sm cursor-pointer flex items-center gap-1"
              id="navbar-register-btn"
            >
              <UserPlus className="w-3.5 h-3.5" />
              註冊
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
