import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full py-10 px-6 bg-transparent">
      {/* Tightened Pill Container */}
      <div className="max-w-[1100px] mx-auto bg-white/25 backdrop-blur-2xl rounded-[45px] border border-white/20 shadow-xl ring-1 ring-white/10 px-10 py-12 md:px-16">
        
        <div className="flex flex-col lg:flex-row justify-between items-start gap-12">
          
          {/* Brand Section */}
          <div className="flex flex-col gap-4 max-w-[280px]">
            <h3 className="text-xl font-black tracking-tighter text-[#1E293B]">
              team<span className="text-[#3B82F6]">²</span>ate
            </h3>
            <p className="text-[#64748B] leading-relaxed text-sm">
              Building stronger student collaborations for hackathons, DSA practice, and projects.
            </p>
          </div>

          {/* Links Grid - Tightened spacing */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-12 gap-y-8 lg:gap-x-20">
            
            <div className="flex flex-col gap-4">
              <h4 className="text-[#1E293B] font-bold text-base">Product</h4>
              <nav className="flex flex-col gap-2">
                <a href="#how" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">How it works</a>
                <a href="#categories" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">Categories</a>
                <a href="#about" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">About</a>
              </nav>
            </div>

            <div className="flex flex-col gap-4">
              <h4 className="text-[#1E293B] font-bold text-base">Account</h4>
              <nav className="flex flex-col gap-2">
                <a href="/login" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">Login</a>
                <a href="/signup" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">Sign up</a>
              </nav>
            </div>

            <div className="flex flex-col gap-4">
              <h4 className="text-[#1E293B] font-bold text-base">Legal</h4>
              <nav className="flex flex-col gap-2">
                <a href="#" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">Privacy</a>
                <a href="#" className="text-[#64748B] hover:text-[#3B82F6] transition-all text-sm no-underline">Terms</a>
              </nav>
            </div>

          </div>
        </div>

        {/* Copyright Section - Lowered the top margin */}
        <div className="mt-12 pt-8 border-t border-white/20 text-center">
          <p className="text-[#64748B] text-[0.85rem]">
            © {new Date().getFullYear()} Team²ate. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}