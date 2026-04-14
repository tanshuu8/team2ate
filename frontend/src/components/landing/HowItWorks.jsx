 
import React from 'react';

const steps = [
  {
    id: "01",
    title: "Choose Your Goal",
    desc: "Pick what you actually want to work on — hackathons, DSA, or Projects."
  },
  {
    id: "02",
    title: "Answer a Few Questions",
    desc: "Share your skills, availability, and seriousness level. No long forms."
  },
  {
    id: "03",
    title: "Get Matched",
    desc: "We suggest people with similar goals — not random strangers."
  },
  {
    id: "04",
    title: "Build Together",
    desc: "Work consistently, stay accountable, and grow with the right team."
  }
];

export default function HowItWorks() {
  return (
    <section id="how" className="py-12 px-6 md:px-16 text-center bg-transparent">
      <h2 className="text-[2.3rem] font-extrabold text-[#1E293B] mb-4">
        From Solo to Strong Teams - User flow
      </h2>
      <p className="text-[1.05rem] text-[#64748B] mb-16 max-w-2xl mx-auto">
        A simple, structured way to find people who actually in the state of similar mindset.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 max-w-[1100px] mx-auto">
        {steps.map((step) => (
          <div 
            key={step.id}
            className="group relative p-10 text-left rounded-3xl 
                       bg-white/25 backdrop-blur-2xl border border-white/20 ring-1 ring-white/10
                       shadow-xl
                       transition-all duration-[450ms] ease-smooth hover:-translate-y-2 hover:scale-[1.02]
                       hover:shadow-2xl
                       overflow-hidden perspective-1000"
          >
            {/* ✨ Liquid glass sheen effect */}
            <div className="absolute inset-0 pointer-events-none opacity-0 -translate-x-[60%] 
                            group-hover:opacity-100 group-hover:translate-x-[60%] 
                            transition-all duration-700 ease-in-out
                            bg-gradient-to-r from-transparent via-[#3B82F6]/20 to-transparent" />

            <span className="inline-block text-[0.8rem] font-bold tracking-widest text-[#3B82F6] mb-5 
                             transition-transform duration-300 group-hover:-translate-y-[3px] group-hover:scale-115">
              {step.id}
            </span>
            
            <h3 className="text-xl font-bold text-[#1E293B] mb-3">{step.title}</h3>
            <p className="text-[0.95rem] leading-relaxed text-[#64748B]">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}