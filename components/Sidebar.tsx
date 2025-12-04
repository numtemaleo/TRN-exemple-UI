import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Folder, MessageSquare, MoreHorizontal, PanelLeftClose } from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    onNewChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, onNewChat }) => {
    return (
        <motion.div 
            initial={{ width: 260 }}
            animate={{ width: isOpen ? 260 : 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#171717] text-gray-300 h-screen flex flex-col border-r border-white/5 shrink-0 overflow-hidden whitespace-nowrap relative z-20"
        >
            <div className="w-[260px] flex flex-col h-full">
                {/* Header / Logo */}
                <div className="p-4 flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                        {/* Mini Orb Logo */}
                        <div className="w-8 h-8 relative flex items-center justify-center">
                            <motion.div
                                className="absolute inset-0 rounded-full blur-md opacity-40 bg-white"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            />
                            <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-[2] stroke-white">
                                <motion.circle cx="50" cy="50" r="45" 
                                    animate={{ rotate: -360 }} 
                                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                    className="opacity-30"
                                />
                                <motion.path d="M50 10 L90 90 H10 Z" 
                                    animate={{ rotate: 360 }} 
                                    style={{ transformOrigin: "50% 50%"}}
                                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                />
                            </svg>
                        </div>
                        <span className="text-white font-semibold text-lg tracking-wide">Trion</span>
                    </div>
                    <button onClick={onToggle} className="p-2 text-gray-500 hover:text-white transition-colors rounded-lg hover:bg-white/10">
                        <PanelLeftClose size={18} />
                    </button>
                </div>

                {/* Actions */}
                <div className="px-3 mb-4">
                    <button 
                        onClick={onNewChat}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-md bg-white text-black hover:bg-gray-200 transition-colors text-sm font-medium mb-2"
                    >
                        <Plus size={16} />
                        <span>Nouveau chat</span>
                    </button>
                    
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                            <Search size={14} className="text-gray-500" />
                        </div>
                        <input 
                            type="text" 
                            placeholder="Rechercher..." 
                            className="w-full bg-[#262626] text-sm text-white rounded-md pl-9 pr-3 py-2 border border-transparent focus:border-white/20 focus:outline-none transition-colors placeholder-gray-500"
                        />
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-3 space-y-6 custom-scrollbar">
                    
                    {/* Projects Section */}
                    <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Projets</h3>
                        <div className="space-y-0.5">
                            {['FLOW AGENT FRAMEWORK', 'Banking App', 'MCP Creation Tool', 'Phoenix Performance', 'Tchamba Franck'].map((project, i) => (
                                <button key={i} className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-[#262626] text-sm text-gray-300 transition-colors group">
                                    <Folder size={14} className="text-gray-400 group-hover:text-white" />
                                    <span className="truncate">{project}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* History Section */}
                    <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Hier</h3>
                        <div className="space-y-0.5">
                            {['Lien symbolique Laravel', 'TikTok Thumbnail Maker IA', 'Architecture Hexagonale', 'Refactoring Python'].map((chat, i) => (
                                <button key={i} className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-[#262626] text-sm text-gray-300 transition-colors group">
                                    <MessageSquare size={14} className="text-gray-400 group-hover:text-white" />
                                    <span className="truncate">{chat}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer / User Profile */}
                <div className="p-3 border-t border-white/5 mt-auto">
                    <button className="w-full flex items-center gap-3 px-2 py-3 rounded-md hover:bg-[#262626] transition-colors text-sm text-white">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                            TF
                        </div>
                        <div className="flex-1 text-left">
                            <div className="font-medium">Franck</div>
                            <div className="text-xs text-gray-500">Pro Plan</div>
                        </div>
                        <MoreHorizontal size={16} className="text-gray-500" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default Sidebar;