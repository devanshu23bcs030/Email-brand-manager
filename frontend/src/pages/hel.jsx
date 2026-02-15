// import React, { useEffect, useState, useMemo, createContext, useContext, useRef, useLayoutEffect } from "react";
// import axios from "axios";
// import { io } from "socket.io-client";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//     FiMessageSquare, FiLoader, FiSend, FiSun, FiMoon, FiClock,
//     FiCheckCircle, FiStar, FiXCircle, FiUser, FiThumbsUp, FiThumbsDown,
// } from "react-icons/fi";
// import { ProfileDrawer } from "../components/ProfileDrawer";
// import { useAuth } from "../components/AuthContext";


// const ThemeContext = createContext();
// const palettes = {
//     light: {
//         background: "bg-slate-100", text: "text-slate-800", textMuted: "text-slate-500", navbar: "bg-white/70 backdrop-blur-xl border-b border-slate-200", card: "bg-white", cardHover: "bg-white", drawer: "bg-white/90 backdrop-blur-2xl border-l border-slate-200", input: "bg-slate-200 border-slate-300 focus:border-blue-500 focus:ring-blue-500/20", bubbleBrand: "bg-slate-200 text-slate-800", bubbleCreator: "bg-gradient-to-br from-blue-500 to-purple-500 text-white", gradientFrom: "from-sky-400", gradientTo: "to-blue-500",
//     },
//     dark: {
//         background: "bg-black", text: "text-gray-200", textMuted: "text-gray-400", navbar: "bg-black/60 backdrop-blur-xl border-b border-zinc-800", card: "bg-zinc-900/80", cardHover: "bg-zinc-900/50", drawer: "bg-zinc-950/80 backdrop-blur-2xl border-l border-zinc-800", input: "bg-zinc-800/50 border-zinc-700 focus:border-violet-500 focus:ring-violet-500/30", bubbleBrand: "bg-zinc-800 text-gray-100", bubbleCreator: "bg-gradient-to-br from-blue-500 to-violet-600 text-white", gradientFrom: "from-purple-500", gradientTo: "to-violet-500",
//     },
// };
// const ThemeProvider = ({ children }) => {
//     const [darkMode, setDarkMode] = useState(true);
//     const theme = darkMode ? palettes.dark : palettes.light;
//     const toggleDarkMode = () => setDarkMode(!darkMode);
//     return (<ThemeContext.Provider value={{ darkMode, theme, toggleDarkMode }}>{children}</ThemeContext.Provider>);
// };
// export const useTheme = () => useContext(ThemeContext);

// // --- SOCKET & UTILITIES ---
// const socket = io("http://localhost:5000", { withCredentials: true });
// const formatDate = (dateString) => new Date(dateString).toLocaleDateString("en-US", { month: 'short', day: 'numeric' });
// const MESSAGES_PER_PAGE = 20;

// // --- CONFIGURATION OBJECT ---
// const COLUMN_CONFIG = {
//     pending: { title: "Sponsor", icon: <FiClock />, colors: "bg-amber-500/10 text-amber-400", gradient: "from-amber-400 to-amber-500" },
//     ongoing: { title: "Ongoing", icon: <FiSend />, colors: "bg-indigo-500/10 text-indigo-400", gradient: "from-indigo-400 to-indigo-500" },
//     'ready-to-review': { title: "Review", icon: <FiStar />, colors: "bg-sky-500/10 text-sky-400", gradient: "from-sky-400 to-sky-500" },
//     successful: { title: "Won", icon: <FiCheckCircle />, colors: "bg-green-500/10 text-green-400", gradient: "from-green-400 to-green-500" },
//     rejected: { title: "Lost", icon: <FiXCircle />, colors: "bg-red-500/10 text-red-400", gradient: "from-red-400 to-red-500" },
// };

// // --- ANIMATED BACKGROUND COMPONENT ---
// const AnimatedGradientBackground = () => {
//     const { theme } = useTheme();
//     return (
//         <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
//             <div className={`absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-radial ${theme.gradientFrom} ${theme.gradientTo} opacity-20 animate-spin-slow`} />
//         </div>
//     );
// };

// // --- CORE UI COMPONENTS ---
// const Navbar = ({ boardName, onProfileClick }) => {
//     const { theme, toggleDarkMode, darkMode } = useTheme();
//     return (
//         <header className={`w-full flex-shrink-0 flex items-center justify-between px-6 py-3 z-20 ${theme.navbar}`}>
//             <div className="flex items-center gap-3">
//                 <div className={`w-9 h-9 bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientTo} rounded-lg flex items-center justify-center shadow-lg`}>
//                     <FiMessageSquare className="text-white" size={18} />
//                 </div>
//                 <h1 className="text-xl font-bold tracking-tight">{boardName}</h1>
//             </div>
//             <div className="flex items-center gap-4">
//                 <button
//                     onClick={onProfileClick}
//                     className="p-2 rounded-full transition-colors duration-300 hover:bg-zinc-500/20"
//                     aria-label="Open Profile Settings"
//                 >
//                     <FiUser />
//                 </button>
//                 <button onClick={toggleDarkMode} className="p-2 rounded-full transition-colors duration-300 hover:bg-zinc-500/20">
//                     <AnimatePresence mode="wait">
//                         <motion.div key={darkMode ? "moon" : "sun"} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
//                             {darkMode ? <FiSun /> : <FiMoon />}
//                         </motion.div>
//                     </AnimatePresence>
//                 </button>
//             </div>
//         </header>
//     );
// };
// const LoadingSpinner = () => (<div className="flex flex-col items-center justify-center h-screen bg-black text-gray-400"><FiLoader className="animate-spin text-4xl text-violet-500" /><p className="text-lg font-medium mt-4">Loading Dealflow...</p></div>);

// // --- KANBAN BOARD COMPONENTS ---
// const ConversationCard = ({ conversation, onCardClick, gradient }) => {
//     const { theme } = useTheme();
//     return (
//         <motion.div
//             layout
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, scale: 0.95 }}
//             whileHover={{ scale: 1.03, y: -4 }}
//             transition={{ type: "spring", stiffness: 400, damping: 20 }}
//             onClick={() => onCardClick(conversation)}
//             className={`rounded-xl mb-3 w-full cursor-pointer transition-all duration-300 border border-transparent hover:border-zinc-700/50 p-3.5 relative overflow-hidden ${theme.card} shadow-sm hover:shadow-xl`}
//         >
//             <div className={`absolute top-0 left-0 h-1 w-full bg-gradient-to-r ${gradient}`} />
//             <div className="flex items-center gap-3 mb-2">
//                 <div className={`flex-shrink-0 w-8 h-8 rounded-full ${theme.bubbleBrand} flex items-center justify-center`}>
//                     <FiUser size={16} />
//                 </div>
//                 <div>
//                     <h4 className={`font-semibold text-sm truncate transition-colors duration-300 ${theme.text}`}>{conversation.subject}</h4>
//                     <p className={`text-xs ${theme.textMuted}`}>{conversation.participantEmail}</p>
//                 </div>
//             </div>

//             <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
//                 <p className={`text-xs px-2 py-1 rounded-full ${theme.bubbleBrand}`}>{conversation.status.replace(/-/g, ' ')}</p>
//                 <div className="flex items-center gap-1.5 text-xs text-gray-500">
//                     <FiClock size={12} />
//                     <span>{formatDate(conversation.lastActivity)}</span>
//                 </div>
//             </div>
//         </motion.div>
//     );
// };

// const KanbanColumn = ({ config, conversations, onCardClick }) => {
//     return (
//         <div className="h-full flex flex-col group">
//             <div className="flex items-center justify-between mb-4 p-2 rounded-md transition-all duration-300 group-hover:bg-zinc-800/50">
//                 <div className="flex items-center gap-2">
//                     <div className={`p-1.5 rounded-md ${config.colors}`}>{config.icon}</div>
//                     <h3 className="font-bold text-sm tracking-wide">{config.title}</h3>
//                 </div>
//                 <span className={`text-xs font-bold transition-colors duration-300 px-2 py-0.5 rounded-full ${config.colors}`}>{conversations.length}</span>
//             </div>
//             <div className="overflow-y-auto flex-grow custom-scrollbar pr-2 -mr-2">
//                 <AnimatePresence>
//                     {conversations.map(conv => (
//                         <ConversationCard key={conv._id} conversation={conv} onCardClick={onCardClick} gradient={config.gradient} />
//                     ))}
//                 </AnimatePresence>
//             </div>
//         </div>
//     );
// };

// const ConversationDrawer = ({ conversation, onClose, onSendMessage, isSendingMessage, onMarkAsWon, onMarkAsLost }) => {
//     const { theme } = useTheme();

//     useEffect(() => {
//         const handleKeyDown = (event) => { if (event.key === 'Escape') { onClose(); } };
//         document.addEventListener('keydown', handleKeyDown);
//         return () => { document.removeEventListener('keydown', handleKeyDown); };
//     }, [onClose]);

//     return (
//         <AnimatePresence>
//             {conversation && (
//                 <>
//                     <motion.div onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30" />
//                     <motion.div
//                         initial={{ x: "100%" }}
//                         animate={{ x: 0 }}
//                         exit={{ x: "100%" }}
//                         transition={{ type: "spring", stiffness: 400, damping: 40 }}
//                         className={`fixed top-0 right-0 h-full w-full max-w-2xl z-40 flex flex-col ${theme.drawer}`}
//                     >
//                         {!conversation.messages ? (
//                             <div className="flex items-center justify-center h-full"><FiLoader className="animate-spin text-4xl text-violet-500" /></div>
//                         ) : (
//                             <MessagePanel conversation={conversation} onClose={onClose} onSendMessage={onSendMessage} isSendingMessage={isSendingMessage} onMarkAsWon={onMarkAsWon} onMarkAsLost={onMarkAsLost} />
//                         )}
//                     </motion.div>
//                 </>
//             )}
//         </AnimatePresence>
//     );
// };

// const MessagePanel = ({ conversation, onClose, onSendMessage, isSendingMessage, onMarkAsWon, onMarkAsLost }) => {
//     const chatContainerRef = useRef(null);
//     const { theme } = useTheme();
//     const [visibleMessagesCount, setVisibleMessagesCount] = useState(MESSAGES_PER_PAGE);
//     const scrollHeightBeforeLoadingMore = useRef(null);

//     useEffect(() => {
//         setVisibleMessagesCount(MESSAGES_PER_PAGE);
//     }, [conversation._id]);

//     useEffect(() => {
//         if (chatContainerRef.current && scrollHeightBeforeLoadingMore.current === null) {
//             chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
//         }
//     }, [conversation?.messages]);

//     const visibleMessages = useMemo(() => {
//         return conversation.messages.slice(-visibleMessagesCount);
//     }, [conversation.messages, visibleMessagesCount]);

//     useLayoutEffect(() => {
//         const chatContainer = chatContainerRef.current;
//         if (chatContainer && scrollHeightBeforeLoadingMore.current !== null) {
//             chatContainer.scrollTop = chatContainer.scrollHeight - scrollHeightBeforeLoadingMore.current;
//             scrollHeightBeforeLoadingMore.current = null;
//         }
//     }, [visibleMessages]);

//     const handleShowMore = () => {
//         const chatContainer = chatContainerRef.current;
//         if (chatContainer) {
//             scrollHeightBeforeLoadingMore.current = chatContainer.scrollHeight;
//         }
//         setVisibleMessagesCount(prev => prev + MESSAGES_PER_PAGE);
//     };

//     const showActionButtons = !['successful', 'rejected', 'didnt-match'].includes(conversation.status);
//     const showMessageInput = !['rejected', 'didnt-match'].includes(conversation.status);
//     const hasMoreMessages = visibleMessagesCount < conversation.messages.length;

//     return <>
//         <header className={`flex items-center justify-between p-4 flex-shrink-0 ${theme.navbar} border-b-0`}>
//             <div className="flex-grow min-w-0">
//                 <h2 className="font-bold text-lg truncate">{conversation.subject}</h2>
//                 <p className={`text-sm mt-0.5 truncate ${theme.textMuted}`}>{conversation.participantEmail}</p>
//             </div>
//             <div className="flex items-center gap-2 flex-shrink-0 ml-4">
//                 {showActionButtons && (
//                     <>
//                         <button onClick={onMarkAsLost} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors">
//                             <FiThumbsDown size={16} /> Reject
//                         </button>
//                         <button onClick={onMarkAsWon} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-green-400 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors">
//                             <FiThumbsUp size={16} /> Finalize
//                         </button>
//                     </>
//                 )}
//                 <button onClick={onClose} className="p-2 rounded-full transition-all hover:bg-zinc-700/50"><FiXCircle /></button>
//             </div>
//         </header>
//         <div ref={chatContainerRef} className="flex-grow p-6 space-y-4 overflow-y-auto custom-scrollbar">
//             {hasMoreMessages && (
//                 <div className="text-center mb-4">
//                     <button
//                         onClick={handleShowMore}
//                         className="text-sm font-semibold text-violet-400 hover:text-violet-300 bg-zinc-800/50 hover:bg-zinc-800/80 px-4 py-2 rounded-full transition-colors"
//                     >
//                         Show More
//                     </button>
//                 </div>
//             )}
//             {visibleMessages.map((msg) => (
//                 <MessageBubble key={msg._id || msg.tempId} message={msg} />
//             ))}
//         </div>
//         {showMessageInput && (
//             <MessageInput onSend={onSendMessage} isSending={isSendingMessage} />
//         )}
//     </>
// };

// const MessageBubble = ({ message }) => {
//     const { theme } = useTheme();
//     const isCreator = message.sender === "creator";
//     return (
//         <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} className={`flex w-full ${isCreator ? "justify-end" : "justify-start"}`}>
//             <div className={`max-w-md lg:max-w-xl px-4 py-3 rounded-2xl shadow-md flex flex-col ${isCreator ? theme.bubbleCreator : theme.bubbleBrand}`}>
//                 <p className="text-sm whitespace-pre-wrap">{message.content}</p>
//             </div>
//         </motion.div>
//     );
// };

