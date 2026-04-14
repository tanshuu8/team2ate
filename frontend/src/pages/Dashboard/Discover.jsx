import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X, Sparkles, Trophy, Zap, TrendingUp, CheckCircle2, Phone, GraduationCap, MapPin, BookOpen, Code2, Loader2 } from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";

import API_BASE from '../../config/api';
const allSkills = ["React", "Node.js", "Python", "Java", "C++", "Figma", "UI/UX", "AI/ML", "Flutter", "Go"];
const allInterests = ["Hackathons", "DSA", "Projects", "Startups", "Open Source", "Research"];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const cardItem = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
};

// Match tier config
const getMatchTier = (score) => {
  if (score >= 80) return {
    label: "Best Match",
    icon: Trophy,
    badgeClass: "bg-[#22C55E]/15 text-[#16A34A] ring-1 ring-[#22C55E]/30",
    cardBg: "bg-white/40",
    borderClass: "border-[#22C55E]/50",
    glowClass: "shadow-[0_0_0_1px_rgba(34,197,94,0.35),0_8px_32px_rgba(34,197,94,0.18)]",
    hoverGlow: "hover:shadow-[0_0_0_2px_rgba(34,197,94,0.5),0_12px_40px_rgba(34,197,94,0.28)]",
    avatarGrad: "from-[#22C55E] to-[#4ADE80]",
    pulseColor: "rgba(34,197,94,0.5)",
    ringAnim: "ring-[#22C55E]/40",
  };
  if (score >= 60) return {
    label: "Good Match",
    icon: Zap,
    badgeClass: "bg-[#3B82F6]/15 text-[#2563EB] ring-1 ring-[#3B82F6]/30",
    cardBg: "bg-white/35",
    borderClass: "border-[#3B82F6]/40",
    glowClass: "shadow-[0_0_0_1px_rgba(59,130,246,0.3),0_6px_24px_rgba(59,130,246,0.14)]",
    hoverGlow: "hover:shadow-[0_0_0_2px_rgba(59,130,246,0.45),0_10px_32px_rgba(59,130,246,0.22)]",
    avatarGrad: "from-[#3B82F6] to-[#60A5FA]",
    pulseColor: "rgba(59,130,246,0.45)",
    ringAnim: "ring-[#3B82F6]/35",
  };
  if (score >= 35) return {
    label: "Avg Match",
    icon: TrendingUp,
    badgeClass: "bg-[#F59E0B]/15 text-[#D97706] ring-1 ring-[#F59E0B]/30",
    cardBg: "bg-white/30",
    borderClass: "border-[#F59E0B]/35",
    glowClass: "shadow-[0_0_0_1px_rgba(245,158,11,0.25),0_4px_20px_rgba(245,158,11,0.12)]",
    hoverGlow: "hover:shadow-[0_0_0_2px_rgba(245,158,11,0.4),0_8px_28px_rgba(245,158,11,0.2)]",
    avatarGrad: "from-[#F59E0B] to-[#FBBF24]",
    pulseColor: "rgba(245,158,11,0.4)",
    ringAnim: "ring-[#F59E0B]/30",
  };
  return {
    label: "Valid Match",
    icon: CheckCircle2,
    badgeClass: "bg-[#94A3B8]/15 text-[#64748B] ring-1 ring-[#94A3B8]/20",
    cardBg: "bg-white/25",
    borderClass: "border-white/25",
    glowClass: "shadow-[0_0_0_1px_rgba(148,163,184,0.18),0_4px_16px_rgba(0,0,0,0.06)]",
    hoverGlow: "hover:shadow-[0_0_0_1px_rgba(148,163,184,0.3),0_6px_24px_rgba(0,0,0,0.1)]",
    avatarGrad: "from-[#6366F1] to-[#818CF8]",
    pulseColor: "rgba(148,163,184,0.3)",
    ringAnim: "ring-white/20",
  };
};

