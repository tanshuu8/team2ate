import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const WelcomeCard = ({ userName = "Tanush", profileCompletion = 75 }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-[#3B82F6] to-[#60A5FA]"
    >
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-20 -translate-y-20" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl -translate-x-10 translate-y-10" />
      <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-[#60A5FA]/20 rounded-full blur-2xl" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex items-center gap-2 mb-2"
          >
            <Sparkles size={16} className="text-yellow-300" />
            <span className="text-white/70 text-xs font-medium tracking-wider uppercase">
              Welcome Back
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-3xl md:text-4xl font-bold text-white mb-2"
          >
            {getGreeting()}, {userName}!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-white/70 text-sm max-w-md"
          >
            {profileCompletion < 100
              ? `Your profile is ${profileCompletion}% complete. Complete it to unlock better matches!`
              : "Your profile is complete! Start discovering amazing teammates."}
          </motion.p>
        </div>

        {/* Quick action */}
        <Link to="/dashboard/discover" className="self-start md:self-center">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-3 bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl text-white text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg"
          >
            Find Teammates →
          </motion.button>
        </Link>
      </div>
    </motion.div>
  );
};

export default WelcomeCard;
