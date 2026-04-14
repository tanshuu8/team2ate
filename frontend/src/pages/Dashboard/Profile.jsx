import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, MapPin, BookOpen, Code2, Save, Camera, Plus, X, Calendar, GraduationCap } from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";

import API_BASE from '../../config/api';
const skillOptions = [
  "React", "Node.js", "Java", "Python", "C++", "JavaScript", 
  "Machine Learning", "Data Science", "UI/UX Design", "Figma", 
  "Web Development", "App Development", "Cybersecurity", 
  "Cloud Computing", "AWS", "Blockchain", "DSA", "SQL", 
  "MongoDB", "DevOps"
];

const getInitials = (name) => {
  if (!name) return "U";
  return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
};

const Profile = () => {
  const { userProfile, updateUserProfile } = useDashboard();
  const [profile, setProfile] = useState(userProfile);

  useEffect(() => {
    setProfile(userProfile);
  }, [userProfile]);

  const [newSkill, useStateSkill] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [saved, setSaved] = useState(false);

  const addTag = (field, value, setter) => {
    if (!value.trim()) return;
    setProfile(p => ({ ...p, [field]: [...(p[field] || []), value.trim()] }));
    setter("");
  };

  const removeTag = (field, index) => {
    setProfile(p => ({ ...p, [field]: p[field].filter((_, i) => i !== index) }));
  };

  const handleSave = async () => {
    updateUserProfile(profile);
    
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
            mobile: profile.mobile || "",
            college: profile.college || "",
            branch: profile.branch || "",
            year: profile.year || "",
            domain: profile.domain || profile.focus || [],
            skills: profile.skills || [],
            personalityQuestions: profile.personalityQuestions || "",
          }),
        });
      }
    } catch (err) {
      console.error("Failed to save profile to backend:", err);
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 max-w-4xl">
      <motion.h1 variants={item} className="text-2xl font-bold text-[#1E293B]">Edit Profile</motion.h1>

      {/* Avatar Section */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-8 shadow-xl ring-1 ring-white/10">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
          <div className="relative group shrink-0">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg border-4 border-white/40">
              {getInitials(profile?.name)}
            </div>
            <div className="absolute inset-0 rounded-3xl bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer backdrop-blur-sm">
              <Camera size={26} className="text-white" />
            </div>
            {/* Glow */}
            <div className="absolute -inset-2 bg-blue-500/20 rounded-[2rem] blur-xl -z-10" />
          </div>
          
          <div className="flex-1 text-center sm:text-left mt-1">
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">{profile?.name || "Your Name"}</h2>
            
            <div className="flex flex-col gap-3 mt-4">
              <div className="flex items-center sm:justify-start justify-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-sm">
                  <MapPin size={16} className="text-indigo-500" />
                </div>
                <span className="text-[15px] font-semibold text-slate-700">{profile?.college || "Set your college"}</span>
              </div>
              <div className="flex items-center sm:justify-start justify-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm">
                  <GraduationCap size={16} className="text-blue-500" />
                </div>
                <span className="text-[15px] font-semibold text-slate-700">{profile?.branch || "Set your branch"}</span>
              </div>
              <div className="flex items-center sm:justify-start justify-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm">
                  <Calendar size={16} className="text-emerald-500" />
                </div>
                <span className="text-[15px] font-semibold text-slate-700">{profile?.year || "Set your year"}</span>
              </div>
            </div>

            <div className="mt-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-green-600 text-xs font-bold border border-green-200 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse border border-white" /> Active Status
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Basic Info */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
        <h3 className="font-bold text-[#1E293B] mb-5 flex items-center gap-2"><User size={18} className="text-[#3B82F6]" /> Basic Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Full Name", key: "name" },
            { label: "Email", key: "email" },
            { label: "Mobile", key: "mobile" },
            { label: "College", key: "college" },
            { label: "Branch", key: "branch" },
            { label: "Year", key: "year" },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">{f.label}</label>
              <input value={profile[f.key] || ""} onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/60 border border-slate-200 text-[15px] font-medium outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all text-slate-800 shadow-sm" />
            </div>
          ))}
        </div>
        <div className="mt-4">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Bio</label>
          <textarea value={profile.bio || ""} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} rows={3}
            className="w-full px-4 py-3 rounded-xl bg-white/60 border border-slate-200 text-[15px] font-medium outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none text-slate-800 shadow-sm" />
        </div>
      </motion.div>

      {/* Focus Areas */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
        <h3 className="font-bold text-[#1E293B] mb-4 flex items-center gap-2"><BookOpen size={18} className="text-[#3B82F6]" /> Focus Areas</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {(profile.domain || profile.focus || []).map((f, i) => (
            <motion.span key={i} whileHover={{ scale: 1.05 }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100 shadow-sm">
              {f} <button onClick={() => removeTag("domain", i)} className="hover:text-red-500 transition-colors bg-white/50 rounded-full p-0.5"><X size={12} /></button>
            </motion.span>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={newDomain} onChange={e => setNewDomain(e.target.value)} onKeyDown={e => e.key === "Enter" && addTag("domain", newDomain, setNewDomain)}
            placeholder="Add focus area... (e.g. Frontend Development)" className="flex-1 px-4 py-3 rounded-xl bg-white/60 border border-slate-200 text-[14px] font-medium outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all text-slate-800 shadow-sm" />
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => addTag("domain", newDomain, setNewDomain)}
            className="px-4 py-2 rounded-xl bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors font-bold flex items-center shadow-sm"><Plus size={20} className="mr-1" /> Add</motion.button>
        </div>
      </motion.div>

      {/* Skills */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
        <h3 className="font-bold text-[#1E293B] mb-4 flex items-center gap-2"><Code2 size={18} className="text-[#8B5CF6]" /> Skills</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {(profile.skills || []).map((s, i) => (
            <motion.span key={i} whileHover={{ scale: 1.05 }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100 shadow-sm">
              {s} <button onClick={() => removeTag("skills", i)} className="hover:text-red-500 transition-colors bg-white/50 rounded-full p-0.5"><X size={12} /></button>
            </motion.span>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <select value={newSkill} onChange={e => useStateSkill(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/60 border border-slate-200 text-[14px] font-medium outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none cursor-pointer text-slate-800 shadow-sm">
              <option value="" disabled>Select a skill to add...</option>
              {skillOptions.map(s => (
                <option key={s} value={s} disabled={profile.skills?.includes(s)}>{s}</option>
              ))}
            </select>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => addTag("skills", newSkill, useStateSkill)}
            className="px-4 py-2 rounded-xl bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors font-bold flex items-center shadow-sm"><Plus size={20} className="mr-1" /> Add</motion.button>
        </div>
      </motion.div>

      {/* Save */}
      <motion.div variants={item} className="flex justify-end pb-8">
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleSave}
          className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-[15px] transition-all shadow-md ${
            saved ? "bg-green-500 text-white shadow-xl shadow-green-500/30" : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/30 hover:shadow-xl hover:-translate-y-0.5"
          }`}>
          <Save size={18} /> {saved ? "Profile Saved ✓" : "Save Changes"}
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default Profile;

