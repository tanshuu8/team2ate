import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { UserPlus, MessageCircle, Eye, Star, Zap } from "lucide-react";
import { useAuth } from "./AuthContext";
import { useSocket } from "./SocketContext";
import { toast } from "react-hot-toast";

// Mock discover users removed — now fetched from backend API: GET /api/match/:userId
// Mock messages removed — now handled by Socket.IO in SocketContext + Messages.jsx

const initialActivities = [
  {
    id: 1,
    type: "view",
    icon: Eye,
    color: "bg-[#8B5CF6]/10 text-[#8B5CF6]",
    title: "5 people viewed your profile today",
    time: "1 hr ago",
  },
  {
    id: 2,
    type: "match",
    icon: Star,
    color: "bg-[#F59E0B]/10 text-[#F59E0B]",
    title: "New 95% match found — Nitya Reddy",
    time: "3 hrs ago",
  },
  {
    id: 3,
    type: "achievement",
    icon: Zap,
    color: "bg-[#8B5CF6]/10 text-[#8B5CF6]",
    title: "You unlocked the 'Early Adopter' badge!",
    time: "1 day ago",
  },
];

const initialNotifications = [];

const STORAGE_PROFILE_KEY = "team2ate_profile_data";


const loadProfile = () => {
  try {
    let profileData = {};
    const stored = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (stored) {
      profileData = JSON.parse(stored);
    }
    
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user && user.name && !profileData.name) profileData.name = user.name;
      if (user && user.email && !profileData.email) profileData.email = user.email;
    }

    if (profileData.name || profileData.email) {
      return {
        name: profileData.name || "",
        email: profileData.email || "",
        mobile: profileData.mobile || "",
        college: profileData.college || "",
        branch: profileData.branch || "",
        year: profileData.year || "",
        bio: profileData.bio || "Ready to build and connect! 🚀",
        domain: profileData.domain || profileData.focus || [],
        skills: profileData.skills || [],
        personalityQuestions: profileData.personalityQuestions || "",
        isOnboardingComplete: profileData.isOnboardingComplete || false,
      };
    }
  } catch (_) {}
  return {
    name: "",
    email: "",
    mobile: "",
    college: "",
    branch: "",
    year: "",
    bio: "Ready to build and connect! 🚀",
    domain: [],
    skills: [],
    personalityQuestions: "",
    isOnboardingComplete: false,
  };
};

const DashboardContext = createContext(null);

