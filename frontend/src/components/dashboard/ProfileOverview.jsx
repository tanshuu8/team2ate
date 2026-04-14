import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Edit3, MapPin, BookOpen, Code2, Calendar, GraduationCap } from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";

const getInitials = (name) => {
  if (!name) return "U";
  return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
};

const ProfileOverview = () => {
  const { userProfile } = useDashboard();

  const user = {
    name: userProfile?.name || "User",
    year: userProfile?.year || "1st Year",
    branch: userProfile?.branch || "B.Tech",
    college: userProfile?.college || "University",
    domain: userProfile?.domain?.length ? userProfile.domain : (userProfile?.focus?.length ? userProfile.focus : ["Setup your goals"]),
    skills: userProfile?.skills?.length ? userProfile.skills : ["Add skills"],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 sm:p-8 shadow-xl ring-1 ring-white/10 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full blur-3xl -z-10 group-hover:scale-110 transition-transform duration-700" />
      
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
        {/* Avatar */}
        <motion.div
          whileHover={{ scale: 1.05, rotate: -2 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="relative shrink-0"
        >
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white flex items-center justify-center font-extrabold text-3xl shadow-lg border-4 border-white/40">
            {getInitials(user.name)}
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-white shadow-sm flex items-center justify-center">
            <span className="w-2 h-2 bg-green-100 rounded-full animate-pulse" />
          </div>
        </motion.div>

        <div className="flex-1 min-w-0 flex flex-col md:flex-row justify-between w-full h-full gap-6">
          <div className="flex-1">
            <div className="text-center md:text-left mb-5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-tight mb-1">{user.name}</h2>
              <p className="text-sm font-medium text-slate-500">Student Developer</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6 w-full">
              {/* College */}
              <div className="flex items-center justify-center md:justify-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-sm shrink-0">
                  <MapPin size={16} className="text-indigo-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">College</p>
                  <p className="text-[14px] font-semibold text-slate-700 truncate">{user.college}</p>
                </div>
              </div>
              
              {/* Branch */}
              <div className="flex items-center justify-center md:justify-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm shrink-0">
                  <GraduationCap size={16} className="text-blue-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Branch</p>
                  <p className="text-[14px] font-semibold text-slate-700 truncate">{user.branch}</p>
                </div>
              </div>

              {/* Year */}
              <div className="flex items-center justify-center md:justify-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100 shadow-sm shrink-0">
                  <Calendar size={16} className="text-emerald-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Academic Year</p>
                  <p className="text-[14px] font-semibold text-slate-700 truncate">{user.year}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5">
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-blue-500 uppercase tracking-wider shrink-0 mt-1">
                  <BookOpen size={14} /> Focus:
                </span>
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  {(user.domain || []).map((f, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 shadow-sm text-[11px] font-bold">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5">
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-indigo-500 uppercase tracking-wider shrink-0 mt-1">
                  <Code2 size={14} /> Skills:
                </span>
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  {user.skills.map((s, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm text-[11px] font-bold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center md:justify-end md:items-start shrink-0">
            <Link to="/dashboard/profile">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[14px] font-bold shadow-[0_6px_20px_rgba(59,130,246,0.3)] hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all"
              >
                <Edit3 size={15} />
                Edit Profile
              </motion.button>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileOverview;