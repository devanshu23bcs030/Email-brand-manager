  import React, {
    useEffect,
    useState,
    useMemo,
    useRef,
    useLayoutEffect,
  } from "react";
  import axios from "axios";
  import { io } from "socket.io-client";
  import { motion, AnimatePresence } from "framer-motion";
  import {
    FiMessageSquare,
    FiLoader,
    FiSend,
    FiClock,
    FiCheckCircle,
    FiStar,
    FiXCircle,
    FiThumbsUp,
    FiThumbsDown,
    FiMenu,
  } from "react-icons/fi";
  // import { ProfileDrawer } from "../components/ProfileDrawer"; // --- 1. Removed ProfileDrawer import
  import { useAuth } from "../components/AuthContext";
  import Sidebar from "../components/Sidebar.jsx";

  // --- SOCKET & UTILITIES ---
  const socket = io("http://localhost:5000", { withCredentials: true });
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  const MESSAGES_PER_PAGE = 20;

  // --- CONFIGURATION OBJECT ---
  const COLUMN_CONFIG = {
    pending: {
      title: "Sponsor",
      icon: <FiClock />,
      colors: "text-amber-600 bg-amber-100",
      headerBorder: "border-amber-500",
    },
    ongoing: {
      title: "Ongoing",
      icon: <FiSend />,
      colors: "text-indigo-600 bg-indigo-100",
      headerBorder: "border-indigo-500",
    },
    "ready-to-review": {
      title: "Ready To Review",
      icon: <FiStar />,
      colors: "text-sky-600 bg-sky-100",
      headerBorder: "border-sky-500",
    },
    successful: {
      title: "Accepted",
      icon: <FiCheckCircle />,
      colors: "text-green-600 bg-green-100",
      headerBorder: "border-green-500",
    },
    rejected: {
      title: "Rejected",
      icon: <FiXCircle />,
      colors: "text-red-600 bg-red-100",
      headerBorder: "border-red-500",
    },
  };

  // --- CORE UI COMPONENTS ---
  // --- 2. Removed onProfileClick prop and the profile button ---
  const Navbar = ({ boardName, onMenuClick }) => {
    return (
      <header className="w-full flex-shrink-0 flex items-center justify-between px-6 py-3 z-20 bg-white border-b border-slate-200 ">
        <div className="flex items-center gap-3 ">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-full transition-colors duration-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Open Menu"
          >
            <FiMenu />
          </button>
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20">
            <FiMessageSquare className="text-white" size={18} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            {boardName}
          </h1>
        </div>
        {/* The profile button that was here has been removed */}
      </header>
    );
  };

  const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-50 text-slate-500">
      <FiLoader className="animate-spin text-4xl text-blue-500" />
      <p className="text-lg font-medium mt-4">Loading Dealflow...</p>
    </div>
  );

  // --- KANBAN BOARD COMPONENTS ---
  const ConversationCard = ({ conversation, onCardClick }) => {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        onClick={() => onCardClick(conversation)}
        className="rounded-lg mb-3 w-full cursor-pointer transition-colors duration-200 border border-slate-200 p-3.5 bg-white shadow-sm hover:border-blue-500"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-sm truncate text-slate-800">
              {conversation.subject}
            </h4>
            <p className="text-sm text-slate-500 truncate">
              {conversation.participantEmail}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <p className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600 capitalize">
            {conversation.status.replace(/-/g, " ")}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-black font-semibold">
            <span>{formatDate(conversation.lastActivity)}</span>
          </div>
        </div>
      </motion.div>
    );
  };

  const KanbanColumn = ({ config, conversations, onCardClick, id }) => {
    return (
      <div className="h-full flex flex-col bg-white p-4 rounded-xl min-h-[2vh]">
        <div
          className={`flex-shrink-0 flex items-center justify-between mb-4 pb-2 border-b-2 ${config.headerBorder}`}
        >
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-md ${config.colors}`}>
              {config.icon}
            </div>
            <h3 className="font-bold text-sm tracking-wide text-slate-700">
              {config.title}
            </h3>
          </div>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full ${config.colors}`}
          >
            {conversations.length}
          </span>
        </div>

        <div className="overflow-y-auto flex-grow min-h-0 pr-2 -mr-2 custom-scrollbar">
          <AnimatePresence>
            {conversations.map((conv) => (
              <ConversationCard
                key={conv._id}
                conversation={conv}
                onCardClick={onCardClick}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  const ConversationDrawer = ({
    conversation,
    onClose,
    onSendMessage,
    isSendingMessage,
    onMarkAsWon,
    onMarkAsLost,
  }) => {
    useEffect(() => {
      const handleKeyDown = (event) => {
        if (event.key === "Escape") {
          onClose();
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [onClose]);

    return (
      <AnimatePresence>
        {conversation && (
          <>
            <motion.div
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="fixed top-0 right-0 h-full w-full max-w-2xl z-40 flex flex-col bg-white border-l border-slate-200"
            >
              {!conversation.messages ? (
                <div className="flex items-center justify-center h-full">
                  <FiLoader className="animate-spin text-4xl text-blue-500" />
                </div>
              ) : (
                <MessagePanel
                  conversation={conversation}
                  onClose={onClose}
                  onSendMessage={onSendMessage}
                  isSendingMessage={isSendingMessage}
                  onMarkAsWon={onMarkAsWon}
                  onMarkAsLost={onMarkAsLost}
                />
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  };

  const MessagePanel = ({
    conversation,
    onClose,
    onSendMessage,
    isSendingMessage,
    onMarkAsWon,
    onMarkAsLost,
  }) => {
    const chatContainerRef = useRef(null);
    const [visibleMessagesCount, setVisibleMessagesCount] =
      useState(MESSAGES_PER_PAGE);
    const scrollHeightBeforeLoadingMore = useRef(null);

    useEffect(() => {
      setVisibleMessagesCount(MESSAGES_PER_PAGE);
    }, [conversation._id]);

    useEffect(() => {
      if (
        chatContainerRef.current &&
        scrollHeightBeforeLoadingMore.current === null
      ) {
        chatContainerRef.current.scrollTop =
          chatContainerRef.current.scrollHeight;
      }
    }, [conversation?.messages]);

    const visibleMessages = useMemo(() => {
      return conversation.messages.slice(-visibleMessagesCount);
    }, [conversation.messages, visibleMessagesCount]);

    useLayoutEffect(() => {
      const chatContainer = chatContainerRef.current;
      if (chatContainer && scrollHeightBeforeLoadingMore.current !== null) {
        chatContainer.scrollTop =
          chatContainer.scrollHeight - scrollHeightBeforeLoadingMore.current;
        scrollHeightBeforeLoadingMore.current = null;
      }
    }, [visibleMessages]);

    const handleShowMore = () => {
      const chatContainer = chatContainerRef.current;
      if (chatContainer) {
        scrollHeightBeforeLoadingMore.current = chatContainer.scrollHeight;
      }
      setVisibleMessagesCount((prev) => prev + MESSAGES_PER_PAGE);
    };

    const showActionButtons = !["successful", "rejected", "didnt-match"].includes(
      conversation.status
    );
    const showMessageInput = !["rejected", "didnt-match"].includes(
      conversation.status
    );
    const hasMoreMessages = visibleMessagesCount < conversation.messages.length;

    return (
      <>
        <header className="flex items-center justify-between p-4 flex-shrink-0 bg-white border-b border-slate-200">
          <div className="flex-grow min-w-0">
            <h2 className="font-bold text-lg truncate text-slate-800">
              {conversation.subject}
            </h2>
            <p className="text-sm mt-0.5 truncate text-slate-500">
              {conversation.participantEmail}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
            {showActionButtons && (
              <>
                <button
                  onClick={onMarkAsLost}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <FiThumbsDown size={16} /> Reject
                </button>
                <button
                  onClick={onMarkAsWon}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                >
                  <FiThumbsUp size={16} /> Finalize
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full transition-all text-slate-500 hover:bg-slate-100"
            >
              <FiXCircle />
            </button>
          </div>
        </header>
        <div
          ref={chatContainerRef}
          className="flex-grow p-6 space-y-4 overflow-y-auto custom-scrollbar bg-slate-50"
        >
          {hasMoreMessages && (
            <div className="text-center mb-4">
              <button
                onClick={handleShowMore}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-100 px-4 py-2 rounded-full transition-colors border border-slate-200"
              >
                Show More
              </button>
            </div>
          )}
          {visibleMessages.map((msg) => (
            <MessageBubble key={msg._id || msg.tempId} message={msg} />
          ))}
        </div>
        {showMessageInput && (
          <MessageInput onSend={onSendMessage} isSending={isSendingMessage} />
        )}
      </>
    );
  };

  const MessageBubble = ({ message }) => {
    const isCreator = message.sender === "creator";
    const bubbleClasses = isCreator
      ? "bg-blue-500 text-white"
      : "bg-slate-200 text-slate-800";

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className={`flex w-full ${isCreator ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`max-w-md lg:max-w-xl px-4 py-3 rounded-2xl shadow-sm flex flex-col ${bubbleClasses}`}
        >
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
      </motion.div>
    );
  };

  const MessageInput = ({ onSend, isSending }) => {
    const [message, setMessage] = useState("");
    const textareaRef = useRef(null);

    const handleSubmit = (e) => {
      e.preventDefault();
      if (message.trim() && !isSending) {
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
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 flex items-end gap-3 flex-shrink-0 bg-white"
      >
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          rows="1"
          disabled={isSending}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              handleSubmit(e);
            }
          }}
          className="flex-grow max-h-36 resize-none py-3 px-4 rounded-lg border text-sm transition-all duration-200 focus:ring-2 disabled:opacity-60 bg-white border-slate-300 text-slate-800 focus:border-blue-500 focus:ring-blue-500/30"
        />
        <button
          type="submit"
          disabled={!message.trim() || isSending}
          className="p-3 rounded-lg transition-all duration-200 flex items-center justify-center w-12 h-12 flex-shrink-0 bg-blue-500 text-white hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
        >
          {isSending ? (
            <FiLoader className="animate-spin" size={20} />
          ) : (
            <FiSend size={20} />
          )}
        </button>
      </form>
    );
  };

  // --- MAIN LOGIC COMPONENT ---
  const Home = () => {
    // --- 3. Removed isProfileDrawerOpen state ---
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedConvId, setSelectedConvId] = useState(null);
    const [fullConversation, setFullConversation] = useState(null);
    const [isSendingMessage, setIsSendingMessage] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const groupedConversations = useMemo(() => {
      const groups = {
        pending: [],
        ongoing: [],
        "ready-to-review": [],
        successful: [],
        rejected: [],
      };
      conversations.forEach((conv) => {
        if (conv.status === "didnt-match") {
          groups.rejected.push(conv);
        } else if (groups[conv.status]) {
          groups[conv.status].push(conv);
        }
      });
      for (const status in groups) {
        groups[status].sort(
          (a, b) => new Date(b.lastActivity) - new Date(a.lastActivity)
        );
      }
      return groups;
    }, [conversations]);

    useEffect(() => {
      axios
        .get("http://localhost:5000/api/conversations", { withCredentials: true })
        .then((res) => setConversations(res.data))
        .catch((err) => console.error("Error fetching conversations:", err))
        .finally(() => setLoading(false));

      const onUpdate = (updatedConv) => {
        setConversations((current) =>
          current.map((c) =>
            c._id === updatedConv._id ? { ...c, ...updatedConv } : c
          )
        );
      };

      const onNew = (newConv) => {
        setConversations((current) => {
          if (current.some((c) => c._id === newConv._id)) return current;
          return [newConv, ...current];
        });
      };

      socket.on("conversationUpdated", onUpdate);
      socket.on("newConversation", onNew);
      return () => {
        socket.off("conversationUpdated", onUpdate);
        socket.off("newConversation", onNew);
      };
    }, []);

    useEffect(() => {
      if (selectedConvId) {
        setFullConversation(null);
        axios
          .get(`http://localhost:5000/api/conversations/${selectedConvId}`, {
            withCredentials: true,
          })
          .then((res) => setFullConversation(res.data))
          .catch((err) =>
            console.error("Error fetching full conversation:", err)
          );
      }
    }, [selectedConvId]);

    const handleSendMessage = async (messageContent) => {
      if (!fullConversation) return;
      setIsSendingMessage(true);
      try {
        const { data } = await axios.post(
          `http://localhost:5000/api/conversations/${fullConversation._id}/reply`,
          { message: messageContent },
          { withCredentials: true }
        );
        setFullConversation((prev) => ({
          ...prev,
          messages: [...prev.messages, data.data],
        }));
      } catch (error) {
        console.error("Failed to send message", error);
      } finally {
        setIsSendingMessage(false);
      }
    };

    const handleUpdateStatus = async (convId, newStatus) => {
      const originalStatus = conversations.find((c) => c._id === convId)?.status;
      setConversations((prev) =>
        prev.map((c) => (c._id === convId ? { ...c, status: newStatus } : c))
      );
      handleCloseDrawer();

      try {
        await axios.patch(
          `http://localhost:5000/api/conversations/${convId}/status`,
          { status: newStatus },
          { withCredentials: true }
        );
      } catch (error) {
        console.error(`Failed to update status to ${newStatus}:`, error);
        setConversations((prev) =>
          prev.map((c) =>
            c._id === convId ? { ...c, status: originalStatus } : c
          )
        );
      }
    };

    const handleCloseDrawer = () => {
      setSelectedConvId(null);
      setFullConversation(null);
    };

    const handleMarkAsWon = () => {
      if (!fullConversation) return;
      handleUpdateStatus(fullConversation._id, "successful");
    };

    const handleMarkAsLost = () => {
      if (!fullConversation) return;
      handleUpdateStatus(fullConversation._id, "rejected");
    };

    if (loading) return <LoadingSpinner />;

    return (
      <div className="h-screen w-full flex flex-col overflow-hidden font-sans bg-white text-slate-800">
        <Navbar
          boardName="Dealflow"
          // --- 4. Removed onProfileClick prop from Navbar ---
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="flex-grow p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 bg-slate-50/50 overflow-hidden">
          <KanbanColumn
            id="pending"
            config={COLUMN_CONFIG.pending}
            conversations={groupedConversations.pending}
            onCardClick={(c) => setSelectedConvId(c._id)}
          />
          <KanbanColumn
            id="ongoing"
            config={COLUMN_CONFIG.ongoing}
            conversations={groupedConversations.ongoing}
            onCardClick={(c) => setSelectedConvId(c._id)}
          />
          <KanbanColumn
            id="ready-to-review"
            config={COLUMN_CONFIG["ready-to-review"]}
            conversations={groupedConversations["ready-to-review"]}
            onCardClick={(c) => setSelectedConvId(c._id)}
          />
          <KanbanColumn
            id="successful"
            config={COLUMN_CONFIG.successful}
            conversations={groupedConversations.successful}
            onCardClick={(c) => setSelectedConvId(c._id)}
          />
          <KanbanColumn
            id="rejected"
            config={COLUMN_CONFIG.rejected}
            conversations={groupedConversations.rejected}
            onCardClick={(c) => setSelectedConvId(c._id)}
          />
        </main>

        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <ConversationDrawer
          conversation={fullConversation}
          onClose={handleCloseDrawer}
          onSendMessage={handleSendMessage}
          isSendingMessage={isSendingMessage}
          onMarkAsWon={handleMarkAsWon}
          onMarkAsLost={handleMarkAsLost}
        />

        {/* --- 5. Removed the ProfileDrawer component instance --- */}
      </div>
    );
  };

  const AppWrapper = () => <Home />;

  export default AppWrapper;