import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const CircularProgress = ({
  percentage = 75,
  size = 120,
  strokeWidth = 10,
  color = "#3B82F6",
  trailColor = "rgba(59, 130, 246, 0.1)",
  label = "Complete",
  showText = true,
  children,
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Trail */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trailColor}
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={isInView ? { strokeDashoffset: offset } : {}}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          />
        </svg>
        {/* Center text or custom children */}
        <div className="absolute inset-0 flex items-center justify-center">
          {children ? (
            children
          ) : showText ? (
            <span className="text-2xl font-bold text-[#1E293B] tabular-nums">
              {percentage}%
            </span>
          ) : null}
        </div>
      </div>
      {label && <span className="text-sm font-medium text-[#64748B]">{label}</span>}
    </div>
  );
};

export default CircularProgress;
