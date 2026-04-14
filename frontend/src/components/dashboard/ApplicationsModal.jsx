import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Check, XCircle, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-hot-toast";

import API_BASE from '../../config/api';
const ApplicationsModal = ({ project, onClose, onViewProfile, onStatusUpdate }) => {
  const { token } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
        const res = await fetch(`${API_BASE}/api/projects/${project._id}/applications`, {
          headers: { Authorization: `Bearer ${rawToken}` }
        });
        const data = await res.json();
        if (data.success) {
          setApps(data.applications);
        }
      } catch (err) {
        console.error("Failed to fetch applications", err);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [project._id, token]);

  const handleStatusUpdate = async (appId, status) => {
    try {
      const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      const res = await fetch(`${API_BASE}/api/projects/applications/${appId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${rawToken}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Application ${status}`);
        setApps(prev => prev.map(a => a._id === appId ? { ...a, status } : a));
        onStatusUpdate(); // triggers fetchProjects in parent to calculate acceptedCount
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const remainingSpots = project.teamSize - (project.acceptedCount || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 md:p-8 flex flex-col max-h-[85vh]">
        
        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition">
          <X size={20} />
        </button>

        <h3 className="text-2xl font-black text-slate-800 mb-1">Applications for {project.title}</h3>
        <p className="text-sm font-semibold text-slate-500 mb-6">
           <span className={`px-2 py-0.5 rounded text-xs ml-0 ${remainingSpots > 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
             {remainingSpots > 0 ? `${remainingSpots} spots remaining` : "Filled"}
           </span>
        </p>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {loading ? (
            <div className="flex justify-center p-8"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>
          ) : apps.length === 0 ? (
            <p className="text-center text-slate-500 p-8 font-medium">No applications pending.</p>
          ) : (
            apps.map(app => {
               const isPending = app.status === "pending";
               return (
                 <div key={app._id} className="border border-slate-200 rounded-2xl p-5 hover:border-indigo-200 transition-colors bg-slate-50/50">
                    <div className="flex justify-between items-start mb-3">
                       <button onClick={() => onViewProfile(app.applicantId)} className="flex items-center gap-3 hover:opacity-80 transition cursor-pointer text-left">
                          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center font-bold text-indigo-600 shrink-0">
                            {app.applicantId?.name?.substring(0, 1)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{app.applicantId?.name}</p>
                            <p className="text-[11px] font-semibold text-slate-500">{app.applicantId?.skills?.slice(0, 3).join(", ") || "No specific skills listed"}</p>
                          </div>
                       </button>
                       <span className={`text-[10px] uppercase font-black tracking-wider px-2 py-1 rounded-md ${
                          app.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                          app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-amber-100 text-amber-700'
                       }`}>
                          {app.status}
                       </span>
                    </div>
                    <p className="text-sm text-slate-600 bg-white p-3 border border-slate-100 rounded-xl leading-relaxed mb-4">
                      "{app.message}"
                    </p>
                    
                    {isPending && (
                       <div className="flex gap-2 justify-end">
                           <button 
                             onClick={() => handleStatusUpdate(app._id, 'rejected')}
                             className="px-4 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-1 transition"
                           >
                              <XCircle size={14} /> Decline
                           </button>
                           <button 
                             onClick={() => handleStatusUpdate(app._id, 'accepted')}
                             disabled={remainingSpots <= 0}
                             className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1 transition disabled:opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed"
                           >
                              <Check size={14} /> Accept
                           </button>
                       </div>
                    )}
                 </div>
               )
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ApplicationsModal;
