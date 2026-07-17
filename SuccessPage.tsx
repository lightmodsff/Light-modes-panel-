import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, MessageSquare, Key } from "lucide-react";
import { motion } from "motion/react";

export default function SuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId || "#UNKNOWN";

  return (
    <div className="min-h-screen bg-[#060709] flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <motion.div 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="flex justify-center mb-8"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-green-500 rounded-full blur-[50px] opacity-20"></div>
            <CheckCircle2 className="w-32 h-32 text-green-400 relative z-10" />
          </div>
        </motion.div>

        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
          Payment Details Submitted Successfully!
        </h1>
        
        <p className="text-gray-300 text-lg leading-relaxed mb-8 bg-white/5 border border-white/10 p-6 rounded-2xl shadow-lg">
          Your transaction <span className="font-mono text-cyan-400">{orderId}</span> is currently being verified. Our admin will verify your payment details shortly. Once approved, your activation key will be instantly delivered directly to your 'My Keys' section. To speed up the process, click the button below to contact Admin Support.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="https://t.me/LIGHT_MODS"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_0_25px_rgba(168,85,247,0.5)] border border-purple-400"
          >
            <MessageSquare className="w-5 h-5" />
            Contact Official Admin Support
          </a>
          
          <button
            onClick={() => navigate("/my-keys")}
            className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-3 border border-white/10 transition-all"
          >
            <Key className="w-5 h-5" />
            Go to My Keys
          </button>
        </div>
      </div>
    </div>
  );
}
