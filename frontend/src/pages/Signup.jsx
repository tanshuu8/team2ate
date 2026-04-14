import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

import API_BASE from '../config/api';
export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  // FIX: always start page from top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      alert("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (data.success) {
        login(data.token, data.user);
        navigate("/onboarding");
      } else {
        alert(data.message || "Signup failed");
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("An error occurred during signup");
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex items-center justify-center p-6 overflow-hidden">

      {/* Background Glow */}
      <div className="absolute inset-[-30%] z-0 pointer-events-none">
        <div className="absolute top-[20%] left-[25%] w-[500px] h-[500px] bg-[#3B82F6]/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-[60%] left-[75%] w-[500px] h-[500px] bg-[#60A5FA]/15 blur-[120px] rounded-full animate-pulse" />
      </div>

      <motion.div 
        className="relative z-10 w-full max-w-[440px] flex flex-col items-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >

        {/* Brand */}
        <div className="mb-7">
          <span className="text-[1.4rem] font-extrabold tracking-tight text-[#1E293B]">
            team<span className="text-[#3B82F6]">²</span>ate
          </span>
        </div>

        {/* Card */}
        <div className="w-full bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-10 shadow-xl ring-1 ring-white/10">

          {/* Title */}
          <h1 className="text-[2rem] font-extrabold text-[#1E293B] mb-1">
            Create your account
          </h1>

          <p className="text-[0.95rem] text-[#64748B] mb-8 leading-relaxed">
            Find teammates who take hackathons, DSA, and startups as seriously as you do.
          </p>

          {/* Form */}
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} autoComplete="off">

            {/* Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[0.8rem] font-semibold text-[#1E293B]">
                Full name
              </label>

              <input
                type="text"
                name="user_name"
                autoComplete="off"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-4 py-3 rounded-xl border border-white/30 bg-white/40 text-[0.9rem] text-[#1E293B] outline-none focus:border-[#3B82F6]/40 focus:ring-4 focus:ring-[#3B82F6]/15 transition"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1">
              <label className="text-[0.8rem] font-semibold text-[#1E293B]">
                Email
              </label>

              <input
                type="email"
                name="user_email"
                autoComplete="off"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-xl border border-white/30 bg-white/40 text-[0.9rem] text-[#1E293B] outline-none focus:border-[#3B82F6]/40 focus:ring-4 focus:ring-[#3B82F6]/15 transition"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label className="text-[0.8rem] font-semibold text-[#1E293B]">
                Password
              </label>

              <input
                type="password"
                name="user_password"
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-4 py-3 rounded-xl border border-white/30 bg-white/40 text-[0.9rem] text-[#1E293B] outline-none focus:border-[#3B82F6]/40 focus:ring-4 focus:ring-[#3B82F6]/15 transition"
              />
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-1">
              <label className="text-[0.8rem] font-semibold text-[#1E293B]">
                Confirm password
              </label>

              <input
                type="password"
                name="user_confirm_password"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="px-4 py-3 rounded-xl border border-white/30 bg-white/40 text-[0.9rem] text-[#1E293B] outline-none focus:border-[#3B82F6]/40 focus:ring-4 focus:ring-[#3B82F6]/15 transition"
              />
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2 text-[0.75rem] text-[#64748B]">
              <input type="checkbox" className="accent-[#3B82F6] mt-[2px]" />
              <label>
                I agree to the{" "}
                <a href="#" className="text-[#3B82F6] font-semibold hover:underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="#" className="text-[#3B82F6] font-semibold hover:underline">
                  Privacy Policy
                </a>
              </label>
            </div>

            {/* Button */}
            <button
              type="submit"
              className="mt-2 py-4 rounded-full text-white font-semibold text-[0.95rem] bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-lg hover:scale-105 transition-all duration-300 active:scale-[0.98]"
            >
              Create account
            </button>

          </form>

          {/* Divider */}
          <div className="my-7 flex items-center text-[0.8rem] text-[#64748B] before:flex-1 before:h-[1px] before:bg-[#3B82F6]/20 after:flex-1 after:h-[1px] after:bg-[#3B82F6]/20">
            <span className="px-3">Already have an account?</span>
          </div>

          {/* Login Button */}
          <Link
            to="/login"
            className="block text-center py-3 rounded-full bg-white/25 border border-[#3B82F6]/40 text-[#3B82F6] font-semibold text-[0.9rem] hover:bg-white/40 hover:shadow-[0_0_18px_rgba(59,130,246,0.35)] transition"
          >
            Log in instead
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-7 text-[0.75rem] text-[#64748B] text-center">
          © 2026 team²ate. Built for builders, not spectators.
        </p>

      </motion.div>
    </div>
  );
}