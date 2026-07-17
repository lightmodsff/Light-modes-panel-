import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Users, CreditCard, ShieldAlert } from "lucide-react";
import { Order, User } from "./types";

const ADMIN_CREDS = {
  username: "admin",
  password: "alok@0786"
};

const API_BASE = '';

const safeParseJson = async (res: Response) => {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : { success: false, error: "Empty response" };
  } catch (err) {
    return { success: false, error: "Invalid JSON" };
  }
};

export default function AdminPage() {
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<"orders" | "users">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [approvingOrderId, setApprovingOrderId] = useState<string | null>(null);
  const [licenseKeyInput, setLicenseKeyInput] = useState("");
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(null), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_logged_in");
    navigate("/admin-login");
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const usersRes = await fetch(`${API_BASE}/api/admin/users`);
      const ordersRes = await fetch(`${API_BASE}/api/admin/orders`);

      if (!usersRes.ok || !ordersRes.ok) {
        throw new Error("One or more admin requests failed");
      }

      const usersData = await safeParseJson(usersRes);
      const ordersData = await safeParseJson(ordersRes);
      
      if (usersData.success) setUsers(usersData.users);
      if (ordersData.success) setOrders(ordersData.orders);
    } catch (err) {
      console.error("Failed to fetch admin data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (orderId: string) => {
    if (!licenseKeyInput.trim()) {
      alert("Please enter a license key or message for the user.");
      return;
    }
    
    try {
      const res = await fetch(`${API_BASE}/api/admin/orders/update-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, newStatus: 'Approved', adminMessage: licenseKeyInput })
      });
      const data = await safeParseJson(res);
      if (data.success) {
        setApprovingOrderId(null);
        setLicenseKeyInput("");
        setSelectedOrderDetails(null);
        await fetchDashboardData();
        alert("Approved Successfully! ✅");
        showSuccess("Approved Successfully! ✅");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to approve order");
    }
  };

  const handleReject = async (orderId: string) => {
    const reason = window.prompt("Enter rejection reason (optional):", "Invalid payment details or UTR");
    if (reason === null) return; // User cancelled prompt
    
    try {
      const res = await fetch(`${API_BASE}/api/admin/orders/update-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, newStatus: 'Rejected', adminMessage: reason })
      });
      const data = await safeParseJson(res);
      if (data.success) {
        setSelectedOrderDetails(null);
        await fetchDashboardData();
        alert("Order Rejected Successfully ❌");
        showSuccess("Order Rejected Successfully ❌");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to reject order");
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] p-4 md:p-8">
      {/* Success Banner */}
      {successBanner && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-green-500 text-white px-8 py-4 rounded-2xl font-bold shadow-[0_0_40px_rgba(34,197,94,0.4)] flex items-center gap-3 border border-green-400">
            <CheckCircle2 className="w-6 h-6" />
            {successBanner}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        {/* Detail Modal */}
        {selectedOrderDetails && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#0f1115] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-white/10 flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Order Details: {selectedOrderDetails.id}</h2>
                <button onClick={() => { setSelectedOrderDetails(null); setApprovingOrderId(null); }} className="text-gray-400 hover:text-white transition-colors">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">User Information</p>
                    <div className="glass-card p-4 rounded-xl border-white/5 space-y-1">
                      <p className="text-white"><span className="text-gray-400">Username:</span> {selectedOrderDetails.username}</p>
                      <p className="text-white"><span className="text-gray-400">Account Name:</span> {selectedOrderDetails.accountName}</p>
                      <p className="text-white"><span className="text-gray-400">Phone:</span> {selectedOrderDetails.phoneNumber}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">Purchase Details</p>
                    <div className="glass-card p-4 rounded-xl border-white/5 space-y-1">
                      <p className="text-white"><span className="text-gray-400">Product:</span> {selectedOrderDetails.planName}</p>
                      <p className="text-white"><span className="text-gray-400">Duration:</span> {selectedOrderDetails.duration}</p>
                      <p className="text-white font-bold"><span className="text-gray-400">Price:</span> ₹{selectedOrderDetails.price.toFixed(2)}</p>
                      <p className="text-white"><span className="text-gray-400">Device:</span> <span className="text-cyan-400 font-bold">{selectedOrderDetails.deviceType}</span></p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">Payment Proof (UTR ID)</p>
                  <div className="glass-card p-4 rounded-xl border-white/5">
                    <p className="text-yellow-400 font-mono text-lg"><span className="text-gray-400">UTR ID:</span> {selectedOrderDetails.utrId}</p>
                  </div>
                </div>

                {(selectedOrderDetails.status.includes('Pending') || selectedOrderDetails.status === 'Pending Verification') && (
                  <div className="space-y-4 pt-4 border-t border-white/10">
                    <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">Admin Actions</p>
                    <textarea
                      placeholder="Send License Key / Message to User"
                      value={licenseKeyInput}
                      onChange={(e) => setLicenseKeyInput(e.target.value)}
                      className="w-full bg-black/40 border border-green-500/50 rounded-xl p-4 text-white text-sm focus:outline-none min-h-[120px] focus:ring-2 focus:ring-green-500/20"
                    />
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleApprove(selectedOrderDetails.id)}
                        className="flex-1 bg-green-600 hover:bg-green-500 text-white py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-green-900/40"
                      >
                        Approve & Send
                      </button>
                      <button
                        onClick={() => handleReject(selectedOrderDetails.id)}
                        className="flex-1 bg-red-600 hover:bg-red-500 text-white py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-red-900/40"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {selectedOrderDetails.status === 'Approved' && (
                  <div className="space-y-2 pt-4 border-t border-white/10">
                    <p className="text-sm text-green-500 font-bold">Sent Content:</p>
                    <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-xl text-green-100 text-sm whitespace-pre-wrap font-mono">
                      {selectedOrderDetails.adminMessageOrKey}
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-4 border-t border-white/10">
                  <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">Screenshot Preview</p>
                  <div className="rounded-xl border border-white/10 overflow-hidden bg-black/40">
                    {selectedOrderDetails.paymentScreenshot ? (
                      <img 
                        src={selectedOrderDetails.paymentScreenshot} 
                        alt="Payment Screenshot" 
                        className="w-full h-auto max-h-[800px] object-contain mx-auto"
                        onClick={() => window.open(selectedOrderDetails.paymentScreenshot, '_blank')}
                      />
                    ) : (
                      <div className="p-8 text-center text-gray-600 italic">No Screenshot Attached</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
              <ShieldAlert className="text-red-500" /> Admin Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              View Site
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500/20 text-red-400 hover:bg-red-500/30 px-4 py-2 rounded-lg text-sm border border-red-500/30 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === "orders" ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            <CreditCard className="w-5 h-5" /> Payments & Orders
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === "users" ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            <Users className="w-5 h-5" /> Registered Users
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-purple-400">Loading data...</div>
        ) : activeTab === "orders" ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-gray-400 text-center py-12">No orders found.</div>
            ) : (
              orders.map((order) => (
                <div key={order.id} onClick={() => setSelectedOrderDetails(order)} className="glass-card p-6 rounded-xl border border-white/10 flex flex-col md:flex-row gap-6 cursor-pointer hover:border-purple-500/50 transition-all">
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold text-white">{order.planName} <span className="text-sm font-normal text-gray-400">({order.duration})</span></h3>
                        <p className="text-sm text-gray-400">Order ID: {order.id}</p>
                        <p className="text-sm text-gray-400">User: <span className="text-cyan-400">{order.username}</span></p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-white">₹{order.price.toFixed(2)}</div>
                        <div className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded inline-block mt-1 ${
                          order.status === 'Approved' ? 'bg-green-500/20 text-green-400' :
                          order.status === 'Rejected' ? 'bg-red-500/20 text-red-400' :
                          'bg-orange-500/20 text-orange-400'
                        }`}>
                          {order.status}
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-black/30 p-3 rounded-lg border border-white/5 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mt-4">
                      <div><span className="text-gray-500">Account Name:</span> <span className="text-white">{order.accountName}</span></div>
                      <div><span className="text-gray-500">Phone:</span> <span className="text-white">{order.phoneNumber}</span></div>
                      <div><span className="text-gray-500">Device Type:</span> <span className="text-white font-bold text-cyan-400">{order.deviceType || 'N/A'}</span></div>
                      <div className="col-span-1 md:col-span-2"><span className="text-gray-500">UTR (Transaction ID):</span> <span className="text-yellow-400 font-mono">{order.utrId}</span></div>
                    </div>
                  </div>

                  <div className="w-full md:w-32 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 flex flex-col justify-center gap-3">
                    {order.paymentScreenshot ? (
                      <img src={order.paymentScreenshot} alt="Payment Screenshot" className="w-full h-20 object-cover rounded-lg border border-white/10" />
                    ) : (
                      <div className="w-full h-20 bg-black/40 flex items-center justify-center text-[10px] text-gray-600 italic">No Image</div>
                    )}
                    <button className="text-[10px] uppercase tracking-widest font-bold text-purple-400 text-center">View Full Details</button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="bg-black/20 rounded-xl border border-white/10 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="p-4 text-gray-400 font-medium">User ID</th>
                  <th className="p-4 text-gray-400 font-medium">Username</th>
                  <th className="p-4 text-gray-400 font-medium">Joined At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center text-gray-500">No users found.</td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.userId} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 text-gray-300 font-mono text-sm">{u.userId}</td>
                      <td className="p-4 text-white font-medium">{u.username}</td>
                      <td className="p-4 text-gray-400 text-sm">{new Date(u.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