// const MessageInput = ({ onSend, isSending }) => {
//     const { theme } = useTheme();
//     const [message, setMessage] = useState("");
//     const textareaRef = useRef(null);

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (message.trim() && !isSending) {
//             onSend(message);
//             setMessage("");
//         }
//     };

//     useEffect(() => {
//         const textarea = textareaRef.current;
//         if (textarea) {
//             textarea.style.height = 'auto';
//             textarea.style.height = `${textarea.scrollHeight}px`;
//         }
//     }, [message]);

//     return (
//         <form onSubmit={handleSubmit} className={`p-4 border-t border-zinc-800 flex items-end gap-3 flex-shrink-0 ${theme.navbar} border-t-0`}>
//             <textarea
//                 ref={textareaRef}
//                 value={message}
//                 onChange={(e) => setMessage(e.target.value)}
//                 placeholder="Type a message..."
//                 rows="1"
//                 disabled={isSending}
//                 onKeyDown={(e) => {
//                     if (e.key === "Enter" && !e.shiftKey) {
//                         handleSubmit(e);
//                     }
//                 }}
//                 className={`flex-grow max-h-36 resize-none py-3 px-4 rounded-2xl border text-sm transition-all duration-200 focus:ring-2 ${theme.input} disabled:opacity-60`}
//             />
//             <button
//                 type="submit"
//                 disabled={!message.trim() || isSending}
//                 className={`p-3 rounded-full transition-all duration-300 flex items-center justify-center w-12 h-12 flex-shrink-0 bg-gradient-to-br from-blue-500 to-violet-600 text-white hover:opacity-90 disabled:from-zinc-700 disabled:to-zinc-800 disabled:cursor-not-allowed`}
//             >
//                 {isSending ? <FiLoader className="animate-spin" size={20} /> : <FiSend size={20} />}
//             </button>
//         </form>
//     );
// };

// // --- MAIN LOGIC COMPONENT ---
// const Home = () => {
//     const [conversations, setConversations] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [selectedConvId, setSelectedConvId] = useState(null);
//     const [fullConversation, setFullConversation] = useState(null);
//     const [isSendingMessage, setIsSendingMessage] = useState(false);
//     const { theme } = useTheme();
//     const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

//     const groupedConversations = useMemo(() => {
//         const groups = { pending: [], ongoing: [], 'ready-to-review': [], successful: [], rejected: [] };
//         conversations.forEach(conv => {
//             if (conv.status === 'didnt-match') {
//                 groups.rejected.push(conv);
//             } else if (groups[conv.status]) {
//                 groups[conv.status].push(conv);
//             }
//         });
//         for (const status in groups) {
//             groups[status].sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
//         }
//         return groups;
//     }, [conversations]);

//     useEffect(() => {
//         axios.get("http://localhost:5000/api/conversations", { withCredentials: true })
//             .then(res => setConversations(res.data))
//             .catch(err => console.error("Error fetching conversations:", err))
//             .finally(() => setLoading(false));

//         const onUpdate = (updatedConv) => {
//             setConversations(current =>
//                 current.map(c => (c._id === updatedConv._id ? { ...c, ...updatedConv } : c))
//             );
//         };

//         const onNew = (newConv) => {
//             setConversations(current => {
//                 if (current.some(c => c._id === newConv._id)) return current;
//                 return [newConv, ...current];
//             });
//         };

//         socket.on("conversationUpdated", onUpdate);
//         socket.on("newConversation", onNew);
//         return () => {
//             socket.off("conversationUpdated", onUpdate);
//             socket.off("newConversation", onNew);
//         };
//     }, []);

//     useEffect(() => {
//         if (selectedConvId) {
//             setFullConversation(null);
//             axios.get(`http://localhost:5000/api/conversations/${selectedConvId}`, { withCredentials: true })
//                 .then(res => setFullConversation(res.data))
//                 .catch(err => console.error("Error fetching full conversation:", err));
//         }
//     }, [selectedConvId]);

//     const handleSendMessage = async (messageContent) => {
//         if (!fullConversation) return;
//         setIsSendingMessage(true);
//         try {
//             const { data } = await axios.post(`http://localhost:5000/api/conversations/${fullConversation._id}/reply`, { message: messageContent },
//                 { withCredentials: true }
//             );
//             setFullConversation(prev => ({ ...prev, messages: [...prev.messages, data.data] }));
//         } catch (error) {
//             console.error("Failed to send message", error);
//         } finally {
//             setIsSendingMessage(false);
//         }
//     };

//     const handleUpdateStatus = async (convId, newStatus) => {
//         const originalStatus = conversations.find(c => c._id === convId)?.status;
//         setConversations(prev => prev.map(c => c._id === convId ? { ...c, status: newStatus } : c));
//         handleCloseDrawer();

//         try {
//             await axios.patch(`http://localhost:5000/api/conversations/${convId}/status`, { status: newStatus },
//                 { withCredentials: true }
//             );
//         } catch (error) {
//             console.error(`Failed to update status to ${newStatus}:`, error);
//             setConversations(prev => prev.map(c => c._id === convId ? { ...c, status: originalStatus } : c));
//         }
//     };
    
//     const handleCloseDrawer = () => {
//         setSelectedConvId(null);
//         setFullConversation(null);
//     };

//     const handleMarkAsWon = () => {
//         if (!fullConversation) return;
//         handleUpdateStatus(fullConversation._id, 'successful');
//     };

//     const handleMarkAsLost = () => {
//         if (!fullConversation) return;
//         handleUpdateStatus(fullConversation._id, 'rejected');
//     };

//     if (loading) return <LoadingSpinner />;

//     return (
//         <div className={`h-screen w-full flex flex-col overflow-hidden font-sans ${theme.background} ${theme.text} relative`}>
//             <AnimatedGradientBackground />
//             <Navbar boardName="Dealflow" onProfileClick={() => setIsProfileDrawerOpen(true)} />

//             <main className="flex-grow p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
//                 <KanbanColumn config={COLUMN_CONFIG.pending} conversations={groupedConversations.pending} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG.ongoing} conversations={groupedConversations.ongoing} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG['ready-to-review']} conversations={groupedConversations['ready-to-review']} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG.successful} conversations={groupedConversations.successful} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG.rejected} conversations={groupedConversations.rejected} onCardClick={(c) => setSelectedConvId(c._id)} />
//             </main>

//             <ConversationDrawer
//                 conversation={fullConversation}
//                 onClose={handleCloseDrawer}
//                 onSendMessage={handleSendMessage}
//                 isSendingMessage={isSendingMessage}
//                 onMarkAsWon={handleMarkAsWon}
//                 onMarkAsLost={handleMarkAsLost}
//             />

//             <ProfileDrawer
//                 isOpen={isProfileDrawerOpen}
//                 onClose={() => setIsProfileDrawerOpen(false)}
//             />
//         </div>
//     );
// };

// const AppWrapper = () => (
//     <ThemeProvider>
//         <Home />
//     </ThemeProvider>
// );

// export default AppWrapper;

// import React, { useEffect, useState, useMemo, createContext, useContext, useRef, useLayoutEffect } from "react";
// import axios from "axios";
// import { io } from "socket.io-client";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//     FiMessageSquare, FiLoader, FiSend, FiSun, FiMoon, FiClock,
//     FiCheckCircle, FiStar, FiXCircle, FiUser, FiThumbsUp, FiThumbsDown,
//     FiMenu
// } from "react-icons/fi";
// import { ProfileDrawer } from "../components/ProfileDrawer";
// import { useAuth } from "../components/AuthContext";
// import Sidebar from "../components/Sidebar.jsx";


// const ThemeContext = createContext();
// const palettes = {
//     light: {
//         background: "bg-slate-100", text: "text-slate-800", textMuted: "text-slate-500", navbar: "bg-white/70 backdrop-blur-xl border-b border-slate-200", card: "bg-white", cardHover: "bg-white", drawer: "bg-white/90 backdrop-blur-2xl border-l border-slate-200", input: "bg-slate-200 border-slate-300 focus:border-blue-500 focus:ring-blue-500/20", bubbleBrand: "bg-slate-200 text-slate-800", bubbleCreator: "bg-gradient-to-br from-blue-500 to-purple-500 text-white", gradientFrom: "from-sky-400", gradientTo: "to-blue-500",
//     },
//     dark: {
//         background: "bg-black", text: "text-gray-200", textMuted: "text-gray-400", navbar: "bg-black/60 backdrop-blur-xl border-b border-zinc-800", card: "bg-zinc-900/80", cardHover: "bg-zinc-900/50", drawer: "bg-zinc-950/80 backdrop-blur-2xl border-l border-zinc-800", input: "bg-zinc-800/50 border-zinc-700 focus:border-violet-500 focus:ring-violet-500/30", bubbleBrand: "bg-zinc-800 text-gray-100", bubbleCreator: "bg-gradient-to-br from-blue-500 to-violet-600 text-white", gradientFrom: "from-purple-500", gradientTo: "to-violet-500",
//     },
// };
// const ThemeProvider = ({ children }) => {
//     const [darkMode, setDarkMode] = useState(true);
//     const theme = darkMode ? palettes.dark : palettes.light;
//     const toggleDarkMode = () => setDarkMode(!darkMode);
//     return (<ThemeContext.Provider value={{ darkMode, theme, toggleDarkMode }}>{children}</ThemeContext.Provider>);
// };
// export const useTheme = () => useContext(ThemeContext);

// // --- SOCKET & UTILITIES ---
// const socket = io("http://localhost:5000", { withCredentials: true });
// const formatDate = (dateString) => new Date(dateString).toLocaleDateString("en-US", { month: 'short', day: 'numeric' });
// const MESSAGES_PER_PAGE = 20;

// // --- CONFIGURATION OBJECT ---
// const COLUMN_CONFIG = {
//     pending: { title: "Sponsor", icon: <FiClock />, colors: "bg-amber-500/10 text-amber-400", gradient: "from-amber-400 to-amber-500" },
//     ongoing: { title: "Ongoing", icon: <FiSend />, colors: "bg-indigo-500/10 text-indigo-400", gradient: "from-indigo-400 to-indigo-500" },
//     'ready-to-review': { title: "Review", icon: <FiStar />, colors: "bg-sky-500/10 text-sky-400", gradient: "from-sky-400 to-sky-500" },
//     successful: { title: "Won", icon: <FiCheckCircle />, colors: "bg-green-500/10 text-green-400", gradient: "from-green-400 to-green-500" },
//     rejected: { title: "Lost", icon: <FiXCircle />, colors: "bg-red-500/10 text-red-400", gradient: "from-red-400 to-red-500" },
// };

// // --- ANIMATED BACKGROUND COMPONENT ---
// const AnimatedGradientBackground = () => {
//     const { theme } = useTheme();
//     return (
//         <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
//             <div className={`absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-radial ${theme.gradientFrom} ${theme.gradientTo} opacity-20 animate-spin-slow`} />
//         </div>
//     );
// };

// // --- CORE UI COMPONENTS ---
// const Navbar = ({ boardName, onProfileClick, onMenuClick }) => {
//     const { theme, toggleDarkMode, darkMode } = useTheme();
//     return (
//         <header className={`w-full flex-shrink-0 flex items-center justify-between px-6 py-3 z-20 ${theme.navbar}`}>
//             <div className="flex items-center gap-3">
//                 <button
//                     onClick={onMenuClick}
//                     className="p-2 rounded-full transition-colors duration-300 hover:bg-zinc-500/20 lg:hidden"
//                     aria-label="Open Menu"
//                 >
//                     <FiMenu />
//                 </button>
//                 <div className={`w-9 h-9 bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientTo} rounded-lg flex items-center justify-center shadow-lg`}>
//                     <FiMessageSquare className="text-white" size={18} />
//                 </div>
//                 <h1 className="text-xl font-bold tracking-tight">{boardName}</h1>
//             </div>
//             <div className="flex items-center gap-4">
//                 <button
//                     onClick={onProfileClick}
//                     className="p-2 rounded-full transition-colors duration-300 hover:bg-zinc-500/20"
//                     aria-label="Open Profile Settings"
//                 >
//                     <FiUser />
//                 </button>
//                 <button onClick={toggleDarkMode} className="p-2 rounded-full transition-colors duration-300 hover:bg-zinc-500/20">
//                     <AnimatePresence mode="wait">
//                         <motion.div key={darkMode ? "moon" : "sun"} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
//                             {darkMode ? <FiSun /> : <FiMoon />}
//                         </motion.div>
//                     </AnimatePresence>
//                 </button>
//             </div>
//         </header>
//     );
// };
// const LoadingSpinner = () => (<div className="flex flex-col items-center justify-center h-screen bg-black text-gray-400"><FiLoader className="animate-spin text-4xl text-violet-500" /><p className="text-lg font-medium mt-4">Loading Dealflow...</p></div>);

// // --- KANBAN BOARD COMPONENTS ---
// const ConversationCard = ({ conversation, onCardClick, gradient }) => {
//     const { theme } = useTheme();
//     return (
//         <motion.div
//             layout
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, scale: 0.95 }}
//             whileHover={{ scale: 1.03, y: -4 }}
//             transition={{ type: "spring", stiffness: 400, damping: 20 }}
//             onClick={() => onCardClick(conversation)}
//             className={`rounded-xl mb-3 w-full cursor-pointer transition-all duration-300 border border-transparent hover:border-zinc-700/50 p-3.5 relative overflow-hidden ${theme.card} shadow-sm hover:shadow-xl`}
//         >
//             <div className={`absolute top-0 left-0 h-1 w-full bg-gradient-to-r ${gradient}`} />
//             <div className="flex items-center gap-3 mb-2">
//                 <div className={`flex-shrink-0 w-8 h-8 rounded-full ${theme.bubbleBrand} flex items-center justify-center`}>
//                     <FiUser size={16} />
//                 </div>
//                 <div>
//                     <h4 className={`font-semibold text-sm truncate transition-colors duration-300 ${theme.text}`}>{conversation.subject}</h4>
//                     <p className={`text-xs ${theme.textMuted}`}>{conversation.participantEmail}</p>
//                 </div>
//             </div>

