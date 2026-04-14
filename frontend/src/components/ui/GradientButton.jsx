import { motion } from "framer-motion";

const GradientButton = ({
  children,
  onClick,
  className = "",
  size = "md",
  variant = "primary",
  icon: Icon,
  disabled = false,
  fullWidth = false,
}) => {
  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3 text-base",
  };

  const variants = {
    primary: `
      bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white
      shadow-[0_8px_24px_-4px_rgba(59,130,246,0.4),inset_0_1px_0_rgba(255,255,255,0.3)]
      hover:shadow-[0_12px_32px_-4px_rgba(59,130,246,0.55),inset_0_1px_0_rgba(255,255,255,0.3),0_0_20px_rgba(59,130,246,0.2)]
    `,
    secondary: `
      bg-white/60 backdrop-blur-lg text-[#3B82F6] border border-[#3B82F6]/20
      shadow-[0_4px_12px_rgba(15,23,42,0.06)]
      hover:shadow-[0_8px_24px_rgba(15,23,42,0.1)]
      hover:bg-white/80
    `,
    ghost: `
      bg-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-white/40
    `,
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${sizes[size]}
        ${variants[variant]}
        rounded-xl font-semibold
        transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
        inline-flex items-center justify-center gap-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {Icon && <Icon size={size === "sm" ? 14 : size === "lg" ? 20 : 16} />}
      {children}
    </motion.button>
  );
};

export default GradientButton;
