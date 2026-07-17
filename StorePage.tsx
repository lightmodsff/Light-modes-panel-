import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Plan } from "./types";
import { LogOut, LayoutDashboard, ShoppingCart, Send, PlayCircle, Menu, X } from "lucide-react";

export const CATALOG: Plan[] = [
  {
    id: "prime-hook",
    name: "Prime Hook (Root & Non-Root / Second ID Safe)",
    media: "NfP8vO-HqGs",
    mediaType: "youtube",
    options: [
      { duration: "1 Day", price: 60 },
      { duration: "3 Days", price: 99 },
      { duration: "7 Days", price: 199 },
      { duration: "10 Days", price: 299 },
    ],
    telegramLink: "https://t.me/+fjbQEjQCtNA2MGY1",
    telegramText: "Join Prime Hook Update",
  },
  {
    id: "anime-file",
    name: "ALL ANIME FILE",
    description: "Ultimate Anime Premium Pack featuring complete files of Jujutsu Kaisen, Solo Leveling, One Punch Man, Attack on Titan, Death Note, etc.",
    media: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    options: [
      { duration: "Lifetime", price: 49 },
    ],
  },
  {
    id: "hg-cheats",
    name: "HG Cheats (Root & Non-Root / Only Peace)",
    media: "Uh1azsQwXvg",
    mediaType: "youtube",
    options: [
      { duration: "1 Day", price: 60 },
      { duration: "7 Days", price: 199 },
      { duration: "15 Days", price: 249 },
      { duration: "30 Days", price: 499 },
    ],
    telegramLink: "https://t.me/+fjbQEjQCtNA2MGY1",
    telegramText: "Join HG Cheats Update",
  },
  {
    id: "pato-team",
    name: "Pato Team Panel (Root & Non-Root)",
    media: "als0vV9VQXM",
    mediaType: "youtube",
    options: [
      { duration: "3 Days", price: 180 },
      { duration: "7 Days", price: 249 },
      { duration: "15 Days", price: 499 },
      { duration: "30 Days", price: 799 },
    ],
    telegramLink: "https://t.me/+fjbQEjQCtNA2MGY1",
    telegramText: "Join Pato Team Update",
  },
  {
    id: "drip-client",
    name: "Drip Client (Root & Non-Root / Danger Panel)",
    media: "-gZ8DgNecn8",
    mediaType: "youtube",
    options: [
      { duration: "1 Day", price: 70 },
      { duration: "3 Days", price: 120 },
      { duration: "7 Days", price: 220 },
      { duration: "15 Days", price: 320 },
      { duration: "30 Days", price: 599 },
    ],
    telegramLink: "https://t.me/+fjbQEjQCtNA2MGY1",
    telegramText: "Join Drip Client Update",
  }
];

export default function StorePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<{ id: string; optionIndex: number } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleBuy = (plan: Plan, optionIndex: number) => {
    navigate("/checkout", { state: { plan, optionIndex } });
  };

  return (
    <div className="min-h-screen bg-[#060709] pb-20">
      {/* Top Navbar */}
      <nav className="glass-card sticky top-0 z-50 border-b border-white/10 px-4 py-4 md:px-8 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img src="https://i.postimg.cc/QtB2ww9c/logo.jpg" alt="Light Mods Logo" className="w-10 h-10 object-cover rounded-full border border-purple-500/50" style={{ borderRadius: '50%', objectFit: 'cover' }} />
          <h1 className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 font-extrabold tracking-widest uppercase text-lg ml-2 filter drop-shadow-[0_0_8px_rgba(168,85,247,0.5)] hidden sm:block">
            LIGHT MODS
          </h1>
        </div>
        <div className="flex items-center gap-4 relative">
          <div className="relative">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="text-green-400 hover:text-green-300 transition-colors filter drop-shadow-[0_0_8px_rgba(74,222,128,0.8)]"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            
            {isMenuOpen && (
              <div className="absolute top-10 right-0 w-48 bg-[#0a0a0f] border border-green-500/30 rounded-lg shadow-[0_0_15px_rgba(74,222,128,0.2)] py-2 z-50">
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    navigate("/my-keys");
                  }} 
                  className="w-full text-left px-4 py-3 text-green-100 hover:bg-green-900/30 hover:text-green-300 transition-colors flex items-center gap-3"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="font-mono text-sm tracking-wide">My Keys</span>
                </button>
              </div>
            )}
          </div>
          
          <button onClick={handleLogout} className="text-red-400 hover:text-red-300 transition-colors flex items-center gap-2 text-sm ml-2">
            <LogOut className="w-5 h-5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-12 text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">PREMIUM PANEL CATALOG</h2>
          <p className="text-gray-400">Select your mod package and get instant access after payment.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {CATALOG.map((plan) => (
            <div key={plan.id} className="glass-card border-neon-cyan rounded-2xl overflow-hidden flex flex-col transition-transform hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(34,211,238,0.2)]">
              {/* Media Section */}
              <div className={`relative ${plan.id === "anime-file" ? "" : "aspect-video"} bg-black`}>
                {plan.mediaType === "youtube" ? (
                  <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${plan.media}?autoplay=0&controls=1`}
                    title={plan.name}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <img 
                    src={plan.media} 
                    alt={plan.name} 
                    className={
                      plan.id === "anime-file" 
                        ? "w-full h-48 sm:h-56 object-cover object-center rounded-t-lg" 
                        : "absolute inset-0 w-full h-full object-cover"
                    } 
                  />
                )}
              </div>

              {/* Content */}
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                {plan.description && <p className="text-sm text-gray-400 mb-4">{plan.description}</p>}
                
                <div className="flex-1"></div>
                
                <div className="mt-6">
                  {plan.options.length === 1 && plan.options[0].duration === "Lifetime" ? (
                    <div className="mb-4 text-center">
                      <span className="text-3xl font-bold text-cyan-400">₹{plan.options[0].price}</span>
                      <span className="text-gray-500 text-sm ml-2">Flat Price</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {plan.options.map((opt, idx) => {
                        const isSelected = selectedPlan?.id === plan.id && selectedPlan?.optionIndex === idx;
                        return (
                          <button
                            key={idx}
                            onClick={() => setSelectedPlan({ id: plan.id, optionIndex: idx })}
                            className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                              isSelected 
                                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 border shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                                : 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10'
                            }`}
                          >
                            {opt.duration} - ₹{opt.price}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      const idx = plan.options.length === 1 ? 0 : (selectedPlan?.id === plan.id ? selectedPlan.optionIndex : 0);
                      handleBuy(plan, idx);
                    }}
                    className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Buy Now
                  </button>

                  {plan.telegramLink && (
                    <a
                      href={plan.telegramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 w-full py-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg flex items-center justify-center gap-2 transition-all text-sm font-medium"
                    >
                      <Send className="w-4 h-4" />
                      {plan.telegramText}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <footer className="mt-20 text-center text-gray-600 text-sm pb-8 border-t border-white/5 pt-8">
          <p>© 2026 LIGHT MODS. All rights reserved.</p>
          <div className="mt-6 flex justify-center">
            <button onClick={() => navigate("/admin")} className="bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white px-6 py-2 rounded-lg border border-white/10 transition-colors flex items-center gap-2">
              Go to Admin Panel
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
