import { motion } from "framer-motion";
import { UserPlus, MessageCircle, Eye, Star, Zap, Activity, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useDashboard } from "../../context/DashboardContext";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.3 },
  },
};

const item = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 },
};

const ActivityFeed = () => {
  const { activities } = useDashboard();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md bg-gradient-to-br from-[#F59E0B] to-[#FBBF24]">
            <Activity size={16} className="text-white" />
          </div>
          <h3 className="font-bold text-[#1E293B] text-lg">Recent Activity</h3>
        </div>
        <Link to="/dashboard" className="flex items-center gap-1 text-xs text-[#3B82F6] font-medium hover:gap-2 transition-all duration-300">
          View All <ArrowRight size={14} />
        </Link>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-3"
      >
        {activities.length === 0 ? (
          <p className="text-sm text-[#64748B] text-center py-6">No recent activity</p>
        ) : (
          activities.map((activity) => {
            const Icon = activity.icon;
            return (
              <motion.div
                key={activity.id}
                variants={item}
                whileHover={{ x: 4, transition: { duration: 0.2 } }}
                className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-white/40 transition-colors duration-200 cursor-pointer group"
              >
                <div className={`w-9 h-9 rounded-xl ${activity.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#1E293B] group-hover:text-[#3B82F6] transition-colors line-clamp-1">
                    {activity.title}
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">{activity.time}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </motion.div>
    </motion.div>
  );
};

export default ActivityFeed;
