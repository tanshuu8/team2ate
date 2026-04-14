import { motion } from "framer-motion";
import { MessageCircle, ArrowRight, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDashboard } from "../../context/DashboardContext";
import { useSocket } from "../../context/SocketContext";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, x: -15 },
  show: { opacity: 1, x: 0 },
};

const MessagesPreview = () => {
  const { connections, isConnectionsLoading } = useDashboard();
  const { conversationsSummary, totalUnreadCount } = useSocket();
  const navigate = useNavigate();

  // Grab the accepted connections and sort them by timestamp
  const chatConnections = connections.filter(c => c.status !== "pending");
  const sortedConnections = [...chatConnections].sort((a, b) => {
    const aId = a.teammate?._id || a.id;
    const bId = b.teammate?._id || b.id;
    const timeA = conversationsSummary[aId]?.timestamp || 0;
    const timeB = conversationsSummary[bId]?.timestamp || 0;
    return timeB - timeA;
  });

  const previewList = sortedConnections.slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#A78BFA] flex items-center justify-center shadow-md">
            <MessageCircle size={16} className="text-white" />
          </div>
          <h3 className="font-bold text-[#1E293B] text-lg">Messages</h3>
          {totalUnreadCount > 0 && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-red-100 text-red-500">
              {totalUnreadCount} new
            </span>
          )}
        </div>
        <Link
          to="/dashboard/messages"
          className="flex items-center gap-1 text-xs text-[#3B82F6] font-medium hover:gap-2 transition-all duration-300"
        >
          Open Chat <ArrowRight size={14} />
        </Link>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-2 flex-1"
      >
        {previewList.map((conn, index) => {
          const teammateName = conn.teammate?.name || "Unknown Teammate";
          const teammateId = conn.teammate?._id || conn.id;
          const lm = conversationsSummary[teammateId];
          const formattedTime = lm?.time ? new Date(lm.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

          return (
            <motion.div
              key={conn.connectionId || teammateId}
              variants={item}
              whileHover={{ x: 4, transition: { duration: 0.2 } }}
              onClick={() => navigate("/dashboard/messages", { state: { userId: teammateId } })}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-colors duration-200 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5CF6]/80 to-[#A78BFA]/80 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-md">
                {teammateName.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#1E293B] group-hover:text-[#3B82F6] transition-colors truncate">
                    {teammateName}
                  </p>
                  <span className="text-[10px] text-[#94A3B8] flex-shrink-0 ml-2">{formattedTime}</span>
                </div>
                <div className="flex justify-between items-center mt-0.5">
                  <p className={`text-xs truncate flex-1 ${lm?.unreadCount > 0 ? "text-[#1E293B] font-semibold" : "text-[#64748B]"}`}>
                    {lm?.text || "Click to view conversation"}
                  </p>
                  {lm?.unreadCount > 0 && (
                    <span className="ml-2 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-[9px] font-bold text-white shrink-0">
                      {lm.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        {previewList.length === 0 && (
          <div className="text-center py-6">
            {isConnectionsLoading ? (
              <Loader2 size={24} className="animate-spin text-[#8B5CF6] mx-auto" />
            ) : (
              <p className="text-sm text-[#64748B]">Connect to start chatting!</p>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default MessagesPreview;