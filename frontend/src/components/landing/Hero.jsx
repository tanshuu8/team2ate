import { useRef } from "react";
import { Link } from "react-router-dom";

export default function Hero() {
  const heroRef = useRef(null);

  // Your exact Liquid cursor light effect logic
  const handleHeroMove = (e) => {
    const hero = heroRef.current;
    if (!hero) return;

    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    hero.style.setProperty("--hx", `${x}%`);
    hero.style.setProperty("--hy", `${y}%`);
  };

  const handleHeroLeave = () => {
    const hero = heroRef.current;
    if (!hero) return;

    hero.style.setProperty("--hx", "50%");
    hero.style.setProperty("--hy", "50%");
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      onMouseMove={handleHeroMove}
      onMouseLeave={handleHeroLeave}
      className="min-h-screen pt-32 flex items-center justify-center px-6 transition-all duration-300"
      style={{
        background: `radial-gradient(circle at var(--hx, 50%) var(--hy, 50%), rgba(59, 130, 246, 0.12), transparent 65%)`
      }}
    >
      {/* hero-glass */}
      <div className="max-w-[1100px] w-[90%] px-8 md:px-[5.5rem] py-12 md:py-[3.2rem] text-center
                      bg-white/25 backdrop-blur-2xl rounded-3xl border border-white/20 ring-1 ring-white/10
                      shadow-xl hover:shadow-2xl hover:-translate-y-[6px] hover:scale-[1.02]
                      transition-all duration-300 relative">
        
        {/* hero-title */}
        <h1 className="text-[2.5rem] md:text-[3.2rem] font-extrabold tracking-tight text-[#1E293B] mb-6 leading-tight">
          You didn’t quit. <br />
          <span className="text-[#3B82F6]">Your circle did.</span>
        </h1>

        {/* hero-subtitle */}
        <p className="text-[1.1rem] text-[#64748B] leading-[1.7] mb-[1.2rem] max-w-2xl mx-auto">
          You wanted to do Hackathons, practice DSA, build Projects —
          <br className="hidden md:block" />
          but your friends weren’t interested.
        </p>

        {/* hero-solution */}
        <p className="text-[1.05rem] text-[#1E293B] mb-10">
          <strong className="font-bold text-[#1E293B]">team²ate</strong> helps you find people who actually want the same things.
        </p>

        {/* hero-actions */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-10">
          {/* hero-primary */}
          <Link to="/signup" className="px-[1.8rem] py-[0.75rem] rounded-full text-white text-[0.9rem] font-semibold
                             bg-gradient-to-br from-[#3B82F6] to-[#60A5FA]
                             shadow-[0_12px_30px_rgba(59,130,246,0.35),inset_0_1px_0_rgba(255,255,255,0.4)]
                             hover:-translate-y-[2px] hover:shadow-[0_18px_40px_rgba(59,130,246,0.45)] hover:scale-105
                             transition-all duration-300 active:scale-95 flex items-center justify-center no-underline">
            Get Started
          </Link>

          {/* hero-secondary */}
          <a href="#how" className="group relative text-[0.95rem] font-semibold text-[#1E293B] no-underline py-2">
            How it works →
            <span className="absolute left-0 -bottom-[2px] w-full h-[2px] bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
          </a>
        </div>
      </div>
    </section>
  );
}