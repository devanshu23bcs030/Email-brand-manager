import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import axios from "axios";
import { FiMenu, FiSend, FiSearch } from "react-icons/fi";
import Sidebar from "../components/Sidebar";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";


// --- ANIMATION VARIANTS ---
const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};
const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

// --- SUB-COMPONENTS ---
function EmailListItem({ email, isSelected, onSelect }) {
  const baseClasses =
    "p-4 cursor-pointer border border-transparent bg-white rounded-lg mb-2 transition-all duration-200 shadow-sm";
  const selectedClasses =
    "bg-blue-50 border-blue-500 shadow-md ring-2 ring-blue-500/20";
  const hoverClasses = "hover:bg-slate-50 hover:shadow-md";
  const unreadClasses =
    email.status !== "successful"
      ? "font-semibold text-slate-800"
      : "text-slate-600";
  const itemClassName = `${baseClasses} ${
    isSelected ? selectedClasses : hoverClasses
  }`;

  return (
    <motion.div
      variants={itemVariants}
      layout
      className={itemClassName}
      onClick={() => onSelect(email._id)}
    >
      <div className={`text-sm ${unreadClasses}`}>{email.participantEmail}</div>
      <div className={`text-sm truncate ${unreadClasses}`}>{email.subject}</div>
      <div className="text-xs text-slate-500 capitalize mt-1">
        {email.status}
      </div>
    </motion.div>
  );
}
function ReplyInput({ onSend }) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message);
      setMessage("");
    }
  };
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [message]);
  return (
    <div className="flex-shrink-0 mt-auto pt-4 border-t border-slate-200 bg-white">
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 p-2 border border-slate-300 rounded-2xl focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500 transition-all duration-200 bg-slate-50"
      >
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your reply..."
          rows="1"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              handleSubmit(e);
            }
          }}
          className="flex-grow max-h-40 resize-none py-2 px-3 bg-transparent text-sm text-slate-800 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!message.trim()}
          className="p-3 rounded-xl transition-all duration-200 flex items-center justify-center w-11 h-11 flex-shrink-0 bg-blue-500 text-white hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
        >
          <FiSend size={20} />
        </button>
      </form>
    </div>
  );
}
function EmailDetail({ email, isLoading, onReply }) {
  if (isLoading) {
    return (
      <div className="flex-1 p-8 md:p-12 flex items-center justify-center">
        <p className="text-slate-500">Loading conversation...</p>
      </div>
    );
  }
  const handleReplySubmit = (messageContent) => {
    if (!email) return;
    onReply(email._id, messageContent);
  };
  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col h-full overflow-y-hidden">
      <AnimatePresence mode="wait">
        {email ? (
          <motion.div
            key={email._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col h-full"
          >
            <div className="flex-shrink-0">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                {email.subject}
              </h2>
              <div className="pb-4 mb-4 border-b border-slate-200">
                <strong className="text-slate-700">Conversation with:</strong>
                <span className="text-slate-600">
                  {" "}
                  {email.participantEmail}
                </span>
              </div>
            </div>
            <div className="space-y-4 flex-grow overflow-y-auto pr-2 custom-scrollbar pb-4">
              {email.messages &&
                email.messages.map((message) => (
                  <div
                    key={message._id || message.createdAt}
                    className={`px-4 py-3 rounded-xl w-fit max-w-[75%] ${
                      message.sender === "creator"
                        ? "bg-blue-500 text-white ml-auto"
                        : "bg-slate-100 border border-slate-200 text-slate-700"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">
                      {message.content}
                    </p>
                    <p
                      className={`text-xs mt-2 text-right ${
                        message.sender === "creator"
                          ? "text-blue-100"
                          : "text-slate-400"
                      }`}
                    >
                      {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
            </div>
            <ReplyInput onSend={handleReplySubmit} />
          </motion.div>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            <p>Select a conversation to read</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MAIN USER COMPONENT ---
const User = () => {
  const [emails, setEmails] = useState([]);
  const [selectedEmailId, setSelectedEmailId] = useState(null);
  const [detailedEmail, setDetailedEmail] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const API_BASE_URL = "http://localhost:5000";

  useEffect(() => {
    const fetchEmailList = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/conversations?status=personal`,
          { withCredentials: true }
        );
        setEmails(response.data);
        if (response.data.length > 0) {
          handleSelectEmail(response.data[0]._id);
        }
      } catch (err) {
        setError(err.response ? err.response.data.message : err.message);
      } finally {
        setLoadingList(false);
      }
    };
    fetchEmailList();
  }, []);

  // ✅ FIXED SOCKET LOGIC
  useEffect(() => {
    const socket = io(API_BASE_URL, { withCredentials: true });

    socket.on("conversationUpdated", (updatedConversation) => {
      setEmails((prevEmails) =>
        prevEmails.map((e) =>
          e._id === updatedConversation._id ? updatedConversation : e
        )
      );
      setDetailedEmail((prevDetailedEmail) =>
        prevDetailedEmail && prevDetailedEmail._id === updatedConversation._id
          ? updatedConversation
          : prevDetailedEmail
      );
    });

    socket.on("newMessage", ({ conversationId, message }) => {
      setDetailedEmail((prevDetailedEmail) => {
        if (prevDetailedEmail && prevDetailedEmail._id === conversationId) {
          return {
            ...prevDetailedEmail,
            messages: [...prevDetailedEmail.messages, message],
          };
        }
        return prevDetailedEmail;
      });
    });

    return () => {
      socket.off("conversationUpdated");
      socket.off("newMessage");
      socket.disconnect();
    };
  }, []); // Empty dependency array ensures this runs only once

  const handleSelectEmail = async (id) => {
    if (selectedEmailId === id && detailedEmail) return;
    setSelectedEmailId(id);
    setDetailedEmail(null);
    setLoadingDetail(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/conversations/${id}`,
        { withCredentials: true }
      );
      setDetailedEmail(response.data);
    } catch (err) {
      setError(err.response ? err.response.data.message : err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleReply = async (conversationId, message) => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/conversations/${conversationId}/reply`,
        { message }
      );
    } catch (err) {
      setError(
        err.response ? err.response.data.message : "Failed to send reply"
      );
    }
  };

  const filteredEmails = emails.filter(
    (email) =>
      email.participantEmail
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loadingList) {
    return (
      <div className="flex items-center justify-center h-screen text-lg">
        Loading emails...
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen text-lg text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 font-sans overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <header className="flex-shrink-0 flex items-center justify-between gap-6 px-4 py-3 bg-white border-b border-slate-200 shadow-md z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 rounded-md text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Open Menu"
          >
            <FiMenu />
          </button>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight hidden sm:block">
            User Inbox
          </h1>
        </div>
        <div className="flex-1 flex justify-center px-4">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <FiSearch className="text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2 text-sm border border-slate-300 rounded-full bg-slate-50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 shadow-sm transition-shadow focus:shadow-md"
            />
          </div>
        </div>
        <div className="w-10 h-10"></div>
      </header>

      <div className="flex-grow p-4 overflow-hidden">
        <PanelGroup direction="horizontal" className="h-full">
          <Panel
            defaultSize={30}
            minSize={20}
            className="!overflow-y-hidden flex flex-col"
          >
            <div className="bg-white rounded-lg border border-slate-200 shadow-lg flex flex-col h-full overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex-shrink-0">
                <h2 className="text-xl font-bold text-blue-600 tracking-wide">
                  Conversations
                </h2>
                <span className="text-sm text-slate-500">
                  {filteredEmails.length} matching
                </span>
              </div>
              <motion.div
                className="overflow-y-auto p-2"
                variants={listVariants}
                initial="hidden"
                animate="visible"
              >
                {filteredEmails.map((email) => (
                  <EmailListItem
                    key={email._id}
                    email={email}
                    isSelected={email._id === selectedEmailId}
                    onSelect={handleSelectEmail}
                  />
                ))}
              </motion.div>
            </div>
          </Panel>
          <PanelResizeHandle className="w-4 flex items-center justify-center bg-transparent group">
            <div className="w-1 h-10 bg-slate-200 rounded-full group-hover:bg-blue-400 transition-colors duration-200" />
          </PanelResizeHandle>
          <Panel
            defaultSize={70}
            minSize={30}
            className="!overflow-y-hidden flex flex-col"
          >
            <div className="bg-white rounded-lg border border-slate-200 shadow-lg flex flex-col h-full overflow-hidden">
              <EmailDetail
                email={detailedEmail}
                isLoading={loadingDetail}
                onReply={handleReply}
              />
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
};

export default User;
