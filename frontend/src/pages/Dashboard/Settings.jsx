import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Bell, Eye, Shield, Moon, Globe, Trash2, LogOut } from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";

const Toggle = ({ enabled, onChange }) => (
  <motion.button onClick={onChange} whileTap={{ scale: 0.9 }}
    className={`relative w-12 h-7 rounded-full transition-colors duration-300 shadow-inner ${enabled ? "bg-gradient-to-r from-[#3B82F6] to-[#60A5FA]" : "bg-[#CBD5E1]"}`}>
    <motion.div animate={{ x: enabled ? 22 : 2 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-md" />
  </motion.button>
);

const SettingItem = ({ icon: Icon, label, desc, enabled, onChange, color = "blue" }) => {
  const cn = {
    blue: { icon: "bg-[#3B82F6]/10 text-[#3B82F6]", hover: "group-hover:text-[#3B82F6]" },
    green: { icon: "bg-[#22C55E]/10 text-[#22C55E]", hover: "group-hover:text-[#22C55E]" },
    purple: { icon: "bg-[#8B5CF6]/10 text-[#8B5CF6]", hover: "group-hover:text-[#8B5CF6]" },
  }[color] || { icon: "bg-[#3B82F6]/10 text-[#3B82F6]", hover: "group-hover:text-[#3B82F6]" };

  return (
    <motion.div whileHover={{ x: 2 }} className="flex items-center justify-between py-4 group cursor-pointer">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl ${cn.icon} flex items-center justify-center`}>
          <Icon size={18} />
        </div>
        <div>
          <p className={`text-sm font-semibold text-[#1E293B] ${cn.hover} transition-colors`}>{label}</p>
          <p className="text-xs text-[#64748B] mt-0.5">{desc}</p>
        </div>
      </div>
      <Toggle enabled={enabled} onChange={onChange} />
    </motion.div>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const { resetDashboardState } = useDashboard();
  
  const [settings, setSettings] = useState({
    notifications: true,
    emailAlerts: false,
    profileVisible: true,
    darkMode: false,
    twoFactor: true,
    showOnline: true,
  });

  const toggle = (key) => setSettings(p => ({ ...p, [key]: !p[key] }));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    resetDashboardState();
    navigate("/", { replace: true });
    window.scrollTo(0, 0);
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to permanently delete your account? This action cannot be undone.")) {
      localStorage.clear();
      resetDashboardState();
      navigate("/", { replace: true });
      window.scrollTo(0, 0);
    }
  };

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 max-w-3xl">
      <motion.h1 variants={item} className="text-2xl font-bold text-[#1E293B]">Settings</motion.h1>

      {/* Notifications */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
        <h3 className="font-bold text-[#1E293B] mb-2 flex items-center gap-2"><Bell size={18} className="text-[#3B82F6]" /> Notifications</h3>
        <div className="divide-y divide-white/10">
          <SettingItem icon={Bell} label="Push Notifications" desc="Receive push notifications for matches & messages" enabled={settings.notifications} onChange={() => toggle("notifications")} />
          <SettingItem icon={Globe} label="Email Alerts" desc="Get email updates for new connections" enabled={settings.emailAlerts} onChange={() => toggle("emailAlerts")} />
        </div>
      </motion.div>

      {/* Privacy */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
        <h3 className="font-bold text-[#1E293B] mb-2 flex items-center gap-2"><Shield size={18} className="text-[#22C55E]" /> Privacy & Security</h3>
        <div className="divide-y divide-white/10">
          <SettingItem icon={Eye} label="Profile Visibility" desc="Allow others to discover your profile" enabled={settings.profileVisible} onChange={() => toggle("profileVisible")} color="green" />
          <SettingItem icon={Shield} label="Two-Factor Auth" desc="Add extra security to your account" enabled={settings.twoFactor} onChange={() => toggle("twoFactor")} color="green" />
          <SettingItem icon={Globe} label="Show Online Status" desc="Let others see when you're active" enabled={settings.showOnline} onChange={() => toggle("showOnline")} color="green" />
        </div>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10">
        <h3 className="font-bold text-[#1E293B] mb-2 flex items-center gap-2"><Moon size={18} className="text-[#8B5CF6]" /> Appearance</h3>
        <div className="divide-y divide-white/10">
          <SettingItem icon={Moon} label="Dark Mode" desc="Switch to dark theme (coming soon)" enabled={settings.darkMode} onChange={() => toggle("darkMode")} color="purple" />
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={item}
        className="bg-white/25 backdrop-blur-2xl border border-red-500/20 rounded-2xl p-6 shadow-xl ring-1 ring-red-500/10">
        <h3 className="font-bold text-red-500 mb-4 flex items-center gap-2"><Trash2 size={18} /> Danger Zone</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-50 text-red-500 text-sm font-semibold hover:bg-red-100 transition-colors">
            <LogOut size={15} /> Log Out
          </motion.button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleDeleteAccount}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors shadow-lg shadow-red-200/40">
            <Trash2 size={15} /> Delete Account
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Settings;
