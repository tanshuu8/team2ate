import { motion, AnimatePresence } from "framer-motion";
import { Search, Bell, ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "../../context/DashboardContext";

import API_BASE from '../../config/api';
const Topbar = () => {
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();
  const { globalSearch, setGlobalSearch, requests, acceptRequest, declineRequest, notifications, markNotificationsRead, userProfile } = useDashboard();
  const [previewUser, setPreviewUser] = useState(null);

  const viewProfile = async (userId, name) => {
    try {
      const token = localStorage.getItem("token") || "";
      const rawTokenInner = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      const res = await fetch(`${API_BASE}/api/profile/${userId}`, {
        headers: { Authorization: `Bearer ${rawTokenInner}` }
      });
      const data = await res.json();
      if (data.success && data.profile) {
        setPreviewUser({ ...data.profile, name });
        setShowNotifications(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications ? notifications.filter(n => !n.isRead).length : 0;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-between gap-4 mb-8"
      >
      {/* Left spacer for mobile menu */}
      <div className="w-10 lg:hidden" />

      {/* Search */}
      <div className={`relative flex-1 max-w-md transition-all duration-300 ${searchFocused ? "max-w-lg" : ""}`}>
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
        <input
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          placeholder="Search students, skills, projects..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/25 backdrop-blur-2xl border border-white/20 text-sm text-[#1E293B] placeholder:text-[#94A3B8] outline-none focus:border-[#3B82F6]/30 focus:bg-white/40 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)] transition-all duration-300 shadow-xl ring-1 ring-white/10"
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (unreadCount > 0 && !showNotifications) markNotificationsRead();
            }}
            className="relative w-10 h-10 rounded-xl bg-white/25 backdrop-blur-2xl border border-white/20 flex items-center justify-center text-[#64748B] hover:text-[#3B82F6] hover:border-[#3B82F6]/20 transition-all shadow-xl ring-1 ring-white/10"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] flex items-center justify-center">
                <span className="text-[8px] font-bold text-white">{unreadCount}</span>
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-72 bg-white/60 backdrop-blur-2xl border border-white/40 shadow-2xl rounded-2xl overflow-hidden z-50 p-2"
              >
                <div className="p-3 border-b border-white/20 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1E293B]">Notifications</h3>
                  {unreadCount > 0 && (
                    <button onClick={() => markNotificationsRead()} className="text-[10px] text-[#3B82F6] font-bold hover:underline">Mark all read</button>
                  )}
                </div>
                <div className="max-h-[350px] overflow-y-auto flex flex-col gap-1 p-2">
                  {notifications && notifications.length > 0 ? notifications.map(notif => {
                    // Check if it's a pending connection request so we can show action buttons
                    const pendingReq = notif.type === 'connection_request' 
                      ? requests.find(r => r.senderId?._id === notif.senderId?._id && r.status === 'pending')
                      : null;

                    return (
                      <div key={notif._id} className={`p-3 rounded-xl hover:bg-white/40 transition-colors flex flex-col gap-2 ${!notif.isRead ? 'bg-blue-50/50' : ''}`}>
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 mt-0.5 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {notif.senderId?.name ? notif.senderId.name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "U"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] text-[#1E293B] leading-tight">
                              <span className="font-bold">{notif.senderId?.name || "System"}</span> {notif.message}
                            </p>
                            <p className="text-[10px] text-[#94A3B8] font-semibold mt-1">
                              {new Date(notif.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                            </p>
                            
                            {/* Actions for pending requests directly in notification */}
                            {pendingReq && (
                              <div className="flex gap-2 mt-2.5">
                                <button 
                                  onClick={() => acceptRequest(pendingReq._id)}
                                  className="flex-1 py-1.5 px-3 bg-[#3B82F6] text-white text-[11px] font-bold rounded-lg hover:bg-[#2563EB] transition-colors shadow-sm"
                                >
                                  Accept
                                </button>
                                <button 
                                  onClick={() => declineRequest(pendingReq._id)} 
                                  className="flex-1 py-1.5 px-3 bg-white border border-[#E2E8F0] text-[#64748B] text-[11px] font-bold rounded-lg hover:bg-[#F8FAFC] transition-colors"
                                >
                                  Decline
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="p-6 text-center">
                      <div className="w-12 h-12 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-3">
                        <Bell className="text-[#94A3B8]" size={20} />
                      </div>
                      <p className="text-[#64748B] text-sm font-medium">You're all caught up!</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User avatar */}
        <motion.button
          onClick={() => navigate("/dashboard/profile")}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-2xl bg-white/25 backdrop-blur-2xl border border-white/20 hover:border-[#3B82F6]/20 transition-all shadow-xl ring-1 ring-white/10"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center text-white text-xs font-bold shadow-md">
            {userProfile?.name ? userProfile.name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "U"}
          </div>
          <span className="text-sm font-medium text-[#1E293B] hidden sm:block">
            {userProfile?.name?.split(" ")[0] || "Loading..."}
          </span>
          <ChevronDown size={14} className="text-[#94A3B8] hidden sm:block" />
        </motion.button>
      </div>
    </motion.div>
      {/* Mini Profile Modal for Requests */}
      <AnimatePresence>
        {previewUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewUser(null)}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-sm bg-white/50 backdrop-blur-3xl border border-white/40 shadow-2xl rounded-[32px] overflow-hidden p-8"
            >
              <button
                onClick={() => setPreviewUser(null)}
                className="absolute top-5 right-5 p-2 rounded-full bg-white/40 text-[#64748B] hover:text-[#1E293B] hover:bg-white/60 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#A78BFA] flex items-center justify-center text-white text-2xl font-bold shadow-xl mb-4 ring-4 ring-white/30">
                  {previewUser.name ? previewUser.name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "U"}
                </div>
                
                <h2 className="text-xl font-bold text-[#1E293B] mb-1">{previewUser.name}</h2>

                {/* Profile Info Grid */}
                <div className="w-full text-left bg-white/50 rounded-2xl p-4 border border-white/30 shadow-sm mb-3 mt-3">
                  <h4 className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-2">Profile Info</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {previewUser.year && (
                      <div>
                        <p className="text-[9px] font-bold text-[#94A3B8] uppercase">Year</p>
                        <p className="text-xs font-semibold text-[#1E293B]">{previewUser.year}</p>
                      </div>
                    )}
                    {previewUser.branch && (
                      <div>
                        <p className="text-[9px] font-bold text-[#94A3B8] uppercase">Branch</p>
                        <p className="text-xs font-semibold text-[#1E293B]">{previewUser.branch}</p>
                      </div>
                    )}
                    {previewUser.college && (
                      <div>
                        <p className="text-[9px] font-bold text-[#94A3B8] uppercase">College</p>
                        <p className="text-xs font-semibold text-[#1E293B]">{previewUser.college}</p>
                      </div>
                    )}
                    {previewUser.mobile && (
                      <div>
                        <p className="text-[9px] font-bold text-[#94A3B8] uppercase">Mobile</p>
                        <p className="text-xs font-semibold text-[#1E293B]">{previewUser.mobile}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Core Focus */}
                <div className="w-full text-left bg-white/50 rounded-2xl p-4 border border-white/30 shadow-sm mb-3">
                  <h4 className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-2">Core Focus</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(previewUser.domain || []).length > 0 ? previewUser.domain.map((f, i) => (
                      <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#3B82F6]/15 text-[#3B82F6]">
                        {f}
                      </span>
                    )) : <span className="text-[10px] text-[#94A3B8]">Not specified</span>}
                  </div>
                </div>

                {/* Skills */}
                <div className="w-full text-left bg-white/50 rounded-2xl p-4 border border-white/30 shadow-sm mb-4">
                  <h4 className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(previewUser.skills || []).length > 0 ? previewUser.skills.map((s, i) => (
                      <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/60 border border-[#E2E8F0] text-[#475569]">
                        {s}
                      </span>
                    )) : <span className="text-[10px] text-[#94A3B8]">Not specified</span>}
                  </div>
                </div>

                <div className="w-full flex gap-2">
                  <button onClick={() => setPreviewUser(null)} className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] transition-colors">
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Topbar;
