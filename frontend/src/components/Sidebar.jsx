import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiHome,
  FiTrendingUp,
  FiUsers,
  FiSettings,
  FiUser,
  FiChevronRight,
} from "react-icons/fi";
import { useNavigate, useLocation } from "react-router-dom";

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const menuItems = [
    {
      id: "deals",
      label: "Deals",
      icon: <FiTrendingUp size={20} />,
      path: "/home",
    },
    {
      id: "others",
      label: "Others",
      icon: <FiHome size={20} />,
      path: "/home/users",
    },
  ];

  // ✅ 1. Add the 'path' property to each item
  const bottomItems = [
    { id: "profile", label: "Edit Profile", icon: <FiUser size={20} />, path: "/edit-profile" },
    { id: "settings", label: "Settings", icon: <FiSettings size={20} />, path: "/settings" },
  ];

  const handleItemClick = (item) => {
    if (item.path) {
      navigate(item.path);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
            className="fixed left-0 top-0 h-full w-72 z-50 flex flex-col bg-white/90 backdrop-blur-2xl border-r border-gray-200 text-black"
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-sky-400 to-blue-500 rounded-lg flex items-center justify-center">
                  <FiTrendingUp className="text-white" size={16} />
                </div>
                <h2 className="text-lg font-bold text-black">Navigation</h2>
              </div>
            </div>

            <div className="flex-1 px-4 py-6">
              <div className="space-y-2">
                {menuItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.button
                      key={item.id}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleItemClick(item)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer ${
                        isActive
                          ? "bg-[#4A90E2] text-white shadow-lg"
                          : "text-black hover:bg-gray-100"
                      }`}
                    >
                      <div className={`group-hover:scale-110 transition-transform duration-200 ${isActive ? "text-white" : "text-slate-600"}`}>
                        {item.icon}
                      </div>
                      <span className="font-medium flex-1 text-left ml-3">{item.label}</span>
                      <FiChevronRight size={16} className={`group-hover:translate-x-1 transition-transform duration-200 ${isActive ? "text-white" : "text-slate-600"}`} />
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-gray-200 p-4">
              <div className="space-y-2">
                {bottomItems.map((item) => {
                    // ✅ 2. (Recommended) Add active state check for bottom items too
                    const isActive = location.pathname === item.path;
                    return (
                        <motion.button
                            key={item.id}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleItemClick(item)}
                            // ✅ 3. Apply conditional styling for active state
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer ${
                                isActive 
                                ? "bg-gray-200 text-black" 
                                : "text-black hover:bg-gray-100"
                            }`}
                        >
                            <div className={`text-slate-600 group-hover:scale-110 transition-transform duration-200 ${isActive ? "text-blue-500" : ""}`}>
                                {item.icon}
                            </div>
                            <span className="font-medium">{item.label}</span>
                        </motion.button>
                    )
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;