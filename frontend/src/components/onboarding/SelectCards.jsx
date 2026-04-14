import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "../../context/DashboardContext";

const SelectCards = () => {
  const navigate = useNavigate();
  const { updateUserProfile } = useDashboard();
  const [selected, setSelected] = useState([]);
  const [showToast, setShowToast] = useState(false);

  const options = [
    { id: "dsa", title: "DSA Practice", desc: "Master algorithms with a partner." },
    { id: "hackathons", title: "Hackathons", desc: "Build MVPs and win big." },
    { id: "Projects", title: "Projects", desc: "deploy Your first project." },
  ];

  const handleSelect = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((item) => item !== id));
      setShowToast(false);
    } else {
      if (selected.length < 2) {
        setSelected([...selected, id]);
        setShowToast(false);
      } else {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2500);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff]">

      <motion.div
        initial={{ y: 25, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative w-full max-w-[900px] bg-white/25 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-xl ring-1 ring-white/10 p-12"
      >

        {/* Toast RIGHT SIDE */}
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="absolute top-6 -right-48 bg-black text-white px-6 py-3 rounded-full font-semibold text-sm shadow-xl"
            >
              Max 2 domains allowed
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-[#1E293B] mb-3">
            What's your focus?
          </h1>
          <p className="text-[#64748B] text-lg">
            Pick up to 2 domains to customize your engine.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-12">
          {options.map((opt) => {
            const isSelected = selected.includes(opt.id);

            return (
              <motion.div
                key={opt.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelect(opt.id)}
                className={`cursor-pointer rounded-2xl p-6 text-center transition-all duration-200 ease-out flex flex-col items-center justify-center shadow-lg
                ${isSelected
                    ? "border border-blue-500 bg-blue-500/20 text-blue-600 ring-2 ring-blue-400/30 scale-105"
                    : "border border-white/20 bg-white/30 backdrop-blur-2xl text-[#1E293B] hover:scale-105 hover:shadow-xl hover:border-blue-300"
                  }`}
              >
                <div className="text-4xl mb-4">{opt.emoji}</div>

                <h3 className="text-xl font-semibold mb-2">
                  {opt.title}
                </h3>

                <p className={`text-sm mb-6 leading-relaxed ${isSelected ? "text-blue-500/80" : "text-gray-500"}`}>
                  {opt.desc}
                </p>

                {/* Check circle */}
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200
                  ${isSelected
                      ? "bg-blue-500 border-blue-500"
                      : "border-white/40 bg-white/20"
                    }`}
                >
                  <AnimatePresence>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="text-white text-xs"
                      >
                        ✓
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="px-8 py-3 border border-[#3B82F6] text-[#3B82F6] bg-transparent rounded-full font-semibold hover:bg-[#3B82F6]/10 transition"
          >
            Back
          </button>

          <button
            disabled={selected.length === 0}
            onClick={() => {
              updateUserProfile({ focus: selected, domain: selected });
              navigate("/onboarding/Personality");
            }}
            className={`px-12 py-4 rounded-full font-semibold transition-all
            ${selected.length > 0
                ? "bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:scale-105"
                : "bg-white/40 text-[#64748B] border border-white/30 cursor-not-allowed"
              }`}
          >
            Continue
          </button>
        </div>
      </motion.div>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
};

export default SelectCards;