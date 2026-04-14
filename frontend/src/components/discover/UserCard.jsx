import React, { useState } from "react";
import { motion } from "framer-motion";

const UserCard = () => {
  const [sent, setSent] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 100 }}
      whileHover={{ scale: 1.03 }}
      className="bg-white rounded-[20px] p-5 shadow-sm hover:shadow-lg transition"
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="font-semibold text-lg">Tanush C</h2>
          <p className="text-sm text-gray-500">
            2nd Year • VNR College
          </p>
        </div>

        {/* 3 dots */}
        <div className="relative group cursor-pointer">
          <span className="text-gray-500 text-xl">⋮</span>

          {/* Dropdown */}
          <div className="absolute right-0 mt-2 w-32 bg-white shadow-lg rounded-lg opacity-0 group-hover:opacity-100 transition">
            <button className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100">
              Chat
            </button>
            <button className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100">
              View Profile
            </button>
          </div>
        </div>
      </div>

      {/* Focus */}
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-md text-xs">
          DSA
        </span>
        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-md text-xs">
          Hackathons
        </span>
      </div>

      {/* Skills */}
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="bg-gray-100 px-2 py-1 rounded-md text-xs">
          React
        </span>
        <span className="bg-gray-100 px-2 py-1 rounded-md text-xs">
          Node
        </span>
      </div>

      {/* Match */}
      <div className="mt-4 text-sm font-semibold text-[#3B82F6]">
        87% Match
      </div>

      {/* Actions */}
      <div className="mt-5 flex gap-3">
        <button
          onClick={() => setVisible(false)}
          className="flex-1 bg-gray-100 hover:bg-gray-200 rounded-lg py-2 text-sm transition"
        >
          Ignore
        </button>

        <button
          onClick={() => setSent(true)}
          className={`flex-1 rounded-lg py-2 text-sm transition ${
            sent
              ? "bg-green-100 text-green-600"
              : "bg-[#3B82F6] text-white hover:bg-[#2563EB]"
          }`}
        >
          {sent ? "Sent ✓" : "Connect"}
        </button>
      </div>
    </motion.div>
  );
};

export default UserCard;