const Discover = () => {
  const { discoverUsers, connections, sendConnectionRequest, globalSearch, setGlobalSearch, isDiscoverLoading } = useDashboard();
  const [showFilters, setShowFilters] = useState(false);
  const [activeSkills, setActiveSkills] = useState([]);
  const [activeInterests, setActiveInterests] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [fullProfile, setFullProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const getUserId = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user"));
      return u?._id || u?.id || "";
    } catch (e) {
      return "";
    }
  };

  const [showFirstTimeDiscover, setShowFirstTimeDiscover] = useState(() => {
    const uid = getUserId();
    if (!uid) return false;
    return localStorage.getItem(`has_discovered_${uid}`) !== "true";
  });
  const [isSimulatingLoad, setIsSimulatingLoad] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const handleDiscoverNow = () => {
    setIsSimulatingLoad(true);
    
    // Simulate complex AI matching process to cover background loading
    setTimeout(() => setLoadingStep(1), 800); // "Analyzing skills..."
    setTimeout(() => setLoadingStep(2), 1600); // "Finding best matches..."
    setTimeout(() => {
      const uid = getUserId();
      if (uid) localStorage.setItem(`has_discovered_${uid}`, "true");
      setShowFirstTimeDiscover(false);
    }, 2500);
  };


  const openProfile = async (user) => {
    setSelectedUser(user);
    setFullProfile(null);
    setLoadingProfile(true);
    try {
      const token = localStorage.getItem("token") || "";
      const t = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      const res = await fetch(`${API_BASE}/api/profile/${user.id}`, {
        headers: { Authorization: `Bearer ${t}` }
      });
      const data = await res.json();
      if (data.success && data.profile) {
        setFullProfile(data.profile);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const toggleFilter = (item, list, setList) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const connectedIds = connections.map(c => String(c.teammate?._id || c.teammate || c.id));

  const filteredUsers = discoverUsers.filter((user) => {
    if (user.isConnected || connectedIds.includes(String(user.id))) return false;
    const matchesSearch = user.name.toLowerCase().includes(globalSearch.toLowerCase());
    const matchesSkills = activeSkills.length === 0 || user.skills.some((s) => activeSkills.includes(s));
    const matchesInterests = activeInterests.length === 0 || user.focus.some((f) => activeInterests.includes(f));
    return matchesSearch && matchesSkills && matchesInterests;
  });

  if (showFirstTimeDiscover) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center justify-center py-20 relative overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-3xl shadow-2xl p-8"
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#8B5CF6]/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-[#3B82F6]/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-[#F59E0B]/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000" />
        </div>

        <div className="relative z-10 flex flex-col items-center text-center max-w-lg mx-auto">
          {!isSimulatingLoad ? (
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1E293B] tracking-tight mb-4">
                Ready to find your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6]">dream team?</span>
              </h1>
              <p className="text-[#64748B] text-lg mb-10 leading-relaxed max-w-md mx-auto">
                We use AI to analyze your skills and interests to find the perfect teammates for your next big project.
              </p>
              
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px -10px rgba(59,130,246,0.5)" }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDiscoverNow}
                className="px-8 py-4 bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] text-white rounded-2xl font-bold text-lg shadow-[0_10px_20px_-5px_rgba(59,130,246,0.4)] flex items-center gap-3 mx-auto transition-all"
              >
                Discover Matches Now <Sparkles size={20} />
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center space-y-6"
            >
              <div className="relative w-24 h-24">
                <svg className="w-full h-full animate-spin text-[#3B82F6]" viewBox="0 0 100 100">
                  <circle className="opacity-25" cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8"/>
                  <circle className="opacity-75" cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="283" strokeDashoffset="75" strokeLinecap="round"/>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {loadingStep === 0 && <Search className="w-8 h-8 text-[#3B82F6] animate-pulse" />}
                  {loadingStep === 1 && <Zap className="w-8 h-8 text-[#8B5CF6] animate-pulse" />}
                  {loadingStep === 2 && <CheckCircle2 className="w-8 h-8 text-[#22C55E] animate-bounce" />}
                </div>
              </div>
              
              <div className="h-8 overflow-hidden relative w-64 text-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={loadingStep}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-lg font-bold text-[#1E293B] absolute inset-0 text-center"
                  >
                    {loadingStep === 0 && "Analyzing your profile..."}
                    {loadingStep === 1 && "Finding complementary skills..."}
                    {loadingStep === 2 && "Curating your best matches!"}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-[#1E293B]"
          >
            Discover Teammates
          </motion.h1>
          <p className="text-sm text-[#64748B] mt-1">
            Find your perfect match from {discoverUsers.length} students
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search students..."
              className="pl-9 pr-4 py-2.5 rounded-xl bg-white/25 backdrop-blur-2xl border border-white/20 shadow-lg ring-1 ring-white/10 text-sm text-[#1E293B] placeholder:text-[#94A3B8] outline-none focus:border-[#3B82F6]/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] transition-all w-48 sm:w-64"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2.5 rounded-xl border transition-all ${
              showFilters
                ? "bg-[#3B82F6] text-white border-[#3B82F6] shadow-[0_6px_20px_rgba(59,130,246,0.35)]"
                : "bg-white/25 backdrop-blur-2xl text-[#64748B] border-white/20 shadow-lg ring-1 ring-white/10 hover:border-[#3B82F6]/40"
            }`}
          >
            <SlidersHorizontal size={18} />
          </motion.button>
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[#1E293B] text-sm">Filters</h3>
                {(activeSkills.length > 0 || activeInterests.length > 0) && (
                  <button
                    onClick={() => { setActiveSkills([]); setActiveInterests([]); }}
                    className="text-xs text-[#EF4444] font-medium hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B] mb-2 uppercase tracking-wider">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {allSkills.map((skill) => (
                      <motion.button
                        key={skill}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleFilter(skill, activeSkills, setActiveSkills)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          activeSkills.includes(skill)
                            ? "bg-[#3B82F6] text-white shadow-md"
                            : "bg-white/25 text-[#64748B] border border-white/20 hover:border-[#3B82F6]/30 shadow-sm"
                        }`}
                      >
                        {skill}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#64748B] mb-2 uppercase tracking-wider">Interests</p>
                  <div className="flex flex-wrap gap-2">
                    {allInterests.map((interest) => (
                      <motion.button
                        key={interest}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleFilter(interest, activeInterests, setActiveInterests)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          activeInterests.includes(interest)
                            ? "bg-[#8B5CF6] text-white shadow-md"
                            : "bg-white/25 text-[#64748B] border border-white/20 hover:border-[#8B5CF6]/30 shadow-sm"
                        }`}
                      >
                        {interest}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Match tier legend */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: "Best Match", range: "80-100%", color: "#22C55E" },
          { label: "Good Match", range: "60-80%", color: "#3B82F6" },
          { label: "Avg Match", range: "35-60%", color: "#F59E0B" },
          { label: "Valid Match", range: "0-35%", color: "#94A3B8" },
        ].map(t => (
          <span key={t.label} className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
            <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
            {t.label} <span className="text-[#94A3B8]">({t.range})</span>
          </span>
        ))}
      </div>

      <p className="text-xs text-[#94A3B8] -mt-2">
        Showing {filteredUsers.length} of {discoverUsers.length} students
      </p>

      {/* Cards Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
      >
        {filteredUsers.map((user) => {
          const tier = getMatchTier(user.match);
          const TierIcon = tier.icon;
          const isPending = user.isPending;

          return (
            <motion.div
              key={user.id}
              variants={cardItem}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.22 } }}
              className={`
                relative backdrop-blur-2xl rounded-2xl border p-5
                flex flex-col gap-3 group cursor-default
                transition-all duration-300
                ${tier.cardBg} ${tier.borderClass} ${tier.glowClass} ${tier.hoverGlow}
              `}
            >
              {/* Animated edge shimmer for best/good matches */}
              {user.match >= 60 && (
                <motion.div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{
                    background: `linear-gradient(135deg, ${tier.pulseColor} 0%, transparent 40%, transparent 60%, ${tier.pulseColor} 100%)`,
                    opacity: 0,
                  }}
                  animate={{ opacity: [0, 0.18, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
                />
              )}

              {/* Avatar + Name */}
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${tier.avatarGrad} flex items-center justify-center text-white text-sm font-bold shadow-lg ring-2 ${tier.ringAnim} flex-shrink-0`}>
                  {user.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-[#1E293B] text-sm leading-tight group-hover:text-[#3B82F6] transition-colors truncate">
                    {user.name}
                  </h3>
                  <div className="flex flex-col gap-0.5 mt-0.5">
                    {user.year && <p className="text-[10px] text-[#94A3B8] truncate">{user.year}{user.branch ? ` • ${user.branch}` : ""}</p>}
                    {user.college && <p className="text-[10px] text-[#94A3B8] truncate">{user.college}</p>}
                    {!user.year && !user.college && <p className="text-[10px] text-[#CBD5E1]">No info set</p>}
                  </div>
                </div>
              </div>

              {/* Match score badge */}
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg ${tier.badgeClass}`}>
                  <TierIcon size={11} />
                  {user.match}% — {tier.label}
                </span>
                {user.aiScore > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#8B5CF6]/15 text-[#8B5CF6] ring-1 ring-[#8B5CF6]/30 group-hover:scale-105 transition-transform cursor-help" title={user.aiReason}>
                    <Sparkles size={11} /> AI Match {user.aiScore}%
                  </span>
                )}
              </div>

              {/* Domain / Focus tags */}
              <div className="flex flex-wrap gap-1.5 min-h-[22px]">
                {user.focus.length > 0 ? user.focus.map((f, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/50 border border-white/30 text-[#475569]"
                  >
                    {f}
                  </span>
                )) : (
                  <span className="text-[10px] text-[#CBD5E1]">No domain set</span>
                )}
              </div>

              {/* Divider */}
              <div className="h-px bg-white/30" />

              {/* Actions */}
              <div className="flex gap-2 mt-auto">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    openProfile(user);
                  }}
                  className="flex-1 py-2 rounded-xl text-xs font-bold bg-white/40 text-[#475569] hover:bg-white/60 border border-white/30 hover:border-white/50 transition-all"
                >
                  View Profile
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    sendConnectionRequest(user.id);
                  }}
                  disabled={isPending}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all duration-300 ${
                    isPending
                      ? "bg-[#3B82F6]/10 text-[#3B82F6] cursor-not-allowed border border-[#3B82F6]/20"
                      : "bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]"
                  } disabled:opacity-90`}
                >
                  {isPending ? "Req Sent ✓" : "Connect"}
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {filteredUsers.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          {isDiscoverLoading ? (
            <Loader2 size={32} className="animate-spin text-[#3B82F6] mx-auto" />
          ) : (
            <>
              <p className="text-lg font-semibold text-[#1E293B] mb-2">No matches found.</p>
              <p className="text-sm text-[#64748B]">Try updating your preferences.</p>
            </>
          )}
        </motion.div>
      )}

      {/* Profile Detail Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setSelectedUser(null); setFullProfile(null); }}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md bg-white/40 backdrop-blur-3xl border border-white/40 shadow-2xl rounded-[28px] overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              {/* Modal top accent bar */}
              {(() => {
                const t = getMatchTier(selectedUser.match);
                return (
                  <div className="h-1 w-full flex-shrink-0" style={{ background: `linear-gradient(90deg, ${t.pulseColor}, transparent)` }} />
                );
              })()}

              <div className="p-7">
                <button
                  onClick={() => { setSelectedUser(null); setFullProfile(null); }}
                  className="absolute top-5 right-5 p-2 rounded-full bg-white/40 text-[#64748B] hover:text-[#1E293B] hover:bg-white/70 transition-colors z-10"
                >
                  <X size={18} />
                </button>

                {/* Avatar + Match */}
                {(() => {
                  const t = getMatchTier(selectedUser.match);
                  const TierIcon = t.icon;
                  return (
                    <div className="flex flex-col items-center text-center mb-5">
                      <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${t.avatarGrad} flex items-center justify-center text-white text-2xl font-bold shadow-xl mb-3 ring-4 ring-white/30`}>
                        {selectedUser.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()}
                      </div>
                      <h2 className="text-xl font-bold text-[#1E293B]">{selectedUser.name}</h2>
                      <span className={`mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl ${t.badgeClass}`}>
                        <TierIcon size={12} />
                        {selectedUser.match}% Compatibility — {t.label}
                      </span>
                      {selectedUser.aiScore > 0 && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 bg-[#8B5CF6]/5 border border-[#8B5CF6]/20 rounded-2xl p-4 text-left w-full shadow-inner ring-1 ring-[#8B5CF6]/10">
                          <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-extrabold text-[#8B5CF6] mb-1.5"><Sparkles size={13} /> Gemini AI Analysis • {selectedUser.aiScore}%</p>
                          <p className="text-[13px] font-medium text-slate-700 italic leading-relaxed">"{selectedUser.aiReason}"</p>
                        </motion.div>
                      )}
                    </div>
                  );
                })()}

                {loadingProfile ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 size={24} className="animate-spin text-[#3B82F6]" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Basic Info Grid */}
                    <div className="bg-white/50 rounded-2xl p-4 border border-white/30">
                      <h4 className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-3">Profile Info</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { icon: GraduationCap, label: "Year", value: fullProfile?.year || selectedUser.year },
                          { icon: Code2, label: "Branch", value: fullProfile?.branch || selectedUser.branch },
                          { icon: MapPin, label: "College", value: fullProfile?.college || selectedUser.college },
                          { icon: Phone, label: "Mobile", value: fullProfile?.mobile },
                        ].map(({ icon: Icon, label, value }) => value ? (
                          <div key={label} className="flex items-start gap-2">
                            <div className="w-6 h-6 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <Icon size={11} className="text-[#3B82F6]" />
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-[#94A3B8] uppercase tracking-wide">{label}</p>
                              <p className="text-xs font-semibold text-[#1E293B] leading-tight">{value}</p>
                            </div>
                          </div>
                        ) : null)}
                      </div>
                    </div>

                    {/* Domain / Focus */}
                    <div className="bg-white/50 rounded-2xl p-4 border border-white/30">
                      <h4 className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                        <BookOpen size={10} /> Core Focus
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(fullProfile?.domain || selectedUser.focus || []).length > 0
                          ? (fullProfile?.domain || selectedUser.focus).map((f, i) => (
                              <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 text-[#2563EB]">{f}</span>
                            ))
                          : <span className="text-xs text-[#94A3B8]">Not specified</span>}
                      </div>
                    </div>

                    {/* Skills */}
                    <div className="bg-white/50 rounded-2xl p-4 border border-white/30">
                      <h4 className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                        <Code2 size={10} /> Technical Skills
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(fullProfile?.skills || selectedUser.skills || []).length > 0
                          ? (fullProfile?.skills || selectedUser.skills).map((s, i) => (
                              <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/70 border border-[#E2E8F0] text-[#475569]">{s}</span>
                            ))
                          : <span className="text-xs text-[#94A3B8]">Not specified</span>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Connect button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    sendConnectionRequest(selectedUser.id);
                    setSelectedUser(prev => ({ ...prev, isPending: true }));
                  }}
                  disabled={selectedUser.isPending}
                  className={`w-full mt-5 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 ${
                    selectedUser.isPending
                      ? "bg-[#3B82F6]/10 text-[#3B82F6] cursor-not-allowed border border-[#3B82F6]/20"
                      : "bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white shadow-[0_8px_24px_-4px_rgba(59,130,246,0.4)] hover:shadow-[0_12px_32px_-4px_rgba(59,130,246,0.5)]"
                  } disabled:opacity-90`}
                >
                  {selectedUser.isPending ? "Request Sent ✓" : "Connect with Teammate"}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Discover;