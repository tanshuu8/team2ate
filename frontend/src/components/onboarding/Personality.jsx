import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "../../context/DashboardContext";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

import API_BASE from '../../config/api';
const Personality = () => {
  const navigate = useNavigate();
  const { userProfile } = useDashboard();
  const { token, user: currentUser, login } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const questions = [
    { id: 1, question: "When a new idea hits you...", options: [{ id: "A", text: "I start working immediately" }, { id: "B", text: "I plan it properly first" }, { id: "C", text: "I save it for later" }, { id: "D", text: "I forget it after some time" }] },
    { id: 2, question: "Be honest. Most projects you start end as:", options: [{ id: "A", text: "Fully completed" }, { id: "B", text: "Halfway done" }, { id: "C", text: "Still in planning" }, { id: "D", text: "Never started" }] },
    { id: 3, question: "If teammates stop responding...", options: [{ id: "A", text: "I take charge and continue" }, { id: "B", text: "I work alone quietly" }, { id: "C", text: "I wait for them" }, { id: "D", text: "I lose interest" }] },
    { id: 4, question: "When things become difficult...", options: [{ id: "A", text: "I push harder" }, { id: "B", text: "I feel stressed" }, { id: "C", text: "I take a break" }, { id: "D", text: "I feel like quitting" }] },
    { id: 5, question: "What drives you the MOST right now?", options: [{ id: "A", text: "Money" }, { id: "B", text: "Passion" }, { id: "C", text: "Career/job" }, { id: "D", text: "Building something big" }] },
    { id: 6, question: "Which line feels most like you?", options: [{ id: "A", text: "I want to change my life" }, { id: "B", text: "I want stability" }, { id: "C", text: "I'm still figuring things out" }, { id: "D", text: "I just enjoy learning" }] }
  ];

  // Save profile to backend and mark user as onboarded
  const saveOnboardingToBackend = async (finalAnswers) => {
    try {
      if (!token) {
        console.error("No auth token found — cannot save onboarding");
        return;
      }

      // Ensure domain is an array (SelectCards stores under "focus" or "domain")
      let rawDomain = userProfile.domain || userProfile.focus || [];
      if (typeof rawDomain === "string") {
        rawDomain = [rawDomain];
      } else if (!Array.isArray(rawDomain)) {
        rawDomain = [rawDomain];
      }

      // Build a personality summary from quiz answers
      const personalityString = Object.entries(finalAnswers)
        .map(([q, a]) => `Q${parseInt(q) + 1}:${a}`)
        .join(",");

      const data = {
        mobile: userProfile.mobile,
        college: userProfile.college,
        branch: userProfile.branch,
        year: userProfile.year,
        domain: rawDomain,
        skills: userProfile.skills || [],
        personalityQuestions: personalityString
      };

      console.log("SENDING ONBOARDING DATA:", data);

      const response = await axios.post(`${API_BASE}/api/profile`, data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log("Profile saved successfully:", response.data);
      console.log("isOnboardingComplete:", response.data?.profile?.isOnboardingComplete);

      // Update user context so isOnboarded is true locally
      if (currentUser) {
        const updatedUser = { ...currentUser, isOnboarded: true };
        login(token, updatedUser);
      }
    } catch (err) {
      console.error("Failed to save onboarding to backend:", err);
    }
  };

  const handleAnswer = (optionId) => {
    const updatedAnswers = { ...answers, [currentStep]: optionId };
    setAnswers(updatedAnswers);

    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep(currentStep + 1), 400);
    } else {
      setIsAnalyzing(true);
      // Save to backend, then navigate to dashboard
      saveOnboardingToBackend(updatedAnswers).then(() => {
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 3500);
      });
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate("/onboarding/Select");
    }
  };

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/25 backdrop-blur-2xl border border-white/20 p-10 rounded-3xl shadow-xl ring-1 ring-white/10 text-center max-w-sm w-full"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-10 h-10 border-4 border-white/30 border-t-[#3B82F6] rounded-full mx-auto mb-6"
          />
          <h2 className="text-xl font-black text-[#1E293B]">
            Analyzing your DNA...
          </h2>
          <p className="text-[#64748B] font-bold mt-2 text-sm">
            Finding your perfect teammate match.
          </p>
        </motion.div>
      </div>
    );
  }

  const percent = Math.round(((currentStep + 1) / questions.length) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex flex-col items-center justify-center p-6 font-sans">

      {/* Progress Header (same style as BasicInfo) */}
      <div className="mb-10 w-full max-w-[620px]">
        <div className="flex justify-between items-end mb-4">
          <span className="text-[12px] font-bold text-[#3B82F6] uppercase tracking-widest">
            Psychology Engine {currentStep + 1}
            <span className="text-[#64748B] mx-1">/</span>
            {questions.length}
          </span>

          <span className="text-2xl font-black text-[#1E293B]">
            {percent}%
          </span>
        </div>

        <div className="h-[10px] w-full bg-white/40 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] relative"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ type: "spring", stiffness: 50, damping: 15 }}
          >
            <div
              className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] translate-x-[-100%]"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
              }}
            />
          </motion.div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[620px] bg-white/25 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-xl ring-1 ring-white/10 p-8 md:p-10 flex flex-col justify-center"
        >
          <h1 className="text-3xl md:text-4xl font-black text-[#1E293B] mb-10 leading-tight tracking-tight">
            {questions[currentStep].question}
          </h1>

          <div className="space-y-3">
            {questions[currentStep].options.map((option) => (
              <motion.button
                key={option.id}
                whileHover={{ backgroundColor: "rgba(59,130,246,0.08)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(option.id)}
                className={`w-full flex items-center p-5 rounded-2xl border-2 transition-all
                ${
                  answers[currentStep] === option.id
                    ? "border-[#3B82F6] bg-[#3B82F6]/10"
                    : "border-white/30 bg-white/40"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center mr-6 font-black text-xs transition-colors
                  ${
                    answers[currentStep] === option.id
                      ? "bg-[#3B82F6] text-white"
                      : "bg-white/60 text-[#3B82F6] border border-white/40"
                  }`}
                >
                  {option.id}
                </div>

                <span
                  className={`text-lg font-bold ${
                    answers[currentStep] === option.id
                      ? "text-[#3B82F6]"
                      : "text-[#64748B]"
                  }`}
                >
                  {option.text}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <button
        onClick={goBack}
        className="mt-8 text-[#64748B] font-bold hover:text-[#3B82F6] transition-all text-[11px] uppercase tracking-widest"
      >
        GO BACK
      </button>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default Personality;