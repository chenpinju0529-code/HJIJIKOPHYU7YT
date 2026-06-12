import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User } from "../types";
import { UserCheck, Mail, Lock, UserPlus, Info, CheckCircle2, AlertTriangle, Eye, EyeOff } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  initialTab?: "login" | "register";
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, initialTab = "login" }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">(initialTab);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("請填寫所有欄位。");
      return;
    }

    // Load registered users from localStorage
    const users: User[] = JSON.parse(localStorage.getItem("trip_users") || "[]");
    const passwords: Record<string, string> = JSON.parse(localStorage.getItem("trip_passwords") || "{}");

    const matchedUser = users.find((u) => u.email === email);

    if (!matchedUser || passwords[matchedUser.id] !== password) {
      setError("信箱或密碼不正確，請再試一次。");
      return;
    }

    setSuccess(`歡迎回來，${matchedUser.username}！`);
    setTimeout(() => {
      onAuthSuccess(matchedUser);
      onClose();
      // Clean inputs
      setEmail("");
      setPassword("");
      setSuccess(null);
    }, 1200);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !username || !password || !confirmPassword) {
      setError("請填寫所有欄位。");
      return;
    }

    if (password.length < 6) {
      setError("為了資訊安全，密碼必須至少為 6 個字元。");
      return;
    }

    if (password !== confirmPassword) {
      setError("兩次密碼輸入不一致，請確認。");
      return;
    }

    const users: User[] = JSON.parse(localStorage.getItem("trip_users") || "[]");
    const passwords: Record<string, string> = JSON.parse(localStorage.getItem("trip_passwords") || "{}");

    if (users.some((u) => u.email === email)) {
      setError("此電子信箱已被註冊。");
      return;
    }

    const newUser: User = {
      id: "usr_" + Math.random().toString(36).substr(2, 9),
      email,
      username,
      createdAt: new Date().toISOString()
    };

    // Save
    users.push(newUser);
    passwords[newUser.id] = password;
    localStorage.setItem("trip_users", JSON.stringify(users));
    localStorage.setItem("trip_passwords", JSON.stringify(passwords));

    setSuccess("註冊成功！正在為您自動登入...");
    setTimeout(() => {
      onAuthSuccess(newUser);
      onClose();
      // Clean inputs
      setEmail("");
      setUsername("");
      setPassword("");
      setConfirmPassword("");
      setSuccess(null);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", duration: 0.4 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        id="auth-modal-card"
      >
        {/* Header / Tabs */}
        <div className="flex bg-slate-50 border-b border-slate-100">
          <button
            onClick={() => {
              setActiveTab("login");
              setError(null);
            }}
            className={`flex-1 py-4 text-center text-sm font-semibold transition-all relative ${
              activeTab === "login" ? "text-blue-600 bg-white" : "text-slate-500 hover:text-slate-800"
            }`}
            id="tab-login-btn"
          >
            登入系統
            {activeTab === "login" && (
              <motion.div
                layoutId="active-tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
              />
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab("register");
              setError(null);
            }}
            className={`flex-1 py-4 text-center text-sm font-semibold transition-all relative ${
              activeTab === "register" ? "text-blue-600 bg-white" : "text-slate-500 hover:text-slate-800"
            }`}
            id="tab-register-btn"
          >
            註冊新帳號
            {activeTab === "register" && (
              <motion.div
                layoutId="active-tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
              />
            )}
          </button>
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              {activeTab === "login" ? "歡迎使用 智能行程規劃" : "加入智遊日誌 TRIPA"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {activeTab === "login" ? "登入以管理、儲存並同步您的探索行程" : "只需幾秒鐘，開啟您的專屬 AI 行程安排"}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: activeTab === "login" ? -15 : 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeTab === "login" ? 15 : -15 }}
              transition={{ duration: 0.2 }}
            >
              {/* Notifications */}
              {error && (
                <div className="mb-4 p-3 bg-rose-50 border-l-4 border-rose-500 rounded text-xs text-rose-700 flex items-start gap-2 animate-pulse">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>{error}</div>
                </div>
              )}
              {success && (
                <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-500 rounded text-xs text-blue-700 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>{success}</div>
                </div>
              )}

              {activeTab === "login" ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">電子信箱</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                        required
                        id="login-email-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">登入密碼</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="請輸入密碼"
                        className="w-full pl-10 pr-10 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                        required
                        id="login-password-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("guest@trip.com");
                        setPassword("123456");
                        // Quick filler for testing
                        const demoUsers = JSON.parse(localStorage.getItem("trip_users") || "[]");
                        const demoPasswords = JSON.parse(localStorage.getItem("trip_passwords") || "{}");
                        if (!demoUsers.some((u: User) => u.email === "guest@trip.com")) {
                          const demoUser: User = {
                            id: "usr_guest",
                            email: "guest@trip.com",
                            username: "體驗小玩家",
                            createdAt: new Date().toISOString()
                          };
                          demoUsers.push(demoUser);
                          demoPasswords[demoUser.id] = "123456";
                          localStorage.setItem("trip_users", JSON.stringify(demoUsers));
                          localStorage.setItem("trip_passwords", JSON.stringify(demoPasswords));
                        }
                      }}
                      className="text-xs text-blue-600 hover:underline hover:text-blue-700"
                    >
                      使用體驗測試帳號一鍵填入?
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-all shadow-md shadow-blue-600/10 active:scale-[0.98]"
                    id="submit-login-btn"
                  >
                    登入
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">使用者名稱</label>
                    <div className="relative">
                      <UserCheck className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="如何稱呼您，例如：哈利旅行者"
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                        required
                        id="reg-username-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">電子信箱</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                        required
                        id="reg-email-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">密碼 (至少 6 碼)</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="輸入登入密碼"
                        className="w-full pl-10 pr-10 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                        required
                        id="reg-password-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">確認密碼</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="再次輸入密碼"
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                        required
                        id="reg-confirm-password-input"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-all shadow-md shadow-blue-600/10 active:scale-[0.98]"
                    id="submit-register-btn"
                  >
                    註冊一個專屬帳號
                  </button>
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex justify-center">
            <button
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
              id="cancel-auth-btn"
            >
              稍後再說，先以訪客身分進行規劃
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