export const DashboardProvider = ({ children }) => {
  const [discoverUsers, setDiscoverUsers] = useState([]);
  const [isDiscoverLoading, setIsDiscoverLoading] = useState(true);
  const [connections, setConnections] = useState([]);
  const [isConnectionsLoading, setIsConnectionsLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [userProfile, setUserProfile] = useState(loadProfile);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  
  const [globalSearch, setGlobalSearch] = useState("");
  const [activities, setActivities] = useState(initialActivities);
  const [notifications, setNotifications] = useState(initialNotifications);

  const connectingLocks = useRef(new Set());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
    } catch (_) {}
  }, [userProfile]);

  const fetchNotifications = async () => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) return;
      const res = await fetch("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${tokenInner}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch actual user profile dynamically based on logged in user
  const { token: rawToken, user } = useAuth();
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;
    
    const handleNewNotification = (notif) => {
      setNotifications(prev => [notif, ...prev]);
      
      // Auto-refresh lists based on type
      if (notif.type === 'connection_request') fetchRequests();
      if (notif.type === 'connection_accepted') {
        fetchConnections();
        fetchRequests(); // To clear the accepted request
      }

      toast.success(notif.message, {
        icon: '🔔',
        style: {
          borderRadius: '16px',
          background: '#fff',
          color: '#1E293B',
          fontWeight: '600'
        },
      });
    };

    socket.on('new_notification', handleNewNotification);
    return () => socket.off('new_notification', handleNewNotification);
  }, [socket]);

  useEffect(() => {
    console.log("User:", user);
    console.log("Token:", rawToken);

    const fetchProfile = async () => {
      try {
        if (!user?._id || !rawToken) return;

        setIsProfileLoading(true);
        console.log("Fetching profile for:", user._id);

        const tokenClean = rawToken?.startsWith("Bearer ")
          ? rawToken.split(" ")[1]
          : rawToken;

        const res = await fetch(`http://localhost:5000/api/profile/${user._id}`, {
          headers: { Authorization: `Bearer ${tokenClean}` }
        });

        if (res.status === 401 || res.status === 403) {
          localStorage.clear();
          window.location.href = "/login";
          return;
        }

        const data = await res.json();
        console.log("Fetched profile:", data);

        if (data.success && data.profile) {
          const p = data.profile;

          setUserProfile(prev => ({
            ...prev,
            name: user.name || prev.name,
            email: user.email || prev.email,
            mobile: p.mobile || prev.mobile,
            college: p.college || prev.college,
            branch: p.branch || prev.branch,
            year: p.year || prev.year,
            bio: prev.bio || "Ready to build and connect! 🚀",
            domain: (p.domain && p.domain.length > 0) ? p.domain : prev.domain,
            skills: (p.skills && p.skills.length > 0) ? p.skills : prev.skills,
            personalityQuestions: p.personalityQuestions || prev.personalityQuestions || "",
            isOnboardingComplete: p.isOnboardingComplete || false,
          }));
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
      } finally {
        setIsProfileLoading(false);
      }
    };

    if (user && rawToken) {
      fetchProfile();
    } else {
      setIsProfileLoading(false);
    }
  // Fast string comparisons instead of JSON object passing to avoid React infinite loop re-renders
  }, [user?._id, rawToken]);

  // ─── Fetch real matches from backend ────────────────────────────────────────
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        if (!user?._id || !rawToken) {
          setIsDiscoverLoading(false);
          return;
        }

        setIsDiscoverLoading(true);
        console.log("Fetching matches for:", user._id);

        // Strip double-prefix if rawToken already contains "Bearer "
        const tokenForMatch = rawToken?.startsWith("Bearer ")
          ? rawToken.split(" ")[1]
          : rawToken;

        const res = await fetch(`http://localhost:5000/api/match/${user._id}`, {
          headers: { Authorization: `Bearer ${tokenForMatch}` },
        });

        if (res.status === 401 || res.status === 403) {
          console.error("Match fetch unauthorized");
          setDiscoverUsers([]);
          return;
        }

        const data = await res.json();
        console.log("Fetched matches:", data);

        if (data.success && Array.isArray(data.matches)) {
          // Step 1: Build basic list from match scores
          const basicList = data.matches
            .filter(match => match.user && (match.user._id || match.user))
            .map((match) => ({
              id: match.user?._id || match.user,
              name: match.user?.name || "Unknown",
              year: match.profile?.year || "",
              college: match.profile?.college || "",
              branch: match.profile?.branch || "",
              skills: Array.isArray(match.profile?.skills) ? match.profile.skills : [],
              focus: Array.isArray(match.profile?.domain) ? match.profile.domain : [],
              match: Math.round(match.compatibilityScore || 0),
              aiMatch: match.aiMatch || false,
              aiScore: Math.round(match.aiScore || 0),
              aiReason: match.aiReason || ""
            }));

          // Use match data directly — no extra per-user API calls needed
          const connectedIds = connections
            ? connections.map(c => String(c.teammate?._id || c.teammate))
            : [];
          const cleanedUsers = basicList.map(u => ({
            ...u,
            isConnected: connectedIds.includes(String(u.id)),
          }));

          setDiscoverUsers(cleanedUsers);
        } else {
          console.error("Unexpected match response format:", data);
          setDiscoverUsers([]);
        }
      } catch (err) {
        console.error("Match fetch error:", err);
        setDiscoverUsers([]);
      } finally {
        setIsDiscoverLoading(false);
      }
    };

    if (user && rawToken) {
      fetchMatches();
    } else {
      setIsDiscoverLoading(false);
    }
  }, [user?._id, rawToken]);

  // ─── Fetch requests and connections ───────────────────────────────────────────
  const fetchRequests = async () => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) return;
      const res = await fetch("http://localhost:5000/api/connection/requests", {
        headers: { Authorization: `Bearer ${tokenInner}` }
      });
      const data = await res.json();
      if (data.success) {
        setRequests(data.requests);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchConnections = async () => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) return;
      const res = await fetch("http://localhost:5000/api/connection/my", {
        headers: { Authorization: `Bearer ${tokenInner}` }
      });
      const data = await res.json();
      if (data.success) {
        setConnections(data.connections || []);
        
        const connectedIds = (data.connections || []).map(c => c.teammate?._id || c.teammate);
        setDiscoverUsers(prev => prev.map(u => ({
          ...u,
          isConnected: connectedIds.includes(u.id)
        })));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsConnectionsLoading(false);
    }
  };

  const acceptRequest = async (requestId) => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) return;
      const res = await fetch(`http://localhost:5000/api/connection/accept/${requestId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${tokenInner}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchRequests();
        fetchConnections(); // syncs the connection page!
      }
    } catch (err) {
      console.error(err);
    }
  };

  const declineRequest = async (requestId) => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) return;
      const res = await fetch(`http://localhost:5000/api/connection/decline/${requestId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${tokenInner}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchRequests();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeConnection = async (connectionId, teammateId) => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) { console.error("No token"); return; }

      console.log("Removing connection:", connectionId, "teammate:", teammateId);

      const res = await fetch(`http://localhost:5000/api/connection/remove/${connectionId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokenInner}` }
      });

      console.log("Remove status:", res.status);

      if (res.ok) {
        // 1. Optimistically remove from connections list
        setConnections(prev => prev.filter(c => {
          const cId = c.connectionId || c._id;
          return String(cId) !== String(connectionId);
        }));

        // 2. Flip isConnected off in discoverUsers so they reappear in Discover
        setDiscoverUsers(prev => {
          const updated = prev.map(u =>
            String(u.id) === String(teammateId)
              ? { ...u, isConnected: false, isPending: false }
              : u
          );
          // If user wasn't in discoverUsers at all, we need to re-fetch
          const stillMissing = !prev.find(u => String(u.id) === String(teammateId));
          if (stillMissing) {
            // Trigger a full re-fetch of matches after a short delay
            setTimeout(() => { fetchConnections(); }, 300);
          }
          return updated;
        });

        // 3. Always re-sync connections from backend
        await fetchConnections();
      } else {
        const data = await res.json().catch(() => ({}));
        console.error("Remove failed:", data.message || res.status);
        // If endpoint doesn't exist yet (404), manually remove from UI anyway
        if (res.status === 404 && !res.url.includes("not found")) {
          setConnections(prev => prev.filter(c => {
            const cId = c.connectionId || c._id;
            return String(cId) !== String(connectionId);
          }));
          setDiscoverUsers(prev => prev.map(u =>
            String(u.id) === String(teammateId)
              ? { ...u, isConnected: false, isPending: false }
              : u
          ));
        }
      }
    } catch (err) {
      console.error("removeConnection error:", err);
    }
  };

  useEffect(() => {
    if (rawToken) {
      fetchRequests();
      fetchConnections();
      fetchNotifications();
    }
  }, [rawToken]);



  const updateUserProfile = useCallback((updates) => {
    setUserProfile(prev => ({ ...prev, ...updates }));
  }, []);

  const addActivity = useCallback((type, title) => {
    let icon = UserPlus;
    let color = "bg-[#3B82F6]/10 text-[#3B82F6]";
    if (type === "message") {
      icon = MessageCircle;
      color = "bg-[#22C55E]/10 text-[#22C55E]";
    } else if (type === "connect") {
      icon = Zap;
      color = "bg-[#22C55E]/10 text-[#22C55E]";
    }
    
    setActivities(prev => [{
      id: Date.now(),
      type,
      icon,
      color,
      title,
      time: "Just now"
    }, ...prev].slice(0, 10)); // Keep last 10
  }, []);

  const sendConnectionRequest = async (receiverId) => {
    try {
      const uId = String(user?._id);
      const rId = String(receiverId);
      if (uId === rId) return;

      const targetUser = discoverUsers.find(u => String(u.id) === rId);
      if (targetUser?.isPending || targetUser?.isConnected) return;

      const rawTokenInner = rawToken?.startsWith("Bearer ")
        ? rawToken.split(" ")[1]
        : rawToken;

      const res = await fetch(
        `http://localhost:5000/api/connection/send/${receiverId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${rawTokenInner}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok || data.success || data.message?.includes("already")) {
        setDiscoverUsers((prev) =>
          prev.map((u) => {
            if (String(u.id) === rId) {
              if (data.message?.toLowerCase().includes("connected")) {
                return { ...u, isConnected: true };
              }
              return { ...u, isPending: true };
            }
            return u;
          })
        );
        fetchConnections();
      }
    } catch (err) {
      console.error("Connection error:", err);
    }
  };

  const markNotificationsRead = useCallback(async () => {
    try {
      const tokenInner = rawToken?.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      if (!tokenInner) return;
      await fetch("http://localhost:5000/api/notifications/mark-read", {
        method: "PUT",
        headers: { Authorization: `Bearer ${tokenInner}` }
      });
      setNotifications(curr => curr.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  }, [rawToken]);

  const resetDashboardState = useCallback(() => {
    localStorage.removeItem(STORAGE_PROFILE_KEY);
    
    setDiscoverUsers([]);
    setConnections([]);
    setUserProfile({
      name: "", email: "", mobile: "", college: "", branch: "", year: "", bio: "Ready to build and connect! 🚀", domain: [], skills: [], personalityQuestions: "", isOnboardingComplete: false
    });
    setActivities(initialActivities);
    setNotifications(initialNotifications);
  }, []);

  return (
    <DashboardContext.Provider value={{
      userProfile,
      updateUserProfile,
      isProfileLoading,
      isDiscoverLoading,
      isConnectionsLoading,
      discoverUsers,
      connections,
      requests,
      activities,
      globalSearch,
      setGlobalSearch,
      notifications,
      markNotificationsRead,
      sendConnectionRequest,
      acceptRequest,
      declineRequest,
      removeConnection,
      resetDashboardState,
      setConnections,
      fetchNotifications
    }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => React.useContext(DashboardContext);
