import { useRef } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const navRef = useRef(null);
  const btnRef = useRef(null);

  const handleNavMove = (e) => {
    const nav = navRef.current;
    if (!nav) return;
    const rect = nav.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    nav.style.setProperty("--x", `${x}%`);
    nav.style.setProperty("--y", `${y}%`);
    nav.style.transform = "translateX(-50%) scale(1.01)";
  };

  const handleNavLeave = () => {
    const nav = navRef.current;
    if (!nav) return;
    nav.style.setProperty("--x", "50%");
    nav.style.setProperty("--y", "50%");
    nav.style.transform = "translateX(-50%) scale(1)";
  };

  const handleBtnMove = (e) => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
  };

  const handleBtnLeave = () => {
    const btn = btnRef.current;
    if (!btn) return;
    btn.style.transform = "translate(0,0)";
  };

  return (
    <nav
      ref={navRef}
      className="navbar bg-white/25 backdrop-blur-2xl border-b border-white/20 fixed w-full z-50 top-0 transition-all"
      onMouseMove={handleNavMove}
      onMouseLeave={handleNavLeave}
    >
      <Link to="/" className="flex items-center no-underline">
        <span className="logo text-[#1E293B] font-black text-xl">
          team<span className="logo-sq text-[#3B82F6]">²</span>ate
        </span>
      </Link>

      <div className="nav-right">
        <a href="#how-it-works" className="nav-link text-[#64748B] hover:text-[#3B82F6] font-semibold transition-colors">How it works</a>
        <a href="#categories" className="nav-link text-[#64748B] hover:text-[#3B82F6] font-semibold transition-colors">Categories</a>
        <a href="#about" className="nav-link text-[#64748B] hover:text-[#3B82F6] font-semibold transition-colors">About</a>
        <Link to="/login" className="nav-link text-[#64748B] hover:text-[#3B82F6] font-semibold transition-colors">Login</Link>
        <Link
          to="/signup"
          ref={btnRef}
          className="cta-btn magnetic no-underline px-6 py-2.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white font-bold shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-lg hover:scale-105 transition-all"
          onMouseMove={handleBtnMove}
          onMouseLeave={handleBtnLeave}
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
}