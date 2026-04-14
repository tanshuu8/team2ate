import { useLocation, useNavigate, useOutlet } from "react-router-dom";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import { useDashboard } from "../context/DashboardContext";

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet(); // Fix for AnimatePresence tearing issue
  const { isProfileLoading, userProfile } = useDashboard();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
    }
  }, [navigate]);
  
  // Show loading only if strictly loading from backend AND no loaded structural data properties exist yet.
  if (isProfileLoading && (!userProfile || !userProfile.college)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex items-center justify-center">
         <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-10 h-10 border-4 border-white/30 border-t-[#3B82F6] rounded-full"
          />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 lg:ml-0 min-h-screen overflow-y-auto">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Topbar />

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;