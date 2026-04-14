 
import React from 'react';
import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section className="relative py-24 px-6 flex justify-center overflow-hidden">
      {/* Soft animated blue light background */}
      <div className="absolute inset-[-20%] z-0 pointer-events-none animate-[pulse_14s_ease-in-out_infinite_alternate]">
        <div className="absolute top-[40%] left-[30%] w-[500px] h-[500px] rounded-full bg-[#3B82F6]/10 blur-[120px]" />
        <div className="absolute top-[60%] left-[70%] w-[500px] h-[500px] rounded-full bg-[#60A5FA]/10 blur-[120px]" />
      </div>

      {/* CTA Glass Card */}
      <div className="relative z-10 max-w-[900px] w-full p-12 md:p-20 text-center
                      bg-white/25 backdrop-blur-2xl rounded-3xl
                      border border-white/20 shadow-xl ring-1 ring-white/10
                      transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02]">
        
        <h2 className="text-4xl md:text-[2.8rem] font-extrabold tracking-tight text-[#1E293B] mb-4 leading-tight">
          Stop searching. <span className="text-[#3B82F6]">Start building.</span>
        </h2>

        <p className="text-lg text-[#64748B] mb-10 max-w-xl mx-auto">
          Find teammates who share your goals in hackathons, DSA practice, and projects.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <Link to="/signup" className="px-9 py-3.5 rounded-full text-white font-bold text-[0.95rem]
                             bg-gradient-to-br from-[#3B82F6] to-[#60A5FA]
                             shadow-[0_4px_12px_rgba(59,130,246,0.3)]
                             hover:-translate-y-0.5 hover:shadow-xl hover:scale-105
                             transition-all duration-300 no-underline inline-block">
            Get Started
          </Link>

          <a href="#how" 
             className="px-9 py-3.5 rounded-full font-bold text-[0.95rem] text-[#3B82F6] no-underline
                        bg-white/40 border border-[#3B82F6]/40
                        hover:bg-white/60 hover:shadow-[0_0_18px_rgba(59,130,246,0.35)] hover:scale-105
                        transition-all duration-300 text-center">
            See how it works
          </a>
        </div>
      </div>
    </section>
  );
}