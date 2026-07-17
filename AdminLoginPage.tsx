import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

const ADMIN_CREDS = {
  username: "admin",
  password: "alok@0786"
};

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === ADMIN_CREDS.username && password === ADMIN_CREDS.password) {
      localStorage.setItem("admin_logged_in", "true");
      navigate("/admin");
    } else {
      setError("Invalid admin credentials");
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md glass-card rounded-2xl p-8 border border-red-500/30">
        <div className="flex justify-center mb-6 text-red-500">
          <ShieldAlert className="w-16 h-16" />
        </div>
        <h1 className="text-3xl font-display font-bold text-white text-center mb-2">Admin Portal</h1>
        <p className="text-gray-400 text-center mb-8">Restricted Access</p>
        
        {error && <div className="text-red-400 text-sm text-center mb-4">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            placeholder="Admin Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-red-500 outline-none"
            required
          />
          <input
            type="password"
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-red-500 outline-none"
            required
          />
          <button
            type="submit"
            className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-colors"
          >
            Login to Dashboard
          </button>
        </form>
        <button 
          onClick={() => navigate("/")} 
          className="w-full mt-4 py-3 bg-white/5 hover:bg-white/10 text-gray-300 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
      </div>
    </div>
  );
}
