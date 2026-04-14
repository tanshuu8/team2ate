import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useDashboard } from "../context/DashboardContext";
import { useAuth } from "../context/AuthContext";

import API_BASE from '../config/api';
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { updateUserProfile } = useDashboard();
  const { login } = useAuth();

  // FIX: always start page from top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        // Store auth data using context
        login(data.token, data.user);

        // Fetch full profile from backend and store it for DashboardContext
        try {
          const profileRes = await fetch(
            `${API_BASE}/api/profile/${data.user._id}`,
            { headers: { Authorization: `Bearer ${data.token}` } }
          );
          const profileData = await profileRes.json();

          // Step 5 Debug Logging
          console.log("Login: Fetched profile response:", profileData);
          console.log("Login: user.isOnboarded:", data.user.isOnboarded);

          if (profileData.success && profileData.profile) {
            const p = profileData.profile;
            
            console.log("Login: profile.isOnboardingComplete:", p.isOnboardingComplete);

            const mergedProfile = {
              name: data.user.name || "",
              email: data.user.email || "",
              mobile: p.mobile || "",
              college: p.college || "",
              branch: p.branch || "",
              year: p.year || "",
              bio: "Ready to build and connect! 🚀",
              domain: p.domain && p.domain.length > 0 ? p.domain : [],
              skills: p.skills && p.skills.length > 0 ? p.skills : [],
              personalityAnswers: p.personalityAnswers || [],
              isOnboardingComplete: p.isOnboardingComplete || false,
            };
            
            localStorage.setItem(
              "team2ate_profile_data",
              JSON.stringify(mergedProfile)
            );
            updateUserProfile(mergedProfile);

            console.log("Login: Routing straight to /dashboard");
            window.location.href = "/dashboard";
          } else {
            // No profile found but user logged in, just go to dashboard, or onboarding?
            // "if user logins it should go only dashboard"
            console.log("Login: No profile found, routing to /dashboard");
            window.location.href = "/dashboard";
          }
        } catch (profileErr) {
          console.error("Profile fetch after login failed:", profileErr);
          window.location.href = "/dashboard";
        }
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("An error occurred during login");
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex items-center justify-center p-6 md:p-8 font-sans">

      {/* Background Glow */}
      <div className="absolute inset-[-30%] z-0 animate-glow-move pointer-events-none">
        <div className="absolute top-[20%] left-[25%] w-[500px] h-[500px] bg-[#3B82F6]/20 blur-[120px] rounded-full" />
        <div className="absolute top-[60%] left-[75%] w-[500px] h-[500px] bg-[#60A5FA]/15 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        className="relative z-10 w-full max-w-[420px] mx-auto"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >

        {/* Logo */}
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-[1.4rem] font-black tracking-tight text-[#1E293B] no-underline"
          >
            team<span className="text-[#3B82F6] italic">²</span>ate
          </Link>
        </div>

        {/* Glass Card */}
        <div className="w-full bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-10 md:p-12 shadow-xl ring-1 ring-white/10">

          {/* Header */}
          <h1 className="text-[2rem] font-extrabold text-[#1E293B] mb-2 tracking-tight">
            Welcome back
          </h1>

          <p className="text-[0.95rem] text-[#64748B] mb-8 leading-relaxed">
            Log in to continue building with people who match your ambition.
          </p>

          {/* Form */}
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} autoComplete="off">

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8rem] font-bold text-[#1E293B] ml-1">
                Email
              </label>

              <input
                type="email"
                name="user_email"
                autoComplete="off"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/40 border border-white/30 outline-none text-[0.9rem] text-[#1E293B] transition-all duration-300 focus:border-[#3B82F6]/40 focus:ring-4 focus:ring-[#3B82F6]/15"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">

              <div className="flex justify-between px-1">
                <label className="text-[0.8rem] font-bold text-[#1E293B]">
                  Password
                </label>

                <a
                  href="#"
                  className="text-[0.8rem] font-bold text-[#3B82F6] no-underline hover:underline"
                >
                  Forgot?
                </a>
              </div>

              <input
                type="password"
                name="user_password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/40 border border-white/30 outline-none text-[0.9rem] text-[#1E293B] transition-all duration-300 focus:border-[#3B82F6]/40 focus:ring-4 focus:ring-[#3B82F6]/15"
              />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="mt-2 w-full py-4 rounded-full font-bold text-white text-lg
              bg-gradient-to-r from-[#3B82F6] to-[#60A5FA]
              shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-xl hover:scale-105
              transition-all duration-300 active:scale-[0.98]"
            >
              Log in
            </button>

          </form>

          {/* Divider */}
          <div className="my-8 flex items-center text-[0.8rem] text-[#64748B] before:content-[''] before:flex-1 before:h-[1px] before:bg-[#3B82F6]/20 after:content-[''] after:flex-1 after:h-[1px] after:bg-[#3B82F6]/20">
            <span className="px-3">New to team²ate?</span>
          </div>

          {/* Signup */}
          <Link
            to="/signup"
            className="w-full block text-center py-3 rounded-full bg-white/25 border border-[#3B82F6]/40 text-[#3B82F6] font-bold text-[0.9rem] no-underline transition-all duration-300 hover:bg-white/40 hover:shadow-[0_0_18px_rgba(59,130,246,0.35)]"
          >
            Create an account
          </Link>

        </div>

        {/* Footer */}
        <p className="mt-7 text-[0.75rem] text-[#64748B] font-medium text-center">
          © 2026 team²ate. Built for builders, not spectators.
        </p>

      </motion.div>
    </div>
  );
}