//             <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
//                 <p className={`text-xs px-2 py-1 rounded-full ${theme.bubbleBrand}`}>{conversation.status.replace(/-/g, ' ')}</p>
//                 <div className="flex items-center gap-1.5 text-xs text-gray-500">
//                     <FiClock size={12} />
//                     <span>{formatDate(conversation.lastActivity)}</span>
//                 </div>
//             </div>
//         </motion.div>
//     );
// };

// const KanbanColumn = ({ config, conversations, onCardClick }) => {
//     return (
//         <div className="h-full flex flex-col group">
//             <div className="flex items-center justify-between mb-4 p-2 rounded-md transition-all duration-300 group-hover:bg-zinc-800/50">
//                 <div className="flex items-center gap-2">
//                     <div className={`p-1.5 rounded-md ${config.colors}`}>{config.icon}</div>
//                     <h3 className="font-bold text-sm tracking-wide">{config.title}</h3>
//                 </div>
//                 <span className={`text-xs font-bold transition-colors duration-300 px-2 py-0.5 rounded-full ${config.colors}`}>{conversations.length}</span>
//             </div>
//             <div className="overflow-y-auto flex-grow custom-scrollbar pr-2 -mr-2">
//                 <AnimatePresence>
//                     {conversations.map(conv => (
//                         <ConversationCard key={conv._id} conversation={conv} onCardClick={onCardClick} gradient={config.gradient} />
//                     ))}
//                 </AnimatePresence>
//             </div>
//         </div>
//     );
// };

// const ConversationDrawer = ({ conversation, onClose, onSendMessage, isSendingMessage, onMarkAsWon, onMarkAsLost }) => {
//     const { theme } = useTheme();

//     useEffect(() => {
//         const handleKeyDown = (event) => { if (event.key === 'Escape') { onClose(); } };
//         document.addEventListener('keydown', handleKeyDown);
//         return () => { document.removeEventListener('keydown', handleKeyDown); };
//     }, [onClose]);

//     return (
//         <AnimatePresence>
//             {conversation && (
//                 <>
//                     <motion.div onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30" />
//                     <motion.div
//                         initial={{ x: "100%" }}
//                         animate={{ x: 0 }}
//                         exit={{ x: "100%" }}
//                         transition={{ type: "spring", stiffness: 400, damping: 40 }}
//                         className={`fixed top-0 right-0 h-full w-full max-w-2xl z-40 flex flex-col ${theme.drawer}`}
//                     >
//                         {!conversation.messages ? (
//                             <div className="flex items-center justify-center h-full"><FiLoader className="animate-spin text-4xl text-violet-500" /></div>
//                         ) : (
//                             <MessagePanel conversation={conversation} onClose={onClose} onSendMessage={onSendMessage} isSendingMessage={isSendingMessage} onMarkAsWon={onMarkAsWon} onMarkAsLost={onMarkAsLost} />
//                         )}
//                     </motion.div>
//                 </>
//             )}
//         </AnimatePresence>
//     );
// };

