import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useDashboard } from "../../context/DashboardContext";
import { useSocket } from "../../context/SocketContext";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Compass,
  Users,
  MessageCircle,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Rocket
} from "lucide-react";

const navItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Discover", path: "/dashboard/discover", icon: Compass },
  { name: "Projects", path: "/dashboard/projects", icon: Rocket },
  { name: "Connections", path: "/dashboard/connections", icon: Users },
  { name: "Messages", path: "/dashboard/messages", icon: MessageCircle },
  { name: "Profile", path: "/dashboard/profile", icon: User },
  { name: "Settings", path: "/dashboard/settings", icon: Settings },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userProfile, resetDashboardState } = useDashboard();
  const { totalUnreadCount } = useSocket();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    resetDashboardState();
    navigate("/", { replace: true });
    window.scrollTo(0, 0);
  };

  const isActive = (path) => {
    if (path === "/dashboard") return location.pathname === "/dashboard";
    return location.pathname.startsWith(path);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 pt-8 pb-6">
        <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
          <h1 className="text-xl font-extrabold tracking-tight text-[#1E293B] cursor-pointer hover:opacity-80 transition-opacity">
            team<span className="text-[#3B82F6]">²</span>ate
          </h1>
        </Link>
        <p className="text-[10px] text-[#64748B] mt-1 tracking-wider uppercase">
          Find Your Perfect Match
        </p>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-[#3B82F6]/20 to-transparent" />

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className="relative block"
            >
              {/* Active background */}
              {active && (
                <motion.div
                  layoutId="active-bg"
                  className="absolute inset-0 bg-gradient-to-r from-[#3B82F6]/10 to-[#60A5FA]/5 rounded-2xl border border-[#3B82F6]/15"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}

              <motion.div
                whileHover={{ x: active ? 0 : 4 }}
                whileTap={{ scale: 0.97 }}
                className={`relative flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-colors duration-200
                  ${active
                    ? "text-[#3B82F6]"
                    : "text-[#64748B] hover:text-[#1E293B]"
                  }
                `}
              >
                <Icon
                  size={20}
                  strokeWidth={active ? 2.2 : 1.8}
                  className={`transition-colors duration-200 ${
                    active ? "text-[#3B82F6]" : ""
                  }`}
                />
                <span>{item.name}</span>

                {/* Active dot OR Unread Badge */}
                {item.name === "Messages" && totalUnreadCount > 0 ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute right-3 px-1.5 h-5 rounded-full bg-red-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm"
                  >
                    {totalUnreadCount}
                  </motion.div>
                ) : active && (
                  <motion.div
                    layoutId="active-dot"
                    className="absolute right-3 w-1.5 h-1.5 rounded-full bg-[#3B82F6]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-[#3B82F6]/20 to-transparent" />

      {/* User section */}
      <div className="p-4 mx-2 mb-4">
        <div className="flex items-center gap-3 px-4 py-3 bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-xl ring-1 ring-white/10">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center text-white text-xs font-bold shadow-md">
            {(userProfile?.name && userProfile.name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase()) || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1E293B] truncate">{userProfile?.name || "Loading..."}</p>
            <p className="text-[10px] text-[#64748B]">{userProfile?.year || "-"} • {userProfile?.branch || "-"}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLogout}
            className="text-[#64748B] hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
          </motion.button>
        </div>
      </div>

      {/* Version */}
      <div className="px-6 pb-4 text-[10px] text-[#94A3B8]">
        Team2ate v1.0
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-5 left-5 z-50 w-10 h-10 bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-xl ring-1 ring-white/10 flex items-center justify-center text-[#1E293B]"
      >
        <Menu size={20} />
      </motion.button>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] min-h-screen flex-col bg-white/25 backdrop-blur-2xl border-r border-white/20 sticky top-0 max-h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.aside
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-[280px] bg-white/60 backdrop-blur-2xl border-r border-white/20 z-50 shadow-2xl"
            >
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setMobileOpen(false)}
                className="absolute top-5 right-4 w-8 h-8 rounded-lg bg-white/60 flex items-center justify-center text-[#64748B] hover:text-[#1E293B]"
              >
                <X size={16} />
              </motion.button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;