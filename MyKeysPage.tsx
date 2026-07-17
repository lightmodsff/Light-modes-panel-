import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Order } from "./types";
import { ArrowLeft, Clock, CheckCircle2, Copy, XCircle } from "lucide-react";

const API_BASE = '';

const safeParseJson = async (res: Response) => {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : { success: false, error: "Empty response" };
  } catch (err) {
    return { success: false, error: "Invalid JSON" };
  }
};

export default function MyKeysPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!user || !user.userId) return;
    try {
      const res = await fetch(`${API_BASE}/api/orders/${user.userId}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch orders: ${res.status}`);
      }
      const data = await safeParseJson(res);
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const handleCopy = (text: string) => {
    const fallbackCopy = (val: string) => {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = val;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) {
          alert("Copied to clipboard!");
        } else {
          alert("Please select and copy the text manually.");
        }
      } catch (err) {
        alert("Please select and copy the text manually.");
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => alert("Copied to clipboard!"))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate("/store")} 
          className="text-gray-400 hover:text-white flex items-center gap-2 transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Store
        </button>

        <h1 className="text-4xl font-display font-bold text-white mb-2">My Keys</h1>
        <p className="text-gray-400 mb-10">Manage your purchased panels and activation keys.</p>

        {loading ? (
          <div className="text-center py-12 text-cyan-400">Loading your keys...</div>
        ) : orders.length === 0 ? (
          <div className="glass-card p-12 text-center rounded-2xl border-white/10">
            <h3 className="text-xl font-bold text-white mb-2">No keys found</h3>
            <p className="text-gray-400 mb-6">You haven't purchased any panel keys yet.</p>
            <button onClick={() => navigate("/store")} className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg transition-colors shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              Browse Store
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="glass-card p-6 rounded-xl border-l-4 border-l-cyan-500 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-white text-lg">{order.planName}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-gray-400">
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {order.duration}</span>
                    <span className="text-cyan-500 font-medium">{order.deviceType}</span>
                    <span>UTR: {order.utrId}</span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                  <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                    order.status.includes('Pending') ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 
                    order.status === 'Approved' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                    'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                    {order.status.includes('Pending') ? <Clock className="w-3 h-3" /> : order.status === 'Approved' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {order.status.includes('Pending') ? 'Pending Product Approval ⏳' : order.status === 'Approved' ? 'Approved Successfully ✅' : 'Rejected ❌'}
                  </div>
                  
                  {order.status.includes('Pending') ? (
                    <div className="text-xs text-orange-400/60 italic font-medium animate-pulse">Verification in Progress...</div>
                  ) : order.status === 'Approved' ? (
                    <div className="flex flex-col items-end gap-2 w-full">
                      <div className="text-sm text-cyan-100 font-mono bg-cyan-950/40 p-4 rounded-xl border border-cyan-500/30 w-full md:min-w-[300px] whitespace-pre-wrap shadow-[inset_0_0_20px_rgba(34,211,238,0.1)]">
                        <div className="text-[10px] uppercase tracking-widest text-cyan-500 mb-2 font-bold opacity-70">Message from Admin:</div>
                        {order.adminMessageOrKey}
                      </div>
                      <button 
                        onClick={() => handleCopy(order.adminMessageOrKey || '')}
                        className="text-xs bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors border border-cyan-500/20"
                      >
                        <Copy className="w-3 h-3" /> Copy Content
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-end gap-2 w-full">
                      <div className="text-sm text-red-200 font-mono bg-red-950/40 p-4 rounded-xl border border-red-500/30 w-full md:min-w-[300px] whitespace-pre-wrap">
                        <div className="text-[10px] uppercase tracking-widest text-red-500 mb-2 font-bold opacity-70">Rejection Reason</div>
                        {order.adminMessageOrKey || "Payment could not be verified."}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
