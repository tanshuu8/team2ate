import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Users, MessageCircle, MoreHorizontal, UserMinus, Search, Clock, Loader2 } from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";

import API_BASE from '../../config/api';
const statusColors = { online: "bg-[#22C55E]", offline: "bg-[#94A3B8]", away: "bg-[#F59E0B]", pending: "bg-[#3B82F6]" };
const statusLabels = { online: "Online", offline: "Offline", away: "Away", pending: "Pending" };

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

const Connections = () => {
  const { connections, setConnections, globalSearch, setGlobalSearch, removeConnection, rawToken, isConnectionsLoading } = useDashboard();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [removingId, setRemovingId] = useState(null); // tracks which connection is being removed

  React.useEffect(() => {
    console.log("CURRENT CONNECTIONS:", connections);
  }, [connections]);

  // Force re-fetch connections to ensure we have the newest enriched data 
  // in case the user arrived here via client-side routing without a page reload.
  React.useEffect(() => {
    const fetchLatest = async () => {
      try {
        const token = localStorage.getItem("token") || "";
        const clean = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
        if(clean) {
           await fetch(`${API_BASE}/api/connection/my`, {
             headers: { Authorization: `Bearer ${clean}` }
           }).then(r => r.json()).then(data => {
             if (data.success && setConnections) {
               setConnections(data.connections || []);
             }
           });
        }
      } catch (e) {}
    };
    fetchLatest();
  }, [setConnections]);

  const filtered = connections.filter((c) => {
    const teammateName = c.teammate?.name || "Unknown Teammate";
    const matchesSearch = teammateName.toLowerCase().includes((globalSearch || "").toLowerCase());
    const matchesFilter = filter === "all" || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-[#1E293B]"
          >
            My Connections
          </motion.h1>
          <p className="text-sm text-[#64748B] mt-1">
            {connections.length} teammates connected or pending
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search connections..."
              className="pl-9 pr-4 py-2.5 rounded-xl bg-white/25 backdrop-blur-2xl border border-white/20 shadow-lg ring-1 ring-white/10 text-sm text-[#1E293B] placeholder:text-[#94A3B8] outline-none focus:border-[#3B82F6]/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] transition-all w-48 sm:w-56"
            />
          </div>

          <div className="flex rounded-xl overflow-hidden border border-white/20 bg-white/25 backdrop-blur-2xl shadow-lg ring-1 ring-white/10 p-1 gap-1">
            {["all", "online", "offline", "pending"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  filter === f
                    ? "bg-[#3B82F6] text-white shadow-md"
                    : "text-[#64748B] hover:text-[#1E293B] hover:bg-white/40"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Connections Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {filtered.map((conn, index) => {
          const avatarGradients = [
            "from-[#3B82F6] to-[#60A5FA]",
            "from-[#8B5CF6] to-[#A78BFA]",
            "from-[#14B8A6] to-[#2DD4BF]",
            "from-[#6366F1] to-[#818CF8]",
          ];
          const avatarGradient = avatarGradients[index % 4];

          const isPending = conn.status === "pending";

          return (
            <motion.div
              key={conn._id}
              variants={item}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.3 } }}
              className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 hover:shadow-2xl hover:border-[#3B82F6]/25 transition-all duration-300 group flex flex-col h-full"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white text-sm font-bold shadow-md`}>
                      {conn.teammate?.name ? conn.teammate.name.split(" ").map(n => n[0]).join("").substring(0,2) : "U"}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 ${statusColors[conn.status] || "bg-[#22C55E]"} rounded-full border-2 border-white`} />
                  </div>
                <div>
                  <h3 className="font-semibold text-sm text-[#1E293B] group-hover:text-[#3B82F6] transition-colors">
                    {conn.teammate?.name || "Unknown Teammate"}
                  </h3>
                  <p className="text-xs text-[#64748B]">Member</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${
                conn.status === "online" ? "bg-[#22C55E]/10 text-[#22C55E]" :
                conn.status === "away" ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
                conn.status === "pending" ? "bg-[#3B82F6]/10 text-[#3B82F6]" :
                "bg-[#22C55E]/10 text-[#22C55E]"
              }`}>
                {conn.status ? statusLabels[conn.status] : "Connected"}
              </span>
            </div>

            <div className="mb-3">
              <p className="text-xs text-[#1E293B] font-semibold truncate">{conn.teammate?.college || "Unknown College"}</p>
              <p className="text-[10px] text-[#64748B]">
                {conn.teammate?.year ? `${conn.teammate.year}` : "Unknown Year"} • {conn.teammate?.branch || "Unknown Branch"}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
              {conn.teammate?.skills && conn.teammate.skills.slice(0, 3).map((s, i) => (
                <span key={i} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#F1F5F9] border border-[#E2E8F0]/50 text-[#64748B] truncate max-w-[80px]">
                  {s}
                </span>
              ))}
              {conn.teammate?.skills && conn.teammate.skills.length > 3 && (
                 <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#F1F5F9] border border-[#E2E8F0]/50 text-[#64748B]">
                   +{conn.teammate.skills.length - 3}
                 </span>
              )}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#3B82F6]/10 text-[#3B82F6] ml-auto`}>
                Teammate
              </span>
            </div>

            <div className="flex gap-2 mt-auto">
              <motion.button
                onClick={() => !isPending && navigate("/dashboard/messages", { state: { userId: conn.teammate?._id || conn.id } })}
                whileHover={{ scale: isPending ? 1 : 1.03 }}
                whileTap={{ scale: isPending ? 1 : 0.97 }}
                disabled={isPending}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-shadow duration-300 ${
                  isPending 
                    ? "bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed" 
                    : "bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-[0_8px_24px_rgba(59,130,246,0.5)]"
                }`}
              >
                {isPending ? (
                  <><Clock size={14} /> Pending...</>
                ) : (
                  <><MessageCircle size={14} /> Message</>
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={async () => {
                  const confirmed = window.confirm(`Remove ${conn.teammate?.name || "this connection"}? They will reappear in your Discover page.`);
                  if (!confirmed) return;
                  setRemovingId(conn.connectionId);
                  await removeConnection(conn.connectionId, conn.teammate?._id);
                  setRemovingId(null);
                }}
                disabled={removingId === conn.connectionId}
                title="Remove connection"
                className="px-3 py-2.5 rounded-xl text-xs bg-[#F1F5F9] text-[#64748B] hover:bg-red-50 hover:text-red-500 hover:shadow-sm transition-all disabled:opacity-50"
              >
                <UserMinus size={14} />
              </motion.button>
            </div>
          </motion.div>
        );
      })}
      </motion.div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          {isConnectionsLoading ? (
            <Loader2 size={32} className="animate-spin text-[#3B82F6] mx-auto" />
          ) : (
            <>
              <Users size={40} className="text-[#94A3B8] mx-auto mb-3" />
              <p className="text-lg font-semibold text-[#1E293B] mb-1">No connections yet.</p>
              <p className="text-sm text-[#64748B]">Start connecting with teammates.</p>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default Connections;
