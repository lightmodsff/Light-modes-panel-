import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { ShieldCheck, Download, Loader2, ArrowLeft } from "lucide-react";
import { Plan } from "./types";

const API_BASE = '';

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const state = location.state as { plan: Plan; optionIndex: number } | undefined;
  
  const [orderId] = useState(() => `#ORD${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`);
  const [accountName, setAccountName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [utrId, setUtrId] = useState("");
  const [deviceType, setDeviceType] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!state?.plan) {
      navigate("/store");
      return;
    }
  }, [state, navigate]);

  if (!state?.plan) return null;

  const plan = state.plan;
  const option = plan.options[state.optionIndex];
  
  const isAnime = plan.name.toLowerCase().includes("anime");

  // upi://pay?pa=lightmods@ybl&pn=Alok%20Alok&am={PLAN_PRICE}&cu=INR&tr={ORDER_ID}
  const upiUrl = `upi://pay?pa=lightmods@ybl&pn=Alok%20Alok&am=${option.price}&cu=INR&tn=Payment_for_${encodeURIComponent(plan.name.replace(/ /g, '_'))}`;

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit for better compatibility
        alert("Image is too large. Please use an image under 10MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadQR = async () => {
    try {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`;
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `QR_Code_${orderId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading QR", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalDeviceType = isAnime ? "N/A" : deviceType;

    if (!accountName || !phoneNumber || !utrId || (!isAnime && !deviceType) || !paymentScreenshot) {
      setError("Please fill out all fields and upload a screenshot.");
      return;
    }
    
    setIsSubmitting(true);
    setError("");

    const targetUrl = `${API_BASE}/api/orders`;
    console.log(`Submitting to: ${targetUrl}`);

    try {
      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          userId: user?.userId || 0,
          planName: plan.name,
          price: option.price,
          duration: option.duration,
          utrId,
          accountName,
          phoneNumber,
          deviceType: finalDeviceType,
          paymentScreenshot
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error(`Server error: ${res.status}`, text);
        setError(`Server error: ${res.status}. ${text.slice(0, 100)}`);
        return;
      }

      const data = await res.json().catch(e => {
        console.error("JSON parse error:", e);
        return { success: false, error: "Failed to parse server response" };
      });

      if (data.success) {
        alert("Payment Details Submitted Successfully! Please check your 'My Keys' page soon for approval.");
        navigate("/my-keys");
      } else {
        setError(data.error || "Submission failed");
      }
    } catch (err: any) {
      console.error("Detailed Fetch Error:", err);
      if (err.message === 'Failed to fetch') {
        setError("Network Error: Could not reach the server. Please check your connection or VITE_API_URL.");
      } else {
        setError(err.message || "Network error. Please check your connection.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] py-12 px-4 flex flex-col items-center">
      <button 
        onClick={() => navigate("/store")} 
        className="absolute top-6 left-6 text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" /> Back to Store
      </button>

      <div className="w-full max-w-lg glass-card rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 p-6 text-center border-b border-purple-500/30">
          <h1 className="font-display text-2xl font-bold text-white tracking-widest text-neon-purple mb-2">
            𝐿𝐼𝐺𝐻𝑇 𝑀𝑂𝐷𝑆 PANEL
          </h1>
          <div className="inline-flex items-center gap-2 bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold border border-green-500/30">
            <ShieldCheck className="w-4 h-4" /> OFFICIAL VERIFIED MERCHANT
          </div>
        </div>

        <div className="p-8 flex flex-col items-center">
          <div className="text-center mb-6">
            <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Amount Payable</p>
            <h2 className="text-5xl font-bold text-white">₹{option.price.toFixed(2)}</h2>
            <p className="text-gray-500 mt-2 text-sm">Order: {orderId}</p>
          </div>

          {/* QR Container */}
          <div className="border-2 border-dashed border-purple-500/50 p-4 rounded-xl bg-white/5 mb-6 relative">
            <div className="bg-white p-4 rounded-lg relative z-10 w-[232px] h-[232px]">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`} 
                alt="Payment QR" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <button onClick={handleDownloadQR} type="button" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium mb-8 bg-cyan-500/10 px-4 py-2 rounded-lg border border-cyan-500/30 transition-colors">
            <Download className="w-4 h-4" /> SAVE QR TO GALLERY
          </button>

          {/* Submission Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div className="text-left w-full">
              <h3 className="text-white font-medium mb-4">Confirm Payment Details</h3>
              {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
              
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Account Name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
                  required
                />
                 <input
                  type="tel"
                  placeholder="Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
                  required
                />
                {!isAnime && (
                  <select
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
                    required
                  >
                    <option value="" disabled>Device Type (Root / Non-Root)</option>
                    <option value="Root">Root</option>
                    <option value="Non-Root">Non-Root</option>
                  </select>
                )}
                <input
                  type="text"
                  placeholder="Google Transaction ID (UTR)"
                  value={utrId}
                  onChange={(e) => setUtrId(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none uppercase"
                  required
                />
                <div className="w-full">
                  <label className="block text-gray-400 text-sm mb-1 ml-1">Payment Screenshot</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleScreenshotChange}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-500/20 file:text-purple-400 hover:file:bg-purple-500/30"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-[0_0_20px_rgba(168,85,247,0.4)] disabled:opacity-50 transition-all uppercase tracking-wider"
            >
              {isSubmitting ? "Verifying..." : "Submit Payment Details"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