// const MessagePanel = ({ conversation, onClose, onSendMessage, isSendingMessage, onMarkAsWon, onMarkAsLost }) => {
//     const chatContainerRef = useRef(null);
//     const { theme } = useTheme();
//     const [visibleMessagesCount, setVisibleMessagesCount] = useState(MESSAGES_PER_PAGE);
//     const scrollHeightBeforeLoadingMore = useRef(null);

//     useEffect(() => {
//         setVisibleMessagesCount(MESSAGES_PER_PAGE);
//     }, [conversation._id]);

//     useEffect(() => {
//         if (chatContainerRef.current && scrollHeightBeforeLoadingMore.current === null) {
//             chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
//         }
//     }, [conversation?.messages]);

//     const visibleMessages = useMemo(() => {
//         return conversation.messages.slice(-visibleMessagesCount);
//     }, [conversation.messages, visibleMessagesCount]);

//     useLayoutEffect(() => {
//         const chatContainer = chatContainerRef.current;
//         if (chatContainer && scrollHeightBeforeLoadingMore.current !== null) {
//             chatContainer.scrollTop = chatContainer.scrollHeight - scrollHeightBeforeLoadingMore.current;
//             scrollHeightBeforeLoadingMore.current = null;
//         }
//     }, [visibleMessages]);

//     const handleShowMore = () => {
//         const chatContainer = chatContainerRef.current;
//         if (chatContainer) {
//             scrollHeightBeforeLoadingMore.current = chatContainer.scrollHeight;
//         }
//         setVisibleMessagesCount(prev => prev + MESSAGES_PER_PAGE);
//     };

//     const showActionButtons = !['successful', 'rejected', 'didnt-match'].includes(conversation.status);
//     const showMessageInput = !['rejected', 'didnt-match'].includes(conversation.status);
//     const hasMoreMessages = visibleMessagesCount < conversation.messages.length;

//     return <>
//         <header className={`flex items-center justify-between p-4 flex-shrink-0 ${theme.navbar} border-b-0`}>
//             <div className="flex-grow min-w-0">
//                 <h2 className="font-bold text-lg truncate">{conversation.subject}</h2>
//                 <p className={`text-sm mt-0.5 truncate ${theme.textMuted}`}>{conversation.participantEmail}</p>
//             </div>
//             <div className="flex items-center gap-2 flex-shrink-0 ml-4">
//                 {showActionButtons && (
//                     <>
//                         <button onClick={onMarkAsLost} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors">
//                             <FiThumbsDown size={16} /> Reject
//                         </button>
//                         <button onClick={onMarkAsWon} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-green-400 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors">
//                             <FiThumbsUp size={16} /> Finalize
//                         </button>
//                     </>
//                 )}
//                 <button onClick={onClose} className="p-2 rounded-full transition-all hover:bg-zinc-700/50"><FiXCircle /></button>
//             </div>
//         </header>
//         <div ref={chatContainerRef} className="flex-grow p-6 space-y-4 overflow-y-auto custom-scrollbar">
//             {hasMoreMessages && (
//                 <div className="text-center mb-4">
//                     <button
//                         onClick={handleShowMore}
//                         className="text-sm font-semibold text-violet-400 hover:text-violet-300 bg-zinc-800/50 hover:bg-zinc-800/80 px-4 py-2 rounded-full transition-colors"
//                     >
//                         Show More
//                     </button>
//                 </div>
//             )}
//             {visibleMessages.map((msg) => (
//                 <MessageBubble key={msg._id || msg.tempId} message={msg} />
//             ))}
//         </div>
//         {showMessageInput && (
//             <MessageInput onSend={onSendMessage} isSending={isSendingMessage} />
//         )}
//     </>
// };

// const MessageBubble = ({ message }) => {
//     const { theme } = useTheme();
//     const isCreator = message.sender === "creator";
//     return (
//         <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} className={`flex w-full ${isCreator ? "justify-end" : "justify-start"}`}>
//             <div className={`max-w-md lg:max-w-xl px-4 py-3 rounded-2xl shadow-md flex flex-col ${isCreator ? theme.bubbleCreator : theme.bubbleBrand}`}>
//                 <p className="text-sm whitespace-pre-wrap">{message.content}</p>
//             </div>
//         </motion.div>
//     );
// };

