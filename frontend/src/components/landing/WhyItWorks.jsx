import React from 'react';

const reasons = [
  {
    title: "Like-Minded Matching",
    desc: "Get matched with people who are working toward the same outcomes — not just similar interests."
  },
  {
    title: "Niche-Focused Communities",
    desc: "Whether it’s hackathons, placements, or projects, every space is built around a clear purpose."
  },
  {
    title: "Built for Commitment",
    desc: "Team²ate is designed for people who value consistency, collaboration, and long-term growth."
  }
];

export default function WhyItWorks() {
  return (
    <section id="about" className="py-16 px-6 md:px-16 text-center bg-transparent">
      <h2 className="text-[2.3rem] font-extrabold text-[#1E293B] mb-4">
        Why team²ate Works
      </h2>
      <p className="text-[1.05rem] text-[#64748B] mb-16 max-w-2xl mx-auto">
        A focused platform built to connect people with the same mindset, goals, and intent.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-[1000px] mx-auto">
        {reasons.map((reason, index) => (
          <div 
            key={index}
            className="p-10 text-left rounded-3xl 
                       bg-white/25 backdrop-blur-2xl border border-white/20 ring-1 ring-white/10
                       shadow-xl
                       transition-all duration-300 ease-smooth
                       hover:-translate-y-2 hover:shadow-2xl hover:scale-[1.02]"
          >
            <h3 className="text-[1.3rem] font-bold text-[#1E293B] mb-3">
              {reason.title}
            </h3>
            <p className="text-[0.95rem] leading-relaxed text-[#64748B]">
              {reason.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}