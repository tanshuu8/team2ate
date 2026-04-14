import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../../context/DashboardContext';

const BasicInfo = () => {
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

  const branches = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'Data Science', 'AI/ML'];
  const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  const skillOptions = [
    "React", "Node.js", "Java", "Python", "C++", "JavaScript", 
    "Machine Learning", "Data Science", "UI/UX Design", "Figma", 
    "Web Development", "App Development", "Cybersecurity", 
    "Cloud Computing", "AWS", "Blockchain", "DSA", "SQL", 
    "MongoDB", "DevOps"
  ];

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidMobile = (mobile) => /^\d{10}$/.test(mobile);

  const isStepValid = () => {
    if (step === 1) return formData.name.trim() !== '' && isValidEmail(formData.email) && isValidMobile(formData.mobile);
    if (step === 2) return formData.college.trim() !== '';
    if (step === 3) return formData.branch !== '';
    if (step === 4) return formData.year !== '';
    if (step === 5) return formData.skills.length > 0;
    return false;
  };

  const handleNext = () => {
    if (!isStepValid()) return;
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      updateUserProfile(formData);
      navigate('/onboarding/Select');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleNext();
  };

  const handleBack = () => step > 1 && setStep(step - 1);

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

  const variants = {
    enter: (direction) => ({ x: direction > 0 ? 100 : -100, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction) => ({ x: direction < 0 ? 100 : -100, opacity: 0 })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-[620px] bg-white/25 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-xl ring-1 ring-white/10 p-10 md:p-14 relative overflow-hidden"
      >
        <form onSubmit={handleSubmit}>
          
          <div className="mb-12">
            <div className="flex justify-between items-end mb-4">
              <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">
                Level {step} <span className="text-gray-400 mx-1">/</span> {totalSteps}
              </span>
              <span className="text-2xl font-black text-[#1E293B]">
                {Math.round((step / totalSteps) * 100)}%
              </span>
            </div>
            <div className="h-[12px] w-full bg-white/40 rounded-full overflow-hidden shadow-inner">
              <motion.div 
                className="h-full bg-gradient-to-r from-blue-500 to-blue-300 relative rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(step / totalSteps) * 100}%` }}
                transition={{ type: "spring", stiffness: 50, damping: 15 }}
              >
                <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] translate-x-[-100%]" 
                     style={{ backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }} />
              </motion.div>
            </div>
          </div>

          <div className="min-h-[380px] flex flex-col justify-center">
            <AnimatePresence mode="wait" custom={step}>
              <motion.div
                key={step}
                custom={step}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
                className="w-full"
              >
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-4xl font-bold tracking-tight text-[#1E293B] mb-2">Let's get started.</h2>
                      <p className="text-lg text-gray-500 mb-8">Tell us who you are.</p>
                    </div>
                    <div className="space-y-4">
                      <input type="text" placeholder="Full Name" value={formData.name} onChange={(e) => updateData('name', e.target.value)}
                        className="w-full p-5 bg-white/40 backdrop-blur-xl border border-white/20 shadow-sm focus:shadow-md rounded-2xl outline-none transition-all duration-200 text-lg font-medium text-[#1E293B] focus:border-blue-500/50" />
                      <input type="email" placeholder="Email Address" value={formData.email} onChange={(e) => updateData('email', e.target.value)}
                        className="w-full p-5 bg-white/40 backdrop-blur-xl border border-white/20 shadow-sm focus:shadow-md rounded-2xl outline-none transition-all duration-200 text-lg font-medium text-[#1E293B] focus:border-blue-500/50" />
                      <input type="tel" placeholder="Mobile Number" value={formData.mobile} onChange={(e) => updateData('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="w-full p-5 bg-white/40 backdrop-blur-xl border border-white/20 shadow-sm focus:shadow-md rounded-2xl outline-none transition-all duration-200 text-lg font-medium text-[#1E293B] focus:border-blue-500/50" />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-4xl font-bold tracking-tight text-[#1E293B] mb-2">College?</h2>
                      <p className="text-lg text-gray-500 mb-8">Where are you currently studying?</p>
                    </div>
                    <input autoFocus type="text" placeholder="e.g. Kakatiya Institute of Technology" value={formData.college} onChange={(e) => updateData('college', e.target.value)}
                      className="w-full p-6 bg-white/40 backdrop-blur-xl border border-white/20 shadow-sm focus:shadow-md rounded-2xl outline-none transition-all duration-200 text-lg font-medium text-[#1E293B] focus:border-blue-500/50" />
                  </div>
                )}

                {step === 3 && (
                  <div className="flex flex-col">
                    <h2 className="text-4xl font-bold tracking-tight text-[#1E293B] mb-2">Choose your Branch</h2>
                    <p className="text-lg text-gray-500 mb-8">What exactly are you studying?</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                      {branches.map(b => (
                        <motion.button
                          type="button"
                          key={b}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { updateData('branch', b); setTimeout(handleNext, 200); }}
                          className={`p-6 rounded-2xl font-semibold transition-all duration-200 border flex items-center justify-center text-center ${
                            formData.branch === b 
                            ? 'border-blue-500 bg-blue-500/20 text-blue-600 shadow-md scale-105' 
                            : 'border-white/20 bg-white/40 backdrop-blur-xl text-gray-600 shadow-lg hover:shadow-xl'
                          }`}
                        >
                          {b}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="flex flex-col">
                    <h2 className="text-4xl font-bold tracking-tight text-[#1E293B] mb-2">What year are you in?</h2>
                    <p className="text-lg text-gray-500 mb-8">Select your current academic year.</p>
                    <div className="grid grid-cols-2 gap-5">
                      {years.map(y => (
                        <motion.button
                          type="button"
                          key={y}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { updateData('year', y); setTimeout(handleNext, 200); }}
                          className={`p-6 rounded-2xl font-semibold transition-all duration-200 border flex items-center justify-center text-center ${
                            formData.year === y 
                            ? 'border-blue-500 bg-blue-500/20 text-blue-600 shadow-md scale-105' 
                            : 'border-white/20 bg-white/40 backdrop-blur-xl text-gray-600 shadow-lg hover:shadow-xl'
                          }`}
                        >
                          {y}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="flex flex-col">
                    <h2 className="text-4xl font-bold tracking-tight text-[#1E293B] mb-2">Your Superpowers</h2>
                    <p className="text-lg text-gray-500 mb-8">Select your top magic skills.</p>
                    <div className="flex flex-wrap gap-4 max-h-[240px] overflow-y-auto custom-scrollbar pr-2 py-1">
                      {skillOptions.map(skill => (
                        <motion.button
                          type="button"
                          key={skill}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleSkill(skill)}
                          className={`px-5 py-3 rounded-xl font-semibold transition-all duration-200 border ${
                            formData.skills.includes(skill)
                            ? 'border-blue-500 bg-blue-500/20 text-blue-600 shadow-md scale-105'
                            : 'border-white/20 bg-white/40 backdrop-blur-xl text-gray-600 shadow-lg hover:shadow-xl'
                          }`}
                        >
                          {skill}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-between items-center mt-12 pt-4">
            <button type="button" onClick={handleBack}
              className={`text-gray-500 font-bold px-6 py-3 transition-all rounded-xl hover:bg-white/40 ${step === 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            >
              Back
            </button>
            <button type="submit" disabled={!isStepValid()}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-400 text-white rounded-xl font-medium shadow-md hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2"
            >
              {step === totalSteps ? 'Finish Profile' : 'Next Level'}
            </button>
          </div>
        </form>
      </motion.div>
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(148, 163, 184, 0.3); border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default BasicInfo;