// const MessageInput = ({ onSend, isSending }) => {
//     const { theme } = useTheme();
//     const [message, setMessage] = useState("");
//     const textareaRef = useRef(null);

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (message.trim() && !isSending) {
//             onSend(message);
//             setMessage("");
//         }
//     };

//     useEffect(() => {
//         const textarea = textareaRef.current;
//         if (textarea) {
//             textarea.style.height = 'auto';
//             textarea.style.height = `${textarea.scrollHeight}px`;
//         }
//     }, [message]);

//     return (
//         <form onSubmit={handleSubmit} className={`p-4 border-t border-zinc-800 flex items-end gap-3 flex-shrink-0 ${theme.navbar} border-t-0`}>
//             <textarea
//                 ref={textareaRef}
//                 value={message}
//                 onChange={(e) => setMessage(e.target.value)}
//                 placeholder="Type a message..."
//                 rows="1"
//                 disabled={isSending}
//                 onKeyDown={(e) => {
//                     if (e.key === "Enter" && !e.shiftKey) {
//                         handleSubmit(e);
//                     }
//                 }}
//                 className={`flex-grow max-h-36 resize-none py-3 px-4 rounded-2xl border text-sm transition-all duration-200 focus:ring-2 ${theme.input} disabled:opacity-60`}
//             />
//             <button
//                 type="submit"
//                 disabled={!message.trim() || isSending}
//                 className={`p-3 rounded-full transition-all duration-300 flex items-center justify-center w-12 h-12 flex-shrink-0 bg-gradient-to-br from-blue-500 to-violet-600 text-white hover:opacity-90 disabled:from-zinc-700 disabled:to-zinc-800 disabled:cursor-not-allowed`}
//             >
//                 {isSending ? <FiLoader className="animate-spin" size={20} /> : <FiSend size={20} />}
//             </button>
//         </form>
//     );
// };

// // --- MAIN LOGIC COMPONENT ---
// const Home = () => {
//     const [conversations, setConversations] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [selectedConvId, setSelectedConvId] = useState(null);
//     const [fullConversation, setFullConversation] = useState(null);
//     const [isSendingMessage, setIsSendingMessage] = useState(false);
//     const { theme } = useTheme();
//     const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
//     const [isSidebarOpen, setIsSidebarOpen] = useState(false);

//     const groupedConversations = useMemo(() => {
//         const groups = { pending: [], ongoing: [], 'ready-to-review': [], successful: [], rejected: [] };
//         conversations.forEach(conv => {
//             if (conv.status === 'didnt-match') {
//                 groups.rejected.push(conv);
//             } else if (groups[conv.status]) {
//                 groups[conv.status].push(conv);
//             }
//         });
//         for (const status in groups) {
//             groups[status].sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
//         }
//         return groups;
//     }, [conversations]);

//     useEffect(() => {
//         axios.get("http://localhost:5000/api/conversations", { withCredentials: true })
//             .then(res => setConversations(res.data))
//             .catch(err => console.error("Error fetching conversations:", err))
//             .finally(() => setLoading(false));

//         const onUpdate = (updatedConv) => {
//             setConversations(current =>
//                 current.map(c => (c._id === updatedConv._id ? { ...c, ...updatedConv } : c))
//             );
//         };

//         const onNew = (newConv) => {
//             setConversations(current => {
//                 if (current.some(c => c._id === newConv._id)) return current;
//                 return [newConv, ...current];
//             });
//         };

//         socket.on("conversationUpdated", onUpdate);
//         socket.on("newConversation", onNew);
//         return () => {
//             socket.off("conversationUpdated", onUpdate);
//             socket.off("newConversation", onNew);
//         };
//     }, []);

//     useEffect(() => {
//         if (selectedConvId) {
//             setFullConversation(null);
//             axios.get(`http://localhost:5000/api/conversations/${selectedConvId}`, { withCredentials: true })
//                 .then(res => setFullConversation(res.data))
//                 .catch(err => console.error("Error fetching full conversation:", err));
//         }
//     }, [selectedConvId]);

//     const handleSendMessage = async (messageContent) => {
//         if (!fullConversation) return;
//         setIsSendingMessage(true);
//         try {
//             const { data } = await axios.post(`http://localhost:5000/api/conversations/${fullConversation._id}/reply`, { message: messageContent },
//                 { withCredentials: true }
//             );
//             setFullConversation(prev => ({ ...prev, messages: [...prev.messages, data.data] }));
//         } catch (error) {
//             console.error("Failed to send message", error);
//         } finally {
//             setIsSendingMessage(false);
//         }
//     };

//     const handleUpdateStatus = async (convId, newStatus) => {
//         const originalStatus = conversations.find(c => c._id === convId)?.status;
//         setConversations(prev => prev.map(c => c._id === convId ? { ...c, status: newStatus } : c));
//         handleCloseDrawer();

//         try {
//             await axios.patch(`http://localhost:5000/api/conversations/${convId}/status`, { status: newStatus },
//                 { withCredentials: true }
//             );
//         } catch (error) {
//             console.error(`Failed to update status to ${newStatus}:`, error);
//             setConversations(prev => prev.map(c => c._id === convId ? { ...c, status: originalStatus } : c));
//         }
//     };
    
//     const handleCloseDrawer = () => {
//         setSelectedConvId(null);
//         setFullConversation(null);
//     };

//     const handleMarkAsWon = () => {
//         if (!fullConversation) return;
//         handleUpdateStatus(fullConversation._id, 'successful');
//     };

//     const handleMarkAsLost = () => {
//         if (!fullConversation) return;
//         handleUpdateStatus(fullConversation._id, 'rejected');
//     };

//     if (loading) return <LoadingSpinner />;

//     return (
//         <div className={`h-screen w-full flex flex-col overflow-hidden font-sans ${theme.background} ${theme.text} relative`}>
//             <AnimatedGradientBackground />
//             <Navbar 
//                 boardName="Dealflow" 
//                 onProfileClick={() => setIsProfileDrawerOpen(true)}
//                 onMenuClick={() => setIsSidebarOpen(true)}
//             />

//             <main className="flex-grow p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
//                 <KanbanColumn config={COLUMN_CONFIG.pending} conversations={groupedConversations.pending} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG.ongoing} conversations={groupedConversations.ongoing} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG['ready-to-review']} conversations={groupedConversations['ready-to-review']} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG.successful} conversations={groupedConversations.successful} onCardClick={(c) => setSelectedConvId(c._id)} />
//                 <KanbanColumn config={COLUMN_CONFIG.rejected} conversations={groupedConversations.rejected} onCardClick={(c) => setSelectedConvId(c._id)} />
//             </main>

//             {/* Sidebar */}
//             <AnimatePresence>
//                 {isSidebarOpen && (
//                     <Sidebar 
//                         isOpen={isSidebarOpen} 
//                         onClose={() => setIsSidebarOpen(false)} 
//                     />
//                 )}
//             </AnimatePresence>

//             <ConversationDrawer
//                 conversation={fullConversation}
//                 onClose={handleCloseDrawer}
//                 onSendMessage={handleSendMessage}
//                 isSendingMessage={isSendingMessage}
//                 onMarkAsWon={handleMarkAsWon}
//                 onMarkAsLost={handleMarkAsLost}
//             />

//             <ProfileDrawer
//                 isOpen={isProfileDrawerOpen}
//                 onClose={() => setIsProfileDrawerOpen(false)}
//             />
//         </div>
//     );
// };

// const AppWrapper = () => (
//     <ThemeProvider>
//         <Home />
//     </ThemeProvider>
// );

// export default AppWrapper;



import React, { useEffect, useState, useMemo, createContext, useContext, useRef, useLayoutEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import {
    FiMessageSquare, FiLoader, FiSend, FiClock,
    FiCheckCircle, FiStar, FiXCircle, FiUser, FiThumbsUp, FiThumbsDown,
    FiMenu
} from "react-icons/fi";
import { ProfileDrawer } from "../components/ProfileDrawer";
import { useAuth } from "../components/AuthContext";
import Sidebar from "../components/Sidebar.jsx";

// Force light theme styles to override browser dark mode
const forcelightThemeStyle = {
    colorScheme: 'light',
    backgroundColor: '#ffffff',
    color: '#1f2937'
};

// --- SOCKET & UTILITIES ---
const socket = io("http://localhost:5000", { withCredentials: true });
const formatDate = (dateString) => new Date(dateString).toLocaleDateString("en-US", { month: 'short', day: 'numeric' });
const MESSAGES_PER_PAGE = 20;

// --- CONFIGURATION OBJECT (Updated for new theme with softer colors) ---
const COLUMN_CONFIG = {
    pending: { title: "Sponsor", icon: <FiClock />, colors: "text-amber-700 bg-amber-50", headerBorder: "border-amber-200", cardBorder: "border-amber-100" },
    ongoing: { title: "Ongoing", icon: <FiSend />, colors: "text-blue-700 bg-blue-50", headerBorder: "border-blue-200", cardBorder: "border-blue-100" },
    'ready-to-review': { title: "Review", icon: <FiStar />, colors: "text-purple-700 bg-purple-50", headerBorder: "border-purple-200", cardBorder: "border-purple-100" },
    successful: { title: "Won", icon: <FiCheckCircle />, colors: "text-green-700 bg-green-50", headerBorder: "border-green-200", cardBorder: "border-green-100" },
    rejected: { title: "Lost", icon: <FiXCircle />, colors: "text-red-700 bg-red-50", headerBorder: "border-red-200", cardBorder: "border-red-100" },
};

// --- CORE UI COMPONENTS (Updated for new clean theme) ---
const Navbar = ({ boardName, onProfileClick, onMenuClick }) => {
    return (
        <header
    className="w-full flex-shrink-0 flex items-center justify-between px-8 py-4 z-20 border-b"
    style={{
        ...forcelightThemeStyle,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        borderColor: '#f3f4f6'
    }}
>
    <div className="flex items-center gap-4">
        <button
            onClick={onMenuClick}
            className="p-2 rounded-xl transition-all duration-200"
            style={{ color: '#6b7280', backgroundColor: 'transparent' }}
            onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#f9fafb';
                e.target.style.color = '#1f2937';
            }}
            onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#6b7280';
            }}
            aria-label="Open Menu"
        >
            <FiMenu size={20} />
        </button>
        <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
            style={{
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.25)'
            }}
        >
            <FiMessageSquare style={{ color: '#ffffff' }} size={20} />
        </div>
        <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: '#1f2937' }}
        >
            {boardName}
        </h1>
    </div>
    <div className="flex items-center gap-3">
        <button
            onClick={onProfileClick}
            className="p-2 rounded-xl transition-all duration-200"
            style={{ color: '#6b7280', backgroundColor: 'transparent' }}
            onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#f9fafb';
                e.target.style.color = '#1f2937';
            }}
            onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#6b7280';
            }}
            aria-label="Open Profile Settings"
        >
            <FiUser size={20} />
        </button>
    </div>
</header>
    );
};

