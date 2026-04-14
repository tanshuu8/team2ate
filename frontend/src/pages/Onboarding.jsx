import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';

import API_BASE from '../config/api';
const SKILL_OPTIONS = [
  "React", "Node.js", "Java", "Python", "C++", "JavaScript", 
  "Machine Learning", "Data Science", "UI/UX Design", "Figma", 
  "Web Development", "App Development", "Cybersecurity", 
  "Cloud Computing", "AWS", "Blockchain", "DSA", "SQL", 
  "MongoDB", "DevOps"
];

const BRANCH_OPTIONS = ["", "CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "Data Science", "AI/ML"];
const YEAR_OPTIONS = ["", "1st Year", "2nd Year", "3rd Year", "4th Year"];

const Onboarding = () => {
  const navigate = useNavigate();
  const { updateUserProfile } = useDashboard();
  
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    college: '',
    branch: '',
    year: '',
    skills: []
  });

  const updateData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleSkill = (skill) => {
    const currentSkills = [...formData.skills];
    const index = currentSkills.indexOf(skill);
    if (index > -1) currentSkills.splice(index, 1);
    else currentSkills.push(skill);
    updateData('skills', currentSkills);
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidMobile = (mobile) => /^\d{10}$/.test(mobile);

  const isStepValid = () => {
    if (step === 1) {
      return formData.name.trim() !== '' && isValidEmail(formData.email) && isValidMobile(formData.mobile);
    }
    if (step === 2) return formData.college.trim() !== '';
    if (step === 3) return formData.branch !== '';
    if (step === 4) return formData.year !== '';
    if (step === 5) return formData.skills.length > 0;
    return false;
  };

  const handleNext = async () => {
    if (!isStepValid()) return;

    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Save to local context + localStorage
      updateUserProfile({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        college: formData.college,
        branch: formData.branch,
        year: formData.year,
        skills: formData.skills
      });

      // POST profile to backend so it persists across logins
      try {
        const token = localStorage.getItem("token");
        if (token) {
          await fetch(`${API_BASE}/api/profile`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              skills: formData.skills,
              goals: formData.branch || "",
              personality: formData.college || "",
              availability: formData.year || "",
            }),
          });
        }
      } catch (err) {
        console.error("Failed to save profile to backend:", err);
      }

      navigate('/dashboard');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleNext();
  };

  const handleBack = () => step > 1 && setStep(step - 1);

  const variants = {
    enter: (direction) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction) => ({ x: direction < 0 ? 50 : -50, opacity: 0 })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-[580px] bg-white/25 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-xl ring-1 ring-white/10 p-10 md:p-14 relative overflow-hidden"
      >
        <form onSubmit={handleSubmit}>
          
          {/* Progress Header */}
          <div className="mb-10">
            <div className="flex justify-between items-end mb-4">
              <span className="text-[12px] font-bold text-[#3B82F6] uppercase tracking-widest">
                Step {step} <span className="text-[#64748B] mx-1">/</span> {totalSteps}
              </span>
              <span className="text-2xl font-black text-[#1E293B]">
                {Math.round((step / totalSteps) * 100)}%
              </span>
            </div>
            <div className="h-[8px] w-full bg-white/40 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] relative"
                initial={{ width: 0 }}
                animate={{ width: `${(step / totalSteps) * 100}%` }}
                transition={{ type: "spring", stiffness: 50, damping: 15 }}
              >
                <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] translate-x-[-100%]" 
                     style={{ backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }} />
              </motion.div>
            </div>
          </div>

          {/* Question Content */}
          <div className="min-h-[300px] flex flex-col justify-center">
            <AnimatePresence mode="wait" custom={step}>
              <motion.div
                key={step}
                custom={step}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                className="w-full"
              >
                {step === 1 && (
                  <div className="space-y-5">
                    <h2 className="text-3xl font-extrabold text-[#1E293B] leading-tight mb-6">Let's get started.</h2>
                    <div>
                      <label className="text-xs font-bold text-[#64748B] mb-1.5 block uppercase tracking-wider">Full Name</label>
                      <input autoFocus type="text" placeholder="John Doe" value={formData.name} onChange={(e) => updateData('name', e.target.value)}
                        className="w-full p-4 bg-white/40 border-[1.5px] border-white/30 focus:border-[#3B82F6]/50 rounded-xl outline-none transition-all text-base font-medium text-[#1E293B]" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#64748B] mb-1.5 block uppercase tracking-wider">Email</label>
                      <input type="email" placeholder="john@example.com" value={formData.email} onChange={(e) => updateData('email', e.target.value)}
                        className="w-full p-4 bg-white/40 border-[1.5px] border-white/30 focus:border-[#3B82F6]/50 rounded-xl outline-none transition-all text-base font-medium text-[#1E293B]" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#64748B] mb-1.5 block uppercase tracking-wider">Mobile Number</label>
                      <input type="tel" placeholder="10-digit number" value={formData.mobile} onChange={(e) => updateData('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="w-full p-4 bg-white/40 border-[1.5px] border-white/30 focus:border-[#3B82F6]/50 rounded-xl outline-none transition-all text-base font-medium text-[#1E293B]" />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <h2 className="text-3xl font-extrabold text-[#1E293B] leading-tight mb-2">Where do you study?</h2>
                    <p className="text-[#64748B] font-medium mb-6">Enter your college or university name.</p>
                    <input autoFocus type="text" placeholder="e.g. Kakatiya Institute of Technology" value={formData.college} onChange={(e) => updateData('college', e.target.value)}
                      className="w-full p-5 bg-white/40 border-2 border-white/30 focus:border-[#3B82F6]/50 rounded-2xl outline-none transition-all text-lg font-medium text-[#1E293B] shadow-sm focus:shadow-md focus:shadow-[#3B82F6]/10" />
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h2 className="text-3xl font-extrabold text-[#1E293B] mb-8">What is your branch?</h2>
                    <div className="relative">
                      <select value={formData.branch} onChange={(e) => { updateData('branch', e.target.value); setTimeout(handleNext, 150); }}
                        className="w-full p-5 bg-white/40 border-2 border-white/30 focus:border-[#3B82F6]/50 rounded-2xl outline-none transition-all text-lg font-bold text-[#1E293B] appearance-none shadow-sm cursor-pointer">
                        <option value="" disabled>Select your branch</option>
                        {BRANCH_OPTIONS.filter(b => b).map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[#64748B]">
                        ▼
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <h2 className="text-3xl font-extrabold text-[#1E293B] mb-8">What year are you in?</h2>
                    <div className="relative">
                      <select value={formData.year} onChange={(e) => { updateData('year', e.target.value); setTimeout(handleNext, 150); }}
                        className="w-full p-5 bg-white/40 border-2 border-white/30 focus:border-[#3B82F6]/50 rounded-2xl outline-none transition-all text-lg font-bold text-[#1E293B] appearance-none shadow-sm cursor-pointer">
                        <option value="" disabled>Select your year</option>
                        {YEAR_OPTIONS.filter(y => y).map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[#64748B]">
                        ▼
                      </div>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div>
                    <h2 className="text-3xl font-extrabold text-[#1E293B] mb-2">Select your skills</h2>
                    <p className="text-[#64748B] mb-6 font-medium">Pick the technologies you know well.</p>
                    <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto px-1 py-1 custom-scrollbar">
                      {SKILL_OPTIONS.map(skill => (
                        <button type="button" key={skill} onClick={() => toggleSkill(skill)}
                          className={`px-4 py-2 rounded-xl font-bold transition-all border-2 text-sm ${
                            formData.skills.includes(skill)
                            ? 'border-[#3B82F6] bg-[#3B82F6] text-white shadow-md shadow-[#3B82F6]/20'
                            : 'border-white/30 bg-white/50 text-[#64748B] hover:border-[#3B82F6]/40 hover:bg-white/80'
                          }`}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation */}
          <div className="flex justify-between items-center mt-8">
            <button type="button" onClick={handleBack}
              className={`text-[#64748B] font-bold px-6 py-2 transition-all rounded-full hover:bg-white/40 ${step === 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            >
              Back
            </button>
            
            <div className="flex flex-col items-end gap-1">
              <button type="submit" disabled={!isStepValid()}
                className="px-8 py-4 bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white rounded-2xl font-bold shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-lg hover:scale-[1.03] active:scale-[0.97] disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all flex items-center gap-2"
              >
                {step === totalSteps ? 'Finish Setup' : 'Next Step'}
              </button>
              
              <AnimatePresence>
                {isStepValid() && step < totalSteps && step !== 3 && step !== 4 && (
                  <motion.span initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-[10px] font-bold text-[#64748B] mr-4 uppercase tracking-tighter"
                  >
                    Press Enter ↵
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </form>

      </motion.div>
      
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(148, 163, 184, 0.3);
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
};

export default Onboarding;
