import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Gamepad2, User, KeyRound } from "lucide-react";

const API_BASE = '';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = isLogin ? `${API_BASE}/api/auth/login` : `${API_BASE}/api/auth/register`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await res.json().catch(() => ({ success: false, error: "Invalid server response" }));
      
      if (data.success) {
        login({ userId: data.userId, username: data.username });
        navigate("/store");
      } else {
        setError(data.error || "An error occurred");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="glass-card border-neon-purple p-8 rounded-2xl w-full max-w-md relative z-10 flex flex-col items-center border">
        {/* Logo */}
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-full border-4 border-purple-500 border-neon-purple p-1 overflow-hidden">
            <img 
              src="https://i.postimg.cc/QtB2ww9c/logo.jpg" 
              alt="Mascot" 
              className="w-full h-full object-cover rounded-full"
              style={{ borderRadius: '50%', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Brand */}
        <h1 className="font-display text-4xl font-bold text-white mb-2 tracking-widest text-neon-purple text-center">
          𝐿𝐼𝐺𝐻𝑇 𝑀𝑂𝐷𝑆
        </h1>
        <p className="text-gray-400 mb-8 text-sm uppercase tracking-widest text-center">
          Premium Gaming Panel
        </p>

        {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-4 w-full text-center text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg py-3 pl-10 pr-4 text-white outline-none transition-all placeholder:text-gray-500"
              required
            />
          </div>
          
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg py-3 pl-10 pr-4 text-white outline-none transition-all placeholder:text-gray-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(168,85,247,0.5)] uppercase tracking-wider text-sm mt-2"
          >
            {isLogin ? "Login to Panel" : "Register Account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-gray-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-purple-400 hover:text-purple-300 transition-colors">
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>

        <div className="mt-8 pt-4 border-t border-white/10">
          <button onClick={() => navigate("/admin")} className="w-full bg-white/5 hover:bg-white/10 text-gray-300 py-2 rounded-lg text-sm border border-white/10 transition-colors">
            Go to Admin Panel
          </button>
        </div>
      </div>
    </div>
  );
}