const LoadingSpinner = () => (
    <div 
        className="flex flex-col items-center justify-center h-screen"
        style={{
            ...forcelightThemeStyle,
            background: 'linear-gradient(135deg, #f9fafb, #ffffff, #f3f4f6)'
        }}
    >
        <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg mb-4"
            style={{
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.25)'
            }}
        >
            <FiLoader className="animate-spin" style={{ color: '#ffffff' }} size={24} />
        </div>
        <p className="text-lg font-medium" style={{ color: '#374151' }}>Loading Dealflow...</p>
    </div>
);

// --- KANBAN BOARD COMPONENTS (Updated for cleaner, more modern look) ---
const ConversationCard = ({ conversation, onCardClick }) => {
    const config = COLUMN_CONFIG[conversation.status === 'didnt-match' ? 'rejected' : conversation.status] || COLUMN_CONFIG.pending;
    
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            onClick={() => onCardClick(conversation)}
            className={`rounded-2xl mb-4 w-full cursor-pointer transition-all duration-300 border-2 ${config.cardBorder} p-4 bg-white shadow-sm hover:shadow-xl hover:shadow-blue-500/10 hover:border-blue-200`}
        >
            <div className="flex items-center gap-3 mb-3">
                <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
                    <FiUser size={18} className="text-gray-500" />
                </div>
                <div className="flex-grow min-w-0">
                    <h4 className="font-semibold text-sm truncate text-gray-800 leading-snug">{conversation.subject}</h4>
                    <p className="text-xs text-gray-500 truncate">{conversation.participantEmail}</p>
                </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${config.colors} capitalize`}>
                    {conversation.status.replace(/-/g, ' ')}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <FiClock size={12} />
                    <span>{formatDate(conversation.lastActivity)}</span>
                </div>
            </div>
        </motion.div>
    );
};

const KanbanColumn = ({ config, conversations, onCardClick }) => {
    return (
        <div 
            className="h-full flex flex-col rounded-2xl shadow-sm"
            style={{
                ...forcelightThemeStyle,
                backgroundColor: '#ffffff',
                border: '1px solid #f3f4f6'
            }}
        >
            <div 
                className="flex items-center justify-between mb-4 p-4 border-b-2 rounded-t-2xl"
                style={{
                    borderColor: config.headerBorder.replace('border-', '').replace('-200', '') === 'amber' ? '#fde68a' :
                                config.headerBorder.replace('border-', '').replace('-200', '') === 'blue' ? '#bfdbfe' :
                                config.headerBorder.replace('border-', '').replace('-200', '') === 'purple' ? '#ddd6fe' :
                                config.headerBorder.replace('border-', '').replace('-200', '') === 'green' ? '#bbf7d0' : '#fecaca',
                    background: `linear-gradient(90deg, ${
                        config.colors.includes('amber') ? 'rgba(255, 251, 235, 0.3)' :
                        config.colors.includes('blue') ? 'rgba(239, 246, 255, 0.3)' :
                        config.colors.includes('purple') ? 'rgba(245, 243, 255, 0.3)' :
                        config.colors.includes('green') ? 'rgba(240, 253, 244, 0.3)' : 'rgba(254, 242, 242, 0.3)'
                    }, rgba(255, 255, 255, 0.1))`
                }}
            >
                <div className="flex items-center gap-3">
                    <div 
                        className="p-2 rounded-xl"
                        style={{
                            color: config.colors.includes('amber') ? '#d97706' :
                                   config.colors.includes('blue') ? '#2563eb' :
                                   config.colors.includes('purple') ? '#7c3aed' :
                                   config.colors.includes('green') ? '#16a34a' : '#dc2626',
                            backgroundColor: config.colors.includes('amber') ? '#fffbeb' :
                                           config.colors.includes('blue') ? '#eff6ff' :
                                           config.colors.includes('purple') ? '#f5f3ff' :
                                           config.colors.includes('green') ? '#f0fdf4' : '#fef2f2'
                        }}
                    >
                        {config.icon}
                    </div>
                    <h3 className="font-bold text-base tracking-wide" style={{ color: '#374151' }}>
                        {config.title}
                    </h3>
                </div>
                <span 
                    className="text-xs font-bold px-2.5 py-1 rounded-full ring-1 ring-opacity-20"
                    style={{
                        color: config.colors.includes('amber') ? '#d97706' :
                               config.colors.includes('blue') ? '#2563eb' :
                               config.colors.includes('purple') ? '#7c3aed' :
                               config.colors.includes('green') ? '#16a34a' : '#dc2626',
                        backgroundColor: config.colors.includes('amber') ? '#fffbeb' :
                                       config.colors.includes('blue') ? '#eff6ff' :
                                       config.colors.includes('purple') ? '#f5f3ff' :
                                       config.colors.includes('green') ? '#f0fdf4' : '#fef2f2',
                        ringColor: 'currentColor'
                    }}
                >
                    {conversations.length}
                </span>
            </div>
            <div className="overflow-y-auto flex-grow custom-scrollbar px-4 pb-4">
                <AnimatePresence>
                    {conversations.map(conv => (
                        <ConversationCard key={conv._id} conversation={conv} onCardClick={onCardClick} />
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

const ConversationDrawer = ({ conversation, onClose, onSendMessage, isSendingMessage, onMarkAsWon, onMarkAsLost }) => {
    useEffect(() => {
        const handleKeyDown = (event) => { if (event.key === 'Escape') { onClose(); } };
        document.addEventListener('keydown', handleKeyDown);
        return () => { document.removeEventListener('keydown', handleKeyDown); };
    }, [onClose]);

    return (
        <AnimatePresence>
            {conversation && (
                <>
                    <motion.div onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 bg-black/20 backdrop-blur-md z-30" />
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="fixed top-0 right-0 h-full w-full max-w-3xl z-40 flex flex-col bg-white border-l border-gray-200 shadow-2xl"
                    >
                        {!conversation.messages ? (
                            <div className="flex items-center justify-center h-full">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                                    <FiLoader className="animate-spin text-white" size={24} />
                                </div>
                            </div>
                        ) : (
                            <MessagePanel conversation={conversation} onClose={onClose} onSendMessage={onSendMessage} isSendingMessage={isSendingMessage} onMarkAsWon={onMarkAsWon} onMarkAsLost={onMarkAsLost} />
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

const MessagePanel = ({ conversation, onClose, onSendMessage, isSendingMessage, onMarkAsWon, onMarkAsLost }) => {
    const chatContainerRef = useRef(null);
    const [visibleMessagesCount, setVisibleMessagesCount] = useState(MESSAGES_PER_PAGE);
    const scrollHeightBeforeLoadingMore = useRef(null);

    useEffect(() => {
        setVisibleMessagesCount(MESSAGES_PER_PAGE);
    }, [conversation._id]);

    useEffect(() => {
        if (chatContainerRef.current && scrollHeightBeforeLoadingMore.current === null) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [conversation?.messages]);

    const visibleMessages = useMemo(() => {
        return conversation.messages.slice(-visibleMessagesCount);
    }, [conversation.messages, visibleMessagesCount]);

    useLayoutEffect(() => {
        const chatContainer = chatContainerRef.current;
        if (chatContainer && scrollHeightBeforeLoadingMore.current !== null) {
            chatContainer.scrollTop = chatContainer.scrollHeight - scrollHeightBeforeLoadingMore.current;
            scrollHeightBeforeLoadingMore.current = null;
        }
    }, [visibleMessages]);

    const handleShowMore = () => {
        const chatContainer = chatContainerRef.current;
        if (chatContainer) {
            scrollHeightBeforeLoadingMore.current = chatContainer.scrollHeight;
        }
        setVisibleMessagesCount(prev => prev + MESSAGES_PER_PAGE);
    };

    const showActionButtons = !['successful', 'rejected', 'didnt-match'].includes(conversation.status);
    const showMessageInput = !['rejected', 'didnt-match'].includes(conversation.status);
    const hasMoreMessages = visibleMessagesCount < conversation.messages.length;

    return <>
        <header className="flex items-center justify-between p-6 flex-shrink-0 bg-white border-b border-gray-100">
            <div className="flex-grow min-w-0">
                <h2 className="font-bold text-xl truncate text-gray-800">{conversation.subject}</h2>
                <p className="text-sm mt-1 truncate text-gray-500">{conversation.participantEmail}</p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                {showActionButtons && (
                    <>
                        <button onClick={onMarkAsLost} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all duration-200 border border-red-100">
                            <FiThumbsDown size={16} /> Reject
                        </button>
                        <button onClick={onMarkAsWon} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-green-600 bg-green-50 hover:bg-green-100 rounded-xl transition-all duration-200 border border-green-100">
                            <FiThumbsUp size={16} /> Finalize
                        </button>
                    </>
                )}
                <button onClick={onClose} className="p-2.5 rounded-xl transition-all duration-200 text-gray-500 hover:bg-gray-50"><FiXCircle size={20} /></button>
            </div>
        </header>
        <div ref={chatContainerRef} className="flex-grow p-6 space-y-4 overflow-y-auto custom-scrollbar bg-gray-50">
            {hasMoreMessages && (
                <div className="text-center mb-6">
                    <button
                        onClick={handleShowMore}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700 bg-white hover:bg-gray-50 px-5 py-2.5 rounded-xl transition-all duration-200 border border-gray-200 shadow-sm"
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
};

const MessageBubble = ({ message }) => {
    const isCreator = message.sender === "creator";
    const bubbleClasses = isCreator
        ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25"
        : "bg-white text-gray-800 border border-gray-200 shadow-sm";

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} className={`flex w-full ${isCreator ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-md lg:max-w-xl px-5 py-3.5 rounded-2xl flex flex-col ${bubbleClasses}`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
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
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [message]);

    return (
        <form onSubmit={handleSubmit} className="p-6 border-t border-gray-100 flex items-end gap-4 flex-shrink-0 bg-white">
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
                className="flex-grow max-h-36 resize-none py-3.5 px-4 rounded-2xl border text-sm transition-all duration-200 focus:ring-2 disabled:opacity-60 bg-gray-50 border-gray-200 text-gray-800 focus:border-blue-500 focus:ring-blue-500/20 focus:bg-white"
            />
            <button
                type="submit"
                disabled={!message.trim() || isSending}
                className="p-3.5 rounded-2xl transition-all duration-200 flex items-center justify-center w-14 h-14 flex-shrink-0 bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg shadow-blue-500/25 disabled:shadow-none"
            >
                {isSending ? <FiLoader className="animate-spin" size={22} /> : <FiSend size={22} />}
            </button>
        </form>
    );
};

// --- MAIN LOGIC COMPONENT (Updated with new clean background and spacing) ---
const Home = () => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedConvId, setSelectedConvId] = useState(null);
    const [fullConversation, setFullConversation] = useState(null);
    const [isSendingMessage, setIsSendingMessage] = useState(false);
    const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const groupedConversations = useMemo(() => {
        const groups = { pending: [], ongoing: [], 'ready-to-review': [], successful: [], rejected: [] };
        conversations.forEach(conv => {
            if (conv.status === 'didnt-match') {
                groups.rejected.push(conv);
            } else if (groups[conv.status]) {
                groups[conv.status].push(conv);
            }
        });
        for (const status in groups) {
            groups[status].sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
        }
        return groups;
    }, [conversations]);

    useEffect(() => {
        axios.get("http://localhost:5000/api/conversations", { withCredentials: true })
            .then(res => setConversations(res.data))
            .catch(err => console.error("Error fetching conversations:", err))
            .finally(() => setLoading(false));

        const onUpdate = (updatedConv) => {
            setConversations(current =>
                current.map(c => (c._id === updatedConv._id ? { ...c, ...updatedConv } : c))
            );
        };

        const onNew = (newConv) => {
            setConversations(current => {
                if (current.some(c => c._id === newConv._id)) return current;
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
            axios.get(`http://localhost:5000/api/conversations/${selectedConvId}`, { withCredentials: true })
                .then(res => setFullConversation(res.data))
                .catch(err => console.error("Error fetching full conversation:", err));
        }
    }, [selectedConvId]);

    const handleSendMessage = async (messageContent) => {
        if (!fullConversation) return;
        setIsSendingMessage(true);
        try {
            const { data } = await axios.post(`http://localhost:5000/api/conversations/${fullConversation._id}/reply`, { message: messageContent },
                { withCredentials: true }
            );
            setFullConversation(prev => ({ ...prev, messages: [...prev.messages, data.data] }));
        } catch (error) {
            console.error("Failed to send message", error);
        } finally {
            setIsSendingMessage(false);
        }
    };

    const handleUpdateStatus = async (convId, newStatus) => {
        const originalStatus = conversations.find(c => c._id === convId)?.status;
        setConversations(prev => prev.map(c => c._id === convId ? { ...c, status: newStatus } : c));
        handleCloseDrawer();

        try {
            await axios.patch(`http://localhost:5000/api/conversations/${convId}/status`, { status: newStatus },
                { withCredentials: true }
            );
        } catch (error) {
            console.error(`Failed to update status to ${newStatus}:`, error);
            setConversations(prev => prev.map(c => c._id === convId ? { ...c, status: originalStatus } : c));
        }
    };

    const handleCloseDrawer = () => {
        setSelectedConvId(null);
        setFullConversation(null);
    };

    const handleMarkAsWon = () => {
        if (!fullConversation) return;
        handleUpdateStatus(fullConversation._id, 'successful');
    };

    const handleMarkAsLost = () => {
        if (!fullConversation) return;
        handleUpdateStatus(fullConversation._id, 'rejected');
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div 
            className="h-screen w-full flex flex-col overflow-hidden font-sans"
            style={{
                ...forcelightThemeStyle,
                background: 'linear-gradient(135deg, #f9fafb, #ffffff, #f3f4f6)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
            }}
        >
            <Navbar
                boardName="Dealflow"
                onProfileClick={() => setIsProfileDrawerOpen(true)}
                onMenuClick={() => setIsSidebarOpen(true)}
            />

            <main 
                className="flex-grow p-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 max-w-screen-2xl mx-auto w-full"
                style={forcelightThemeStyle}
            >
                <KanbanColumn config={COLUMN_CONFIG.pending} conversations={groupedConversations.pending} onCardClick={(c) => setSelectedConvId(c._id)} />
                <KanbanColumn config={COLUMN_CONFIG.ongoing} conversations={groupedConversations.ongoing} onCardClick={(c) => setSelectedConvId(c._id)} />
                <KanbanColumn config={COLUMN_CONFIG['ready-to-review']} conversations={groupedConversations['ready-to-review']} onCardClick={(c) => setSelectedConvId(c._id)} />
                <KanbanColumn config={COLUMN_CONFIG.successful} conversations={groupedConversations.successful} onCardClick={(c) => setSelectedConvId(c._id)} />
                <KanbanColumn config={COLUMN_CONFIG.rejected} conversations={groupedConversations.rejected} onCardClick={(c) => setSelectedConvId(c._id)} />
            </main>

            {/* Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <ConversationDrawer
                conversation={fullConversation}
                onClose={handleCloseDrawer}
                onSendMessage={handleSendMessage}
                isSendingMessage={isSendingMessage}
                onMarkAsWon={handleMarkAsWon}
                onMarkAsLost={handleMarkAsLost}
            />

            <ProfileDrawer
                isOpen={isProfileDrawerOpen}
                onClose={() => setIsProfileDrawerOpen(false)}
            />
        </div>
    );
};

// --- APP WRAPPER ---
const AppWrapper = () => (
    <Home />
);

export default AppWrapper;