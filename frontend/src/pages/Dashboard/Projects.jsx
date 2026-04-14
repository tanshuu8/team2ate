import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Rocket, Users, Target, BookOpen, Code2, CheckCircle2, ChevronRight, X, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import ProjectChatModal from "../../components/dashboard/ProjectChatModal";
import ApplicationsModal from "../../components/dashboard/ApplicationsModal";

import API_BASE from '../../config/api';
const PREDEFINED_DOMAINS = ["Hackathon", "DSA", "Startups", "Web Dev", "AI/ML", "App Dev", "Cybersecurity", "UI/UX", "Open Source"];

const Projects = () => {
  const { token, user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [applicationsProject, setApplicationsProject] = useState(null);
  const [chatProject, setChatProject] = useState(null);
  const [viewProfileUser, setViewProfileUser] = useState(null);

  // Forms
  const [createForm, setCreateForm] = useState({ title: "", description: "", skillsNeeded: "", domain: "", teamSize: 4 });
  const [applyMessage, setApplyMessage] = useState("");

  const fetchProjects = async () => {
    try {
      if (!token) return;
      const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      const res = await fetch(`${API_BASE}/api/projects`, {
        headers: { Authorization: `Bearer ${rawToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [token]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      
      const payload = {
        title: createForm.title,
        description: createForm.description,
        skillsNeeded: createForm.skillsNeeded.split(",").map(s => s.trim()).filter(Boolean),
        domain: Array.isArray(createForm.domain) ? createForm.domain : [],
        teamSize: parseInt(createForm.teamSize) || 4
      };

      const res = await fetch(`${API_BASE}/api/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${rawToken}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("Project idea posted!");
        setShowCreateModal(false);
        setCreateForm({ title: "", description: "", skillsNeeded: "", domain: [], teamSize: 4 });
        fetchProjects();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to create project");
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedProject) return;
    try {
      const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      const res = await fetch(`${API_BASE}/api/projects/apply/${selectedProject._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${rawToken}` },
        body: JSON.stringify({ message: applyMessage })
      });
      const data = await res.json();
      
      if (data.success) {
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white/90 backdrop-blur-xl shadow-xl rounded-2xl p-4 flex gap-3 border border-emerald-100`}>
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
              <Rocket size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Application Sent!</p>
              <p className="text-xs text-slate-500 mt-0.5">The founder will review your profile.</p>
            </div>
          </div>
        ));
        setShowApplyModal(false);
        setApplyMessage("");
        fetchProjects();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to apply");
    }
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8 pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-3">
            <Rocket size={14} /> Hacker Hub
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
            Projects & Teams
          </motion.h1>
          <p className="text-sm font-medium text-[#64748B] mt-2 max-w-lg leading-relaxed">
            Discover brilliant ideas, find missing puzzle pieces for your team, or pitch your own moonshot.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search ideas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/40 backdrop-blur-xl border border-white/40 shadow-sm text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-medium"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all shrink-0"
          >
            <Plus size={18} /> <span className="hidden sm:inline">Post Idea</span>
          </motion.button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white/30 backdrop-blur-3xl border border-white/30 rounded-[32px] p-12 text-center shadow-xl ring-1 ring-black/5 mt-10">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-blue-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Target size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No projects found</h3>
          <p className="text-sm font-medium text-slate-500 max-w-md mx-auto mb-6">Either there are no open projects matching your search, or the hub is empty. Be the first to start something!</p>
          <button onClick={() => setShowCreateModal(true)} className="px-6 py-2.5 bg-indigo-50 text-indigo-600 font-bold rounded-xl hover:bg-indigo-100 transition-colors">
            Post an Idea
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              className="bg-white/40 backdrop-blur-2xl border border-white/50 rounded-3xl p-6 shadow-xl shadow-slate-200/20 ring-1 ring-white/60 flex flex-col group relative overflow-hidden"
            >
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br from-indigo-400/10 to-transparent rounded-full blur-3xl pointer-events-none group-hover:scale-150 transition-transform duration-700" />
              
              <div className="flex items-start justify-between gap-2 flex-wrap mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-500/30">
                    {project.title.substring(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors line-clamp-1">{project.title}</h3>
                    <p className="text-[12px] font-bold text-slate-500 mt-0.5 flex items-center gap-1">
                      <button 
                        onClick={() => setViewProfileUser(project.ownerId)} 
                        className="text-indigo-600 py-0.5 px-1.5 bg-indigo-50 rounded-md hover:bg-indigo-100 transition-colors"
                      >
                        {project.ownerId?.name || "Unknown"}
                      </button> 
                      • {new Date(project.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`shrink-0 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg border ${
                  (project.acceptedCount || 0) >= project.teamSize 
                    ? "bg-red-50 text-red-600 border-red-100" 
                    : "bg-emerald-50 text-emerald-600 border-emerald-100"
                }`}>
                  {(project.acceptedCount || 0) >= project.teamSize ? "Team Full" : project.status}
                </span>
              </div>

              <p className="text-sm text-slate-600 font-medium leading-relaxed mb-5 line-clamp-3 flex-1">
                {project.description}
              </p>

              <div className="space-y-4 mb-5">
                {project.domain.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      <BookOpen size={12} /> Domain
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {project.domain.map((d, i) => (
                        <span key={i} className="px-2 py-1 text-[11px] font-bold bg-indigo-50 text-indigo-600 rounded-md">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {project.skillsNeeded.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      <Code2 size={12} /> Missing Skills
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {project.skillsNeeded.map((s, i) => (
                        <span key={i} className="px-2 py-1 text-[11px] font-bold bg-white border border-slate-200 text-slate-500 rounded-md">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto pt-4 border-t border-slate-200/50 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Users size={14} className="text-indigo-400" /> {project.acceptedCount || 0}/{project.teamSize} registered
                </div>
                
                {project.isOwner ? (
                  <div className="flex gap-2">
                     <button 
                       onClick={() => setApplicationsProject(project)}
                       className="relative px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-1 shadow-sm"
                     >
                       Applications
                       {project.pendingCount > 0 && (
                         <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                           {project.pendingCount}
                         </span>
                       )}
                     </button>
                     <button 
                        onClick={() => setChatProject(project)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-md transition-all flex items-center gap-1"
                     >
                       Group Chat
                     </button>
                  </div>
                ) : project.isAccepted ? (
                  <button 
                     onClick={() => setChatProject(project)}
                     className="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-md transition-all flex items-center gap-1"
                  >
                    Open Group Chat
                  </button>
                ) : project.hasApplied ? (
                  <button disabled className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1">
                    <CheckCircle2 size={14} /> Applied
                  </button>
                ) : (
                  <button 
                    onClick={() => { setSelectedProject(project); setShowApplyModal(true); }}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 transition-all flex items-center gap-1"
                  >
                    Apply <ChevronRight size={14} />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCreateModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative w-full max-w-xl bg-white/80 backdrop-blur-2xl rounded-[32px] shadow-2xl p-6 sm:p-8 border border-white overflow-hidden max-h-[90vh] overflow-y-auto">
              <button onClick={() => setShowCreateModal(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition">
                <X size={20} />
              </button>
              
              <div className="mb-6">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
                  <Rocket size={24} />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-800">Pitch Your Idea</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">Share your vision and gather a team of passionate developers.</p>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">Project Name</label>
                  <input required value={createForm.title} onChange={e => setCreateForm({...createForm, title: e.target.value})} placeholder="e.g. Next-Gen AI Matching App" className="w-full px-4 py-3 rounded-xl bg-white/50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">Description (The Hook)</label>
                  <textarea required value={createForm.description} onChange={e => setCreateForm({...createForm, description: e.target.value})} placeholder="What are you building? Why should people join?" rows={3} className="w-full px-4 py-3 rounded-xl bg-white/50 border border-slate-200 text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">Target Domains</label>
                    <div className="flex flex-wrap gap-2">
                       {PREDEFINED_DOMAINS.map(d => {
                           const isSelected = (createForm.domain || []).includes(d);
                           return (
                               <button 
                                  type="button"
                                  key={d} 
                                  onClick={() => {
                                      const current = createForm.domain || [];
                                      if (isSelected) setCreateForm({...createForm, domain: current.filter(x => x !== d)});
                                      else setCreateForm({...createForm, domain: [...current, d]});
                                  }}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'}`}
                               >
                                   {d}
                               </button>
                           )
                       })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">Missing Skills</label>
                    <input value={createForm.skillsNeeded} onChange={e => setCreateForm({...createForm, skillsNeeded: e.target.value})} placeholder="e.g. Figma, React, Go" className="w-full px-4 py-3 rounded-xl bg-white/50 border border-slate-200 text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 pl-1">Team Size</label>
                  <input type="number" min="2" max="10" value={createForm.teamSize} onChange={e => setCreateForm({...createForm, teamSize: e.target.value})} className="w-full sm:w-1/3 px-4 py-3 rounded-xl bg-white/50 border border-slate-200 text-sm font-medium focus:outline-none focus:border-indigo-500 transition-colors" />
                </div>

                <div className="pt-4">
                  <button type="submit" className="w-full py-3.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-sm shadow-lg transition-all">
                    Post
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* APPLY MODAL */}
      <AnimatePresence>
        {showApplyModal && selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowApplyModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl rounded-[32px] shadow-2xl p-6 border border-white">
              <div className="mb-5 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-500 text-white rounded-2xl flex items-center justify-center font-extrabold text-2xl mx-auto mb-3 shadow-lg">
                  {selectedProject.title.substring(0, 1)}
                </div>
                <h3 className="text-xl font-bold text-slate-800">Join {selectedProject.title}</h3>
                <p className="text-xs font-semibold text-slate-500 mt-1">Pitch yourself directly to {selectedProject.ownerId?.name}</p>
              </div>

              <form onSubmit={handleApplySubmit}>
                <textarea required value={applyMessage} onChange={e => setApplyMessage(e.target.value)} placeholder="Hey! I saw you need a React dev. I've built 3 web apps and I love this domain..." rows={4} className="w-full px-4 py-3 rounded-xl bg-white/50 border border-slate-200 text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none mb-4" />
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowApplyModal(false)} className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2">
                    Send Pitch <Rocket size={16} />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CHAT MODAL */}
      <AnimatePresence>
        {chatProject && (
           <ProjectChatModal project={chatProject} onClose={() => setChatProject(null)} />
        )}
      </AnimatePresence>

      {/* PROFILE VIEW MODAL */}
      <AnimatePresence>
        {viewProfileUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setViewProfileUser(null)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative w-full max-w-sm bg-white/95 backdrop-blur-2xl rounded-[32px] shadow-2xl p-8 border border-white text-center">
              <button onClick={() => setViewProfileUser(null)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition">
                <X size={20} />
              </button>
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-extrabold text-4xl mx-auto mb-4 shadow-inner">
                {viewProfileUser.name?.substring(0, 1) || "U"}
              </div>
              <h3 className="text-2xl font-black text-slate-800">{viewProfileUser.name}</h3>
              <p className="text-sm font-semibold text-slate-500 mt-1">{viewProfileUser.college || "University"}</p>
              
              <div className="mt-6 flex justify-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 py-3 rounded-2xl mx-auto border border-slate-100">
                 <div className="px-3 border-r border-slate-200">
                    <span className="block text-slate-400 text-[10px] uppercase">Year</span>
                    {viewProfileUser.year || "N/A"}
                 </div>
                 <div className="px-3">
                    <span className="block text-slate-400 text-[10px] uppercase">Branch</span>
                    {viewProfileUser.branch || "N/A"}
                 </div>
              </div>

              {viewProfileUser.skills && viewProfileUser.skills.length > 0 && (
                <div className="mt-6 text-left">
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3">Skills</h4>
                  <div className="flex flex-wrap gap-2 justify-center">
                     {viewProfileUser.skills.map((s, i) => (
                       <span key={i} className="px-3 py-1.5 text-[11px] font-bold bg-white text-slate-600 rounded-xl border border-slate-200 shadow-sm">
                         {s}
                       </span>
                     ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* APPLICATIONS MODAL */}
      <AnimatePresence>
        {applicationsProject && (
           <ApplicationsModal 
              project={applicationsProject} 
              onClose={() => setApplicationsProject(null)} 
              onViewProfile={setViewProfileUser} 
              onStatusUpdate={fetchProjects}
           />
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default Projects;
