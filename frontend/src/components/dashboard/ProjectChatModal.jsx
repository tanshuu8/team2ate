import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Smile, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";

import API_BASE from '../../config/api';
const ProjectChatModal = ({ project, onClose }) => {
  const { user, token } = useAuth();
  const { socket, sendSocketProjectMessage } = useSocket();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const endRef = useRef(null);

  // Fetch past messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
        const res = await fetch(`${API_BASE}/api/project-messages/${project._id}`, {
          headers: { Authorization: `Bearer ${rawToken}` }
        });
        const data = await res.json();
        if (data.success) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("Failed to fetch project messages", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [project._id, token]);

  // Listen for socket emission specific to this room
  useEffect(() => {
    if (!socket) return;
    const handleReceive = (msg) => {
      if (msg.projectId === project._id) {
        setMessages(prev => [...prev, msg]);
      }
    };
    socket.on("receive_project_message", handleReceive);
    return () => socket.off("receive_project_message", handleReceive);
  }, [socket, project._id]);

  // Scroll to bottom
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");

    const tempMsg = {
      _id: "temp_" + Date.now(),
      senderId: { _id: user._id, name: user.name },
      text,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const savedMsg = await sendSocketProjectMessage(project._id, text);
      setMessages(prev => prev.map(m => (m._id === tempMsg._id ? savedMsg : m)));
    } catch (err) {
      console.error(err);
      // Removed temp msg on fail
      setMessages(prev => prev.filter(m => m._id !== tempMsg._id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Dim */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-2xl h-[80vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-indigo-600 text-white flex justify-between items-center shadow-md z-10">
          <div>
            <h3 className="font-bold text-lg leading-tight">{project.title} • Group Chat</h3>
            <p className="text-indigo-200 text-xs font-medium">Team members only</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 flex flex-col relative">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 size={32} className="animate-spin text-indigo-500" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
               <p className="text-lg font-bold text-slate-700">Say hello!</p>
               <p className="text-sm mt-1 mb-6 text-center">Coordinate with your teammates here.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {messages.map((m, idx) => {
                const isMe = m.senderId?._id === user._id || m.senderId === user._id;
                const senderName = m.senderId?.name || "Unknown";
                return (
                  <div key={m._id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                    <span className={`text-[11px] font-bold text-indigo-300 mb-1 ${isMe ? "mr-2" : "ml-2 text-slate-400"}`}>
                       {isMe ? "You" : senderName}
                    </span>
                    <div className={`max-w-[75%] px-4 py-2.5 text-[15px] shadow-sm flex flex-col ${
                      isMe 
                        ? "bg-indigo-600 text-white rounded-2xl rounded-br-sm" 
                        : "bg-white text-slate-800 border border-slate-200 rounded-2xl rounded-bl-sm"
                    }`}>
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      <span className={`text-[9px] self-end mt-1 font-medium ${isMe ? "text-indigo-200" : "text-slate-400"}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} className="h-1" />
            </div>
          )}
        </div>

        {/* Input Footer */}
        <div className="px-4 py-4 bg-white border-t border-slate-200 flex items-center gap-3">
          <div className="flex-1 bg-slate-100 rounded-full px-4 py-2 flex items-center">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') send(); }}
              placeholder="Message your team..."
              className="w-full bg-transparent outline-none text-sm font-medium placeholder-slate-400"
            />
          </div>
          <button
            onClick={send}
            disabled={!input.trim()}
            className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition"
          >
            <Send size={18} className="translate-x-[1px]" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectChatModal;
