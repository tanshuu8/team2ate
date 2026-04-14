import { motion } from "framer-motion";
import { Compass, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useDashboard } from "../../context/DashboardContext";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 15, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1 },
};

const DiscoverPreview = () => {
  const { discoverUsers, connections, sendConnectionRequest, isDiscoverLoading } = useDashboard();

  const handleConnect = async (userId) => {
    await sendConnectionRequest(userId);
  };

  const previewList = discoverUsers.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 w-full"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center shadow-md">
            <Compass size={16} className="text-white" />
          </div>
          <h3 className="font-bold text-[#1E293B] text-lg">Discover Students</h3>
        </div>
        <Link
          to="/dashboard/discover"
          className="flex items-center gap-1 text-xs text-[#3B82F6] font-medium hover:gap-2 transition-all duration-300"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
      >
        {previewList.map((user, index) => {
          const isTopMatch = user.match >= 90;
          const avatarGradients = [
            "from-[#3B82F6] to-[#60A5FA]",
            "from-[#8B5CF6] to-[#A78BFA]",
            "from-[#14B8A6] to-[#2DD4BF]",
            "from-[#6366F1] to-[#818CF8]",
          ];
          const avatarGradient = avatarGradients[index % 4];
          
          const conn = connections.find(c => c.id === user.id);
          const isPending = conn?.status === "pending";
          const isConnected = conn?.status === "online";

          return (
            <motion.div
              key={user.id}
              variants={item}
              whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.25 } }}
              className={`p-6 rounded-2xl backdrop-blur-sm transition-all duration-300 cursor-pointer group flex flex-col h-full ${
                isTopMatch 
                  ? "bg-white/40 border border-[#22C55E]/30 shadow-lg shadow-[#22C55E]/5 ring-1 ring-[#22C55E]/20" 
                  : "bg-white/10 border border-white/10 hover:border-[#3B82F6]/25 hover:shadow-lg"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white text-xs font-bold shadow-md`}>
                    {user.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#1E293B] group-hover:text-[#3B82F6] transition-colors">
                      {user.name}
                    </p>
                    <p className="text-xs text-[#64748B]">{user.focus[0]}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${
                  user.match >= 90 ? "bg-[#22C55E]/10 text-[#22C55E]" :
                  user.match >= 80 ? "bg-[#3B82F6]/10 text-[#3B82F6]" :
                  user.match >= 70 ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
                  "bg-[#F1F5F9] text-[#64748B]"
                }`}>
                  {isTopMatch && <Sparkles size={10} />}
                  {user.match}%
                </div>
              </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {user.skills.slice(0, 3).map((skill, i) => (
                <span key={i} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#64748B]">
                  {skill}
                </span>
              ))}
            </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleConnect(user.id);
                }}
                disabled={isPending || isConnected}
                className={`w-full mt-auto py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 ${
                  isConnected ? "bg-[#22C55E] text-white" :
                  isPending ? "bg-[#64748B] text-white cursor-not-allowed border border-[#64748B]/30" :
                  "bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]"
                } disabled:opacity-90`}
              >
                {isPending ? "Sent ✓" : isConnected ? "Connected ✓" : "Connect"}
              </motion.button>
            </motion.div>
          );
        })}
      </motion.div>

      {previewList.length === 0 && (
        <div className="text-center py-10">
          {isDiscoverLoading ? (
            <Loader2 size={28} className="animate-spin text-[#3B82F6] mx-auto" />
          ) : (
            <p className="text-sm text-[#64748B]">No matches yet. Complete your profile!</p>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default DiscoverPreview;