import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { 
  Send, Paperclip, Smile, Search, ArrowLeft, MessageCircle, 
  Check, CheckCheck, Phone, Video, MoreVertical, Mic, ImageIcon
} from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";
import { useSocket } from "../../context/SocketContext";
import { useAuth } from "../../context/AuthContext";

import API_BASE from '../../config/api';
const Messages = () => {
  const location = useLocation();
  const { connections } = useDashboard();
  const { 
    socket, sendSocketMessage, emitTyping, emitStopTyping, markMessagesSeen, typingUsers, isOnline,
    conversationsSummary, setConversationsSummary, setTotalUnreadCount, setActiveChatId
  } = useSocket();
  const { user, token: rawToken } = useAuth();

  // Only show accepted (non-pending) connections
  const chatConnections = connections.filter(c => c.status !== "pending");

  const [selected, setSelected] = useState(null);
  const [input, setInput] = useState("");
  const [mobileChat, setMobileChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]); // messages for current conversation
  const [loadingMessages, setLoadingMessages] = useState(false);
  const endRef = useRef(null);

  // ── Auto-sort Connections By Latest Activity ──────────────────────────────
  const sortedConnections = React.useMemo(() => {
    return [...chatConnections].sort((a, b) => {
      const aId = a.teammate?._id || a.id;
      const bId = b.teammate?._id || b.id;
      const timeA = conversationsSummary[aId]?.timestamp || 0;
      const timeB = conversationsSummary[bId]?.timestamp || 0;
      return timeB - timeA; // Descending
    });
  }, [chatConnections, conversationsSummary]);

  // ── Sync Active Chat ID context ───────────────────────────────────────────
  useEffect(() => {
    const tId = selected ? (selected.teammate?._id || selected.id) : null;
    setActiveChatId(tId);
    return () => setActiveChatId(null);
  }, [selected, setActiveChatId]);

  // ── Auto-select from navigation state ─────────────────────────────────────
  useEffect(() => {
    if (location.state?.userId && chatConnections.length > 0) {
      const target = chatConnections.find(
        c => (c.teammate?._id || c.id) === location.state.userId
      );
      if (target) setSelected(target);
    }
  }, [location.state, chatConnections.length]);



  // ── Helper: teammate ID ───────────────────────────────────────────────────
  const getTeammateId = useCallback((conn) => {
    return conn?.teammate?._id || conn?.id || "";
  }, []);

  // ── Fetch messages for selected conversation ─────────────────────────────
  const fetchMessages = useCallback(async (teammateId) => {
    if (!teammateId || !rawToken) return;
    setLoadingMessages(true);
    try {
      const t = rawToken.startsWith("Bearer ") ? rawToken.split(" ")[1] : rawToken;
      const res = await fetch(`${API_BASE}/api/messages/${teammateId}`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  }, [rawToken]);

  // Load messages when selecting a conversation
  useEffect(() => {
    if (!selected) return;
    const tId = getTeammateId(selected);
    fetchMessages(tId);
    // Mark as seen
    markMessagesSeen(tId);
    
    // Clear unread globally
    setConversationsSummary(prev => {
      const conv = prev[tId];
      if (conv && conv.unreadCount > 0) {
        setTotalUnreadCount(count => Math.max(0, count - conv.unreadCount));
        return {
          ...prev,
          [tId]: { ...conv, unreadCount: 0 }
        };
      }
      return prev;
    });
  }, [selected, fetchMessages, getTeammateId, markMessagesSeen, setConversationsSummary, setTotalUnreadCount]);

  // ── Socket listeners ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const handleReceive = (msg) => {
      console.log("MESSAGES DASHBOARD TRIGGERED: receive_message", msg);
      const selectedTid = selected ? getTeammateId(selected) : null;

      // If this message is part of the active conversation, add to chat
      if (msg.senderId === selectedTid || msg.receiverId === selectedTid) {
        setChatMessages(prev => {
          if (prev.some(m => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
        if (msg.senderId === selectedTid) {
          markMessagesSeen(selectedTid);
        }
      }
    };

    const handleDelivered = ({ by }) => {
      setChatMessages(prev =>
        prev.map(m =>
          m.senderId === user?._id && m.receiverId === by && m.status === "sent"
            ? { ...m, status: "delivered" }
            : m
        )
      );
    };

    const handleSeen = ({ by }) => {
      setChatMessages(prev =>
        prev.map(m =>
          m.senderId === user?._id && m.receiverId === by && m.status !== "seen"
            ? { ...m, status: "seen" }
            : m
        )
      );
    };

    socket.on("receive_message", handleReceive);
    socket.on("messages_delivered", handleDelivered);
    socket.on("messages_seen", handleSeen);

    return () => {
      socket.off("receive_message", handleReceive);
      socket.off("messages_delivered", handleDelivered);
      socket.off("messages_seen", handleSeen);
    };
  }, [socket, selected, user?._id, getTeammateId, markMessagesSeen]);

  // ── Auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, typingUsers]);

  // ── Send message ──────────────────────────────────────────────────────────
  const send = async () => {
    if (!input.trim() || !selected) return;
    const text = input.trim();
    const tId = getTeammateId(selected);
    setInput("");
    emitStopTyping(tId);

    const tempMsg = {
      _id: "temp_" + Date.now(),
      senderId: user?._id,
      receiverId: tId,
      text,
      status: "sending",
      createdAt: new Date().toISOString(),
    };
    setChatMessages(prev => [...prev, tempMsg]);

    try {
      const savedMsg = await sendSocketMessage(tId, text);
      setChatMessages(prev =>
        prev.map(m => (m._id === tempMsg._id ? savedMsg : m))
      );
      setConversationsSummary(prev => ({
        ...prev,
        [tId]: {
          ...prev[tId],
          text,
          time: new Date().toISOString(),
          timestamp: Date.now(),
          unreadCount: 0,
        },
      }));
    } catch (err) {
      console.error("Send failed:", err);
      setChatMessages(prev =>
        prev.map(m => (m._id === tempMsg._id ? { ...m, status: "failed" } : m))
      );
    }
  };

  // ── Typing handler ────────────────────────────────────────────────────────
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (selected) emitTyping(getTeammateId(selected));
  };

  // ── Format time ───────────────────────────────────────────────────────────
  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // ── Status icon ───────────────────────────────────────────────────────────
  const StatusIcon = ({ status }) => {
    if (status === "sending") return <span className="text-[10px] text-white/50">•••</span>;
    if (status === "failed") return <span className="text-[10px] text-red-300">!</span>;
    if (status === "sent") return <Check size={14} className="text-white/60" />;
    if (status === "delivered") return <CheckCheck size={14} className="text-white/60" />;
    if (status === "seen") return <CheckCheck size={14} className="text-blue-200" />;
    return null;
  };

  // ── Date separator ────────────────────────────────────────────────────────
  const getDateLabel = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const shouldShowDate = (messages, index) => {
    if (index === 0) return true;
    const curr = new Date(messages[index].createdAt).toDateString();
    const prev = new Date(messages[index - 1].createdAt).toDateString();
    return curr !== prev;
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="h-[calc(100vh-6rem)] sm:h-[calc(100vh-7rem)] flex rounded-xl sm:rounded-2xl overflow-hidden bg-white/70 backdrop-blur-2xl border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <div className={`${mobileChat ? "hidden" : "flex"} md:flex flex-col w-full md:w-80 lg:w-[360px] border-r border-slate-200 bg-slate-50/50`}>
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-white/40">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold tracking-tight text-slate-800">Messages</h2>
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer hover:bg-slate-200 transition-colors">
              <MoreVertical size={18} className="text-slate-600" />
            </div>
          </div>
          <div className="relative group">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input placeholder="Search chats..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all text-slate-700 placeholder:text-slate-400 shadow-sm" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {sortedConnections.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                <MessageCircle size={28} className="text-blue-400" />
              </div>
              <p className="text-slate-600 font-medium">No active chats</p>
              <p className="text-xs mt-1">Accept requests or message your connections to start chatting.</p>
            </div>
          ) : (
            sortedConnections.map((conn, idx) => {
              const tId = getTeammateId(conn);
              const tName = conn.teammate?.name || "Unknown";
              const online = isOnline(tId);
              const lm = conversationsSummary[tId];
              const isActive = selected && getTeammateId(selected) === tId;
              const formattedTime = lm?.time ? new Date(lm.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
              const avatarLetter = tName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

              // Different vibrant gradients for avatars based on index
              const gradients = [
                "from-blue-500 to-indigo-500",
                "from-emerald-400 to-teal-500",
                "from-rose-400 to-pink-500",
                "from-amber-400 to-orange-500",
                "from-violet-500 to-purple-600"
              ];
              const gradient = gradients[idx % gradients.length];

              return (
                <motion.div key={conn.connectionId || tId}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setSelected(conn); setMobileChat(true); }}
                  className={`flex items-center gap-3.5 px-4 py-3.5 cursor-pointer border-b border-transparent transition-all ${
                    isActive ? "bg-blue-50/80 border-r-4 border-r-blue-500" : "hover:bg-white border-b-slate-100"
                  }`}>
                  <div className="relative shrink-0">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-[13px] font-bold shadow-sm`}>
                      {avatarLetter}
                    </div>
                    {online && (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-[2.5px] border-white shadow-sm" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex justify-between items-baseline mb-1">
                      <p className={`text-sm font-semibold truncate ${isActive ? "text-blue-700" : "text-slate-800"}`}>
                        {tName}
                      </p>
                      <span className={`text-[11px] font-medium shrink-0 ${lm?.unreadCount > 0 ? "text-blue-600" : "text-slate-400"}`}>
                        {formattedTime}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className={`text-[13px] truncate flex-1 pr-2 ${
                        lm?.unreadCount > 0 ? "text-slate-800 font-medium" : "text-slate-500"
                      }`}>
                        {lm?.text || <span className="italic text-slate-400">No messages yet</span>}
                      </p>
                      {lm?.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-sm">
                          {lm.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Chat Area ────────────────────────────────────────────────────── */}
      <div className={`${mobileChat ? "flex" : "hidden"} md:flex flex-col flex-1 bg-white relative`}>
        {selected ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-white/80 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <button onClick={() => setMobileChat(false)} className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {(selected.teammate?.name || "U").split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()}
                  </div>
                  {isOnline(getTeammateId(selected)) && <div className="absolute bottom-0 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />}
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-[15px] font-semibold text-slate-800 leading-tight">
                    {selected.teammate?.name || "Unknown"}
                  </p>
                  <p className="text-[12px] font-medium text-slate-500">
                    {typingUsers.has(getTeammateId(selected))
                      ? <span className="text-blue-500">typing...</span>
                      : isOnline(getTeammateId(selected)) ? <span className="text-green-600">Online</span> : "Offline"
                    }
                  </p>
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex items-center gap-1.5 sm:gap-3 text-slate-500">
                <button className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center hover:bg-slate-100 hover:text-blue-600 transition-colors">
                  <Video size={19} />
                </button>
                <button className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center hover:bg-slate-100 hover:text-blue-600 transition-colors">
                  <Phone size={18} />
                </button>
                <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>
                <button className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center hover:bg-slate-100 hover:text-slate-800 transition-colors">
                  <Search size={18} />
                </button>
              </div>
            </div>

            {/* Chat Canvas (Background) */}
            <div className="absolute inset-x-0 bottom-[76px] top-[65px] bg-[#f0f2f5] opacity-50 z-0 overflow-hidden pointer-events-none">
                {/* Subtle pattern or texture can go here. For now a minimal solid color background that gives a Telegram/WhatsApp contrast. */}
            </div>

            {/* Messages list */}
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 z-10 flex flex-col">
              {loadingMessages ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : chatMessages.length === 0 && !typingUsers.has(getTeammateId(selected)) ? (
                <div className="flex-1 flex flex-col items-center justify-center h-full text-slate-500">
                  <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                    <Smile size={32} className="text-blue-400" />
                  </div>
                  <p className="text-lg font-semibold text-slate-700">No messages here yet</p>
                  <p className="text-sm mt-1 mb-6 text-center max-w-xs">Send a message or reply with a sticker to get the conversation started.</p>
                  <button onClick={() => { setInput("Hello! 👋"); document.getElementById('chat-input')?.focus(); }} className="px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm font-medium transition-colors shadow-sm">
                    Say Hello 👋
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {chatMessages.map((m, idx) => {
                    const isMe = m.senderId === user?._id;
                    const showDate = shouldShowDate(chatMessages, idx);
                    
                    // Logic to see if bubbles should be grouped
                    const isNextSame = chatMessages[idx + 1]?.senderId === m.senderId && !shouldShowDate(chatMessages, idx + 1);
                    const isPrevSame = chatMessages[idx - 1]?.senderId === m.senderId && !showDate;

                    let borderRadiusClass = isMe 
                      ? "rounded-2xl rounded-tr-md" 
                      : "rounded-2xl rounded-tl-md";
                    
                    if (isMe) {
                      if (isPrevSame && isNextSame) borderRadiusClass = "rounded-2xl rounded-tr-md rounded-br-md";
                      else if (isPrevSame) borderRadiusClass = "rounded-2xl rounded-br-md";
                      else if (isNextSame) borderRadiusClass = "rounded-2xl rounded-tr-md";
                    } else {
                      if (isPrevSame && isNextSame) borderRadiusClass = "rounded-2xl rounded-tl-md rounded-bl-md";
                      else if (isPrevSame) borderRadiusClass = "rounded-2xl rounded-bl-md";
                      else if (isNextSame) borderRadiusClass = "rounded-2xl rounded-tl-md";
                    }

                    return (
                      <React.Fragment key={m._id}>
                        {showDate && (
                          <div className="flex items-center justify-center my-4 sticky top-2 z-10">
                            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-white/80 backdrop-blur-md px-3 py-1 rounded-full shadow-sm border border-slate-100">
                              {getDateLabel(m.createdAt)}
                            </span>
                          </div>
                        )}
                        <div className={`flex ${isMe ? "justify-end" : "justify-start"} ${isNextSame ? "mb-0.5" : "mb-2"}`}>
                          <div className={`relative max-w-[85%] sm:max-w-[70%] px-4 py-2 text-[15px] shadow-sm transform transition-all ${borderRadiusClass} ${
                            isMe
                              ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
                              : "bg-white text-slate-800 border border-slate-100"
                          }`}>
                            <p className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>
                            
                            {/* Instagram/Telegram style inline timestamp */}
                            <div className={`flex items-center justify-end gap-1 mt-1 -mb-1 ${isMe ? "text-blue-100" : "text-slate-400"}`}>
                              <span className="text-[10px] font-medium inline-block">
                                {formatTime(m.createdAt)}
                              </span>
                              {isMe && <StatusIcon status={m.status} />}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}

                  {/* Typing indicator */}
                  <AnimatePresence>
                    {typingUsers.has(getTeammateId(selected)) && (
                      <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
                        className="flex justify-start mb-2">
                        <div className="bg-white text-slate-500 border border-slate-100 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm flex items-center justify-center gap-1.5 w-[68px]">
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div ref={endRef} className="h-1" />
                </div>
              )}
            </div>

            {/* Input Footer */}
            <div className="px-3 sm:px-5 py-3 sm:py-4 bg-white border-t border-slate-200 z-10 flex items-end gap-2 sm:gap-3">
              <button className="p-2.5 sm:p-3 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 mb-0.5">
                <Paperclip size={20} />
              </button>
              
              <div className="flex-1 relative bg-slate-100 rounded-3xl border border-transparent focus-within:border-blue-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all flex items-end min-h-[44px]">
                <button className="p-2.5 sm:p-3 text-slate-400 hover:text-slate-600 transition-colors shrink-0 mb-px">
                  <Smile size={20} />
                </button>
                <textarea
                  id="chat-input"
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={e => { 
                    if (e.key === "Enter" && !e.shiftKey) { 
                      e.preventDefault(); 
                      send(); 
                    } 
                  }}
                  placeholder="Message..."
                  className="w-full py-3 bg-transparent text-[15px] outline-none text-slate-800 placeholder:text-slate-400 resize-none max-h-[120px] min-h-[44px]"
                  style={{ overflow:'hidden' }}
                  rows={1}
                  onInput={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = (e.target.scrollHeight) + 'px';
                  }}
                />
                <div className="flex items-center shrink-0 pr-1 mb-px">
                  {!input.trim() ? (
                    <>
                      <button className="p-2 sm:p-2.5 text-slate-400 hover:text-slate-600 transition-colors">
                        <ImageIcon size={20} />
                      </button>
                      <button className="p-2 sm:p-2.5 text-slate-400 hover:text-slate-600 transition-colors mr-1">
                        <Mic size={20} />
                      </button>
                    </>
                  ) : (
                    <div className="w-[84px]"></div> // Space placeholder to not jump width
                  )}
                </div>
              </div>

              {input.trim() ? (
                <motion.button 
                  initial={{ scale: 0.8, opacity: 0 }} 
                  animate={{ scale: 1, opacity: 1 }} 
                  whileHover={{ scale: 1.05 }} 
                  whileTap={{ scale: 0.95 }}
                  onClick={send}
                  className="w-11 h-11 sm:w-[48px] sm:h-[48px] rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center shadow-[0_4px_14px_rgba(59,130,246,0.3)] shrink-0 mb-0.5 transition-colors">
                  <Send size={20} className="ml-1" />
                </motion.button>
              ) : (
                <div className="w-11 sm:w-[48px] shrink-0"></div> // Placeholder for layout stability
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 border-l border-slate-100">
            <div className="w-24 h-24 rounded-full bg-white shadow-sm flex items-center justify-center mb-5 border border-slate-200">
              <MessageCircle size={40} className="text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Select a conversation</h2>
            <p className="text-slate-500 font-medium mt-2 max-w-sm text-center">Start chatting with your teammates</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Messages;

