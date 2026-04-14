import { motion } from "framer-motion";
import AnimatedCounter from "../ui/AnimatedCounter";

const StatCard = ({ title, value, suffix = "", prefix = "", icon: Icon, color, delay = 0, trend }) => {
  const colorMap = {
    blue: {
      bg: "from-[#3B82F6]/10 to-[#60A5FA]/5",
      icon: "bg-gradient-to-br from-[#3B82F6] to-[#60A5FA]",
      text: "text-[#3B82F6]",
    },
    green: {
      bg: "from-[#22C55E]/10 to-[#22C55E]/5",
      icon: "bg-gradient-to-br from-[#22C55E] to-[#4ADE80]",
      text: "text-[#22C55E]",
    },
    purple: {
      bg: "from-[#8B5CF6]/10 to-[#A78BFA]/5",
      icon: "bg-gradient-to-br from-[#8B5CF6] to-[#A78BFA]",
      text: "text-[#8B5CF6]",
    },
    amber: {
      bg: "from-[#F59E0B]/10 to-[#FBBF24]/5",
      icon: "bg-gradient-to-br from-[#F59E0B] to-[#FBBF24]",
      text: "text-[#F59E0B]",
    },
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.25 } }}
      className={`
        relative overflow-hidden p-6 rounded-2xl
        bg-white/25 backdrop-blur-2xl
        border border-white/20
        shadow-xl ring-1 ring-white/10
        hover:shadow-2xl hover:-translate-y-1
        transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        cursor-default
      `}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${scheme.bg} opacity-60`} />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 rounded-xl ${scheme.icon} flex items-center justify-center shadow-lg`}>
            <Icon size={20} className="text-white" />
          </div>
          {trend && (
            <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
              trend > 0 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
            }`}>
              {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-[#64748B] mb-1">{title}</p>
        <p className="text-3xl font-bold text-[#1E293B]">
          <AnimatedCounter target={value} prefix={prefix} suffix={suffix} />
        </p>
      </div>
    </motion.div>
  );
};

export default StatCard;
