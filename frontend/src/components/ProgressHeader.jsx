import { motion } from "framer-motion";

const ProgressHeader = ({ label, step, total }) => {
  const percent = Math.round((step / total) * 100);

  return (
    <div className="w-full max-w-[900px] mb-10">

      {/* Top Row */}
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-bold tracking-widest text-indigo-500">
          {label.toUpperCase()} {step} / {total}
        </span>

        <span className="text-3xl font-extrabold text-slate-900">
          {percent}%
        </span>
      </div>

      {/* Progress Track */}
      <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">

        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-indigo-600"
        />

      </div>

    </div>
  );
};

export default ProgressHeader;