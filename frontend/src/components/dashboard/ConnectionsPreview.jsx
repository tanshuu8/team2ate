import { motion } from "framer-motion";
import { Users, ArrowRight, MessageCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDashboard } from "../../context/DashboardContext";

const statusColors = {
  online: "bg-[#22C55E]",
  offline: "bg-[#94A3B8]",
  away: "bg-[#F59E0B]",
};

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

const ConnectionsPreview = () => {
  const { connections, isConnectionsLoading } = useDashboard();
  const navigate = useNavigate();
  const mappedConnections = connections.map(conn => ({
    id: conn.teammate?._id || conn.id,
    name: conn.teammate?.name || conn.name || "Unknown",
    avatar: (conn.teammate?.name || conn.name || "U").substring(0, 2).toUpperCase(),
    role: "Teammate",
    status: conn.status || "online"
  }));
  const previewList = mappedConnections.slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#4ADE80] flex items-center justify-center shadow-md">
            <Users size={16} className="text-white" />
          </div>
          <h3 className="font-bold text-[#1E293B] text-lg">My Connections</h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E]">
            {connections.length}
          </span>
        </div>
        <Link
          to="/dashboard/connections"
          className="flex items-center gap-1 text-xs text-[#3B82F6] font-medium hover:gap-2 transition-all duration-300"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-2 flex-1 justify-center"
      >
        {previewList.map((conn, index) => {
          const avatarGradients = [
            "from-[#3B82F6] to-[#60A5FA]",
            "from-[#8B5CF6] to-[#A78BFA]",
            "from-[#14B8A6] to-[#2DD4BF]",
            "from-[#6366F1] to-[#818CF8]",
          ];
          const avatarGradient = avatarGradients[index % 4];
          return (
            <motion.div
              key={conn.id || index}
              variants={item}
              whileHover={{ x: 4, transition: { duration: 0.2 } }}
              onClick={() => navigate("/dashboard/messages", { state: { userId: conn.id } })}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-colors duration-200 cursor-pointer group"
            >
              <div className="relative">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white text-xs font-bold`}>
                  {conn.avatar}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 ${statusColors[conn.status]} rounded-full border-2 border-white`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1E293B] group-hover:text-[#3B82F6] transition-colors truncate">
                  {conn.name}
                </p>
                <p className="text-xs text-[#94A3B8]">{conn.role}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MessageCircle size={14} />
              </motion.button>
            </motion.div>
          );
        })}

        {previewList.length === 0 && (
          <div className="text-center py-6">
            {isConnectionsLoading ? (
              <Loader2 size={24} className="animate-spin text-[#22C55E] mx-auto" />
            ) : (
              <p className="text-sm text-[#64748B]">No connections yet.</p>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ConnectionsPreview;