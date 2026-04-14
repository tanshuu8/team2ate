import { motion } from "framer-motion";
import { Users, Percent, UserCheck, MessageCircle, Sparkles, Zap, Link as LinkIcon } from "lucide-react";
import { Link } from "react-router-dom";
import WelcomeCard from "../../components/dashboard/WelcomeCard";
import StatCard from "../../components/dashboard/StatCard";
import ProfileOverview from "../../components/dashboard/ProfileOverview";
import DiscoverPreview from "../../components/dashboard/DiscoverPreview";
import ConnectionsPreview from "../../components/dashboard/ConnectionsPreview";
import MessagesPreview from "../../components/dashboard/MessagesPreview";
import ActivityFeed from "../../components/dashboard/ActivityFeed";
import CircularProgress from "../../components/ui/CircularProgress";
import { useDashboard } from "../../context/DashboardContext";
import { useSocket } from "../../context/SocketContext";

const pageAnim = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const DashboardHome = () => {
  const { userProfile, connections, requests, discoverUsers, notifications } = useDashboard();
  const { totalUnreadCount, conversationsSummary } = useSocket();

  // ── Compute real stats ──────────────────────────────────────────────
  const connectionsCount = connections?.length || 0;
  const pendingRequestsCount = requests?.length || 0;
  const newMatchesCount = discoverUsers?.filter(u => !u.isConnected)?.length || 0;
  const unreadMessagesCount = totalUnreadCount || 0;
  const activeChatsCount = conversationsSummary ? Object.keys(conversationsSummary).length : 0;

  // Profile completion calculation
  const profileFields = [
    { label: "Basic Info", done: !!(userProfile?.name && userProfile?.college) },
    { label: "Skills & Interests", done: !!(userProfile?.skills?.length > 0 && userProfile?.domain?.length > 0) },
    { label: "Profile Photo", done: false }, // no avatar upload yet
    { label: "Bio", done: !!(userProfile?.bio && userProfile.bio !== "Ready to build and connect! 🚀") },
  ];
  const profileCompletion = Math.round((profileFields.filter(f => f.done).length / profileFields.length) * 100);

  // Match score: average of top 5 matches
  const topMatches = (discoverUsers || [])
    .filter(u => u.match)
    .sort((a, b) => b.match - a.match)
    .slice(0, 5);
  const matchScore = topMatches.length > 0
    ? Math.round(topMatches.reduce((sum, u) => sum + u.match, 0) / topMatches.length)
    : 0;

  // Quick actions with real counts
  const quickActions = [
    { label: "New Matches", count: newMatchesCount, icon: Sparkles, color: "from-[#3B82F6] to-[#60A5FA]", bg: "bg-[#3B82F6]/10", text: "text-[#3B82F6]", path: "/dashboard/discover" },
    { label: "Unread Messages", count: unreadMessagesCount, icon: MessageCircle, color: "from-[#8B5CF6] to-[#A78BFA]", bg: "bg-[#8B5CF6]/10", text: "text-[#8B5CF6]", path: "/dashboard/messages" },
    { label: "Pending Requests", count: pendingRequestsCount, icon: LinkIcon, color: "from-[#F59E0B] to-[#FBBF24]", bg: "bg-[#F59E0B]/10", text: "text-[#F59E0B]", path: "/dashboard/connections" },
  ];

  return (
    <motion.div variants={pageAnim} initial="hidden" animate="show" className="flex flex-col gap-6">
      {/* Welcome */}
      <WelcomeCard userName={userProfile?.name || "Loading..."} profileCompletion={profileCompletion} />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickActions.map((a, i) => {
          const Icon = a.icon;
          return (
            <Link key={i} to={a.path}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 cursor-pointer group flex items-center gap-4 hover:border-[#3B82F6]/25 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center shadow-lg`}>
                  <Icon size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#1E293B]">{a.count}</p>
                  <p className="text-xs text-[#64748B] font-medium">{a.label}</p>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Connections" value={connectionsCount} icon={Users} color="blue" delay={0.1} />
        <StatCard title="Match Score" value={matchScore} suffix="%" icon={Percent} color="green" delay={0.15} />
        <StatCard title="Profile Strength" value={profileCompletion} suffix="%" icon={UserCheck} color="purple" delay={0.2} />
        <StatCard title="Active Chats" value={activeChatsCount} icon={MessageCircle} color="amber" delay={0.25} />
      </div>

      {/* Feature Highlight: Match Strength */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl p-8 bg-white/25 backdrop-blur-2xl border border-white/20 shadow-xl ring-1 ring-white/10 flex flex-col md:flex-row items-center justify-between gap-8 h-full"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={16} className="text-[#3B82F6]" />
            <span className="text-[#64748B] text-xs font-bold tracking-wider uppercase">AI-Powered Insight</span>
          </div>
          <h2 className="text-3xl md:text-3xl font-extrabold text-[#1E293B] mb-3">Your Match Strength</h2>
          <p className="text-[#64748B] text-sm max-w-md leading-relaxed mb-6">
            Based on your skills, interests, and activity, our AI has calculated your teammate compatibility score. Complete your profile to improve it!
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard/discover">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] rounded-xl text-white text-[0.9rem] font-bold shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:shadow-lg transition-all">
                Find Matches →
              </motion.button>
            </Link>
            <Link to="/dashboard/profile">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-white/60 border border-[#3B82F6]/20 text-[#3B82F6] rounded-xl text-[0.9rem] font-bold shadow-sm hover:bg-white/80 transition-all">
                Boost Profile
              </motion.button>
            </Link>
          </div>
        </div>
        <div className="relative flex-shrink-0">
          <CircularProgress percentage={matchScore} size={150} strokeWidth={12} color="#3B82F6" trailColor="#E2E8F0" label="" showText={false}>
            <div className="text-center">
              <p className="text-[2.5rem] font-extrabold text-[#1E293B] leading-none">{matchScore}%</p>
              <p className="text-xs text-[#64748B] font-semibold mt-1">Match Score</p>
            </div>
          </CircularProgress>
        </div>
      </motion.div>

      {/* Profile Overview */}
      <ProfileOverview />

      {/* Discover Students - Full Width */}
      <DiscoverPreview />

      {/* Grid for Bottom Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ActivityFeed />
        <ConnectionsPreview />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="bg-white/25 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 shadow-xl ring-1 ring-white/10 flex flex-col h-full"
        >
          <div className="flex items-center justify-between mb-5 w-full">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#4ADE80] flex items-center justify-center shadow-md">
                <UserCheck size={16} className="text-white" />
              </div>
              <h3 className="font-bold text-[#1E293B] text-lg">Profile Status</h3>
            </div>
          </div>

          <div className="flex items-center justify-center flex-1 w-full flex-col">
            <CircularProgress percentage={profileCompletion} size={130} strokeWidth={12} color="#22C55E" />
            <div className="w-full space-y-2.5 mt-4">
              {profileFields.map((item, i) => (
                 <div key={i} className="flex items-center gap-2.5 text-sm">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${
                    item.done ? "bg-gradient-to-br from-[#22C55E] to-[#4ADE80] text-white" : "bg-[#F1F5F9] text-[#94A3B8]"
                  }`}>
                    {item.done ? "✓" : i + 1}
                  </div>
                  <span className={item.done ? "text-[#1E293B] font-medium" : "text-[#94A3B8]"}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Messages takes full width on its own row unless specifically constrained otherwise */}
        <div className="lg:col-span-3">
          <MessagesPreview />
        </div>
      </div>
    </motion.div>
  );
};

export default DashboardHome;
