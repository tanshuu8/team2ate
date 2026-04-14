import { motion } from "framer-motion";

const GlassCard = ({
  children,
  className = "",
  hover = true,
  delay = 0,
  onClick,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={
        hover
          ? { y: -4, scale: 1.02, transition: { duration: 0.3 } }
          : {}
      }
      onClick={onClick}
      className={`
        bg-white/25 backdrop-blur-2xl
        border border-white/20
        rounded-2xl
        shadow-xl ring-1 ring-white/10
        hover:shadow-2xl hover:-translate-y-1
        hover:border-[#3B82F6]/25
        transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        relative overflow-hidden
        ${className}
      `}
    >
      {/* Shimmer effect */}
      <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-transparent via-white/30 to-transparent" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

export default GlassCard;
