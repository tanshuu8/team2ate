import { useState, useRef, useEffect } from "react";

const data = [
  {
    id: "hackathon",
    
    title: "Hackathons",
    subtitle: "Build fast. Compete together.",
    points: [
      "Find designers, devs, AI builders",
      "Same college / branch",
      "24–48 hour build & ship",
    ],
  },
  {
    id: "dsa",
   
    title: "DSA Practice",
    subtitle: "Consistency beats motivation.",
    points: ["Same language", "Placement focused", "Daily practice"],
  },
  {
    id: "projects",
    
    title: "Projects",
    subtitle: "Ideas need the right people.",
    points: [
      "Academic project teammates",
      "Open source collaboration",
      "Startup & side projects",
    ],
  },
];

export default function Categories() {
  const [active, setActive] = useState(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sectionRef.current && !sectionRef.current.contains(e.target))
        setActive(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <section
      id="categories"
      ref={sectionRef}
      className="relative py-16 px-6 text-center overflow-hidden bg-transparent"
    >

      {/* BLUE ATMOSPHERE */}
      <div className="absolute inset-[-30%] pointer-events-none z-0">
        <div className="absolute top-[10%] left-[20%] w-[450px] h-[450px] bg-[#3B82F6]/20 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[20%] w-[450px] h-[450px] bg-[#60A5FA]/20 blur-[120px] rounded-full animate-pulse"></div>
      </div>

      {/* TITLE */}
      <h2 className="relative z-10 text-3xl md:text-4xl font-extrabold mb-12 text-[#1E293B] tracking-tight">
        What do you want to work on?
      </h2>

      {/* CARDS */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[900px] mx-auto">

        {data.map((item) => {
          const isActive = active === item.id;

          return (
            <div
              key={item.id}
              onClick={() => setActive(isActive ? null : item.id)}
              className={`
              relative p-7 rounded-2xl text-left cursor-pointer
              bg-white/25 backdrop-blur-2xl border border-white/20 ring-1 ring-white/10
              transition-all duration-300

              ${
                isActive
                  ? "shadow-xl scale-[1.03] border-[#3B82F6]"
                  : "hover:shadow-lg hover:scale-[1.02]"
              }
            `}
            >

              {/* CARD BLUE GLOW */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#3B82F6]/0 via-[#3B82F6]/0 to-[#3B82F6]/10 opacity-0 hover:opacity-100 transition duration-500"></div>

              {/* ICON */}
              <div className="text-2xl mb-3">{item.icon}</div>

              {/* TITLE */}
              <h3 className="text-xl font-bold text-[#1E293B] mb-1">
                {item.title}
              </h3>

              {/* SUBTITLE */}
              <p className="text-[#64748B] text-sm mb-4">
                {item.subtitle}
              </p>

              {/* EXPAND */}
              {isActive && (
                <ul className="space-y-2 border-t border-white/30 pt-4 animate-fadeIn">
                  {item.points.map((point, i) => (
                    <li
                      key={i}
                      className="text-sm text-[#1E293B] flex items-center gap-3"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]"></span>
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}

      </div>
    </section>
  );
}