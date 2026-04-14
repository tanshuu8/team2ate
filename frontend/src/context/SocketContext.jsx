import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { toast } from "react-hot-toast";
import { useAuth } from "./AuthContext";

import API_BASE from '../config/api';
const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  
  // Global message state
  const [conversationsSummary, setConversationsSummary] = useState({});
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [activeChatId, setActiveChatId] = useState(null); // The currently open chat ID

  const socketRef = useRef(null);
  const typingTimers = useRef({});
  const activeChatIdRef = useRef(null);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Fetch initial conversations summary
  const fetchConversations = useCallback(async () => {
    if (!token) return;
    try {
      const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
      const res = await fetch(`${API_BASE}/api/messages/conversations`, {
        headers: { Authorization: `Bearer ${rawToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setConversationsSummary(data.conversations || {});
        setTotalUnreadCount(data.totalUnread || 0);
      }
    } catch (err) {
      console.error("Failed to fetch conversations summary:", err);
    }
  }, [token]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Connect socket when user is authenticated
  useEffect(() => {
    if (!token || !user) {
      // Disconnect if logged out
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
      }
      // Reset all context state fully to prevent bleeding across sessions
      setConversationsSummary({});
      setTotalUnreadCount(0);
      setOnlineUsers([]);
      setTypingUsers(new Set());
      setActiveChatId(null);
      return;
    }

    // Strip Bearer prefix if present
    const rawToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;

    const newSocket = io(API_BASE, {
      auth: { token: rawToken },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    newSocket.on("connect", () => {
      console.log("🟢 Socket connected:", newSocket.id);
    });

    newSocket.on("connect_error", (err) => {
      console.error("🔴 Socket connection error:", err.message);
    });

    newSocket.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    newSocket.on("user_typing", ({ userId }) => {
      setTypingUsers((prev) => new Set(prev).add(userId));
    });

    newSocket.on("user_stop_typing", ({ userId }) => {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    // Listen for incoming messages globally
    const handleReceiveMessage = (msg) => {
      console.log("SOCKET CONTEXT TRIGGERED: receive_message", msg);
      const currentActiveChat = activeChatIdRef.current;
      const isFromActiveChat = msg.senderId === currentActiveChat || msg.receiverId === currentActiveChat;
      
      // Only notify & increment if the sender is not our currently active chat 
      // AND we received it (meaning we are not the sender)
      if (msg.senderId !== user?._id && !isFromActiveChat) {
        setTotalUnreadCount(prev => prev + 1);
        
        // Show a beautiful toast!
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white/80 backdrop-blur-xl shadow-lg rounded-2xl pointer-events-auto flex ring-1 ring-black/5`}>
            <div className="flex-1 w-0 p-4">
              <div className="flex items-start">
                <div className="ml-3 flex-1">
                  <p className="text-sm font-bold text-[#1E293B]">New message received</p>
                  <p className="mt-1 text-xs text-[#64748B] truncate">{msg.text}</p>
                </div>
              </div>
            </div>
          </div>
        ));
      }

      // Update the conversations summary to pull this conversation to the top
      setConversationsSummary(prev => {
        const otherId = msg.senderId === user?._id ? msg.receiverId : msg.senderId;
        const currentConv = prev[otherId] || { unreadCount: 0 };
        return {
          ...prev,
          [otherId]: {
            ...currentConv,
            text: msg.text,
            time: new Date(msg.createdAt).toISOString(),
            timestamp: new Date(msg.createdAt).getTime(),
            unreadCount: (msg.senderId !== user?._id && !isFromActiveChat) 
              ? currentConv.unreadCount + 1 
              : currentConv.unreadCount
          }
        };
      });
    };

    newSocket.on("receive_message", handleReceiveMessage);
    console.log("Attached global handleReceiveMessage listener");

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      newSocket.off("receive_message", handleReceiveMessage);
      newSocket.disconnect();
      socketRef.current = null;
    };
  }, [token, user?._id]); // REMOVED activeChatId dependency to prevent reconnect loop

  // Send message via socket (with callback acknowledgement)
  const sendSocketMessage = useCallback(
    (receiverId, text) => {
      return new Promise((resolve, reject) => {
        if (!socketRef.current?.connected) {
          reject(new Error("Socket not connected"));
          return;
        }
        socketRef.current.emit("send_message", { receiverId, text }, (response) => {
          if (response?.error) {
            reject(new Error(response.error));
          } else {
            resolve(response.message);
          }
        });
      });
    },
    []
  );


  // Send project message via socket (with callback acknowledgement)
  const sendSocketProjectMessage = useCallback(
    (projectId, text) => {
      return new Promise((resolve, reject) => {
        if (!socketRef.current?.connected) {
          reject(new Error("Socket not connected"));
          return;
        }
        socketRef.current.emit("send_project_message", { projectId, text }, (response) => {
          if (response?.error) {
            reject(new Error(response.error));
          } else {
            resolve(response.message);
          }
        });
      });
    },
    []
  );

  // Typing indicators with debounce
  const emitTyping = useCallback(
    (receiverId) => {
      if (!socketRef.current?.connected) return;
      socketRef.current.emit("typing", { receiverId });

      // Auto stop typing after 3 seconds of no input
      if (typingTimers.current[receiverId]) {
        clearTimeout(typingTimers.current[receiverId]);
      }
      typingTimers.current[receiverId] = setTimeout(() => {
        socketRef.current?.emit("stop_typing", { receiverId });
      }, 3000);
    },
    []
  );

  const emitStopTyping = useCallback(
    (receiverId) => {
      if (!socketRef.current?.connected) return;
      socketRef.current.emit("stop_typing", { receiverId });
      if (typingTimers.current[receiverId]) {
        clearTimeout(typingTimers.current[receiverId]);
        delete typingTimers.current[receiverId];
      }
    },
    []
  );

  // Mark messages as seen
  const markMessagesSeen = useCallback(
    (senderId) => {
      if (!socketRef.current?.connected) return;
      socketRef.current.emit("mark_seen", { senderId });
    },
    []
  );

  const isOnline = useCallback(
    (userId) => onlineUsers.includes(userId),
    [onlineUsers]
  );

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUsers,
        typingUsers,
        sendSocketMessage,
        sendSocketProjectMessage,
        emitTyping,
        emitStopTyping,
        markMessagesSeen,
        isOnline,
        conversationsSummary,
        setConversationsSummary,
        totalUnreadCount,
        setTotalUnreadCount,
        activeChatId,
        setActiveChatId
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
