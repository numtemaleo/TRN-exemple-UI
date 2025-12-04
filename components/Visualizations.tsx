import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MemoryNode, ChainOfReasonStep, EthicsPrinciple, Triad } from '../types';
import { CheckCircle2 } from 'lucide-react';

// --- Graph Visualization for Associative Memory ---
export const NodeGraph: React.FC<{ nodes: MemoryNode[] }> = ({ nodes }) => {
    return (
        <div className="relative w-full h-full min-h-[120px] flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Simple connections visualization */}
                {nodes.map((node, i) => (
                     nodes.slice(i + 1).map((target, j) => (
                        <motion.line
                            key={`${node.id}-${target.id}`}
                            x1={`${20 + (i * 20)}%`}
                            y1={`${30 + (i % 2) * 40}%`}
                            x2={`${20 + ((i + 1 + j) * 20)}%`}
                            y2={`${30 + ((i + 1 + j) % 2) * 40}%`}
                            stroke="rgba(0,0,0,0.1)"
                            strokeWidth="1"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1 }}
                        />
                     ))
                ))}
            </svg>
            
            {nodes.map((node, i) => (
                <motion.div
                    key={node.id}
                    className="absolute w-3 h-3 bg-neutral-800 rounded-full shadow-sm z-10"
                    style={{
                        left: `${20 + (i * 20)}%`,
                        top: `${30 + (i % 2) * 40}%`,
                    }}
                    animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
                >
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-neutral-700 whitespace-nowrap font-bold bg-white/50 px-1 rounded backdrop-blur-sm">
                        {node.concept}
                    </span>
                </motion.div>
            ))}
        </div>
    );
};

// --- List Visualization for Chain of Reason ---
export const StepsList: React.FC<{ steps: ChainOfReasonStep[] }> = ({ steps }) => {
    const isComplete = steps.length > 0 && steps.every(s => s.status === 'completed');

    return (
        <div className="flex flex-col gap-2 w-full h-full">
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {steps.map((step) => (
                    <motion.div
                        key={step.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border shadow-sm transition-colors ${
                            step.status === 'active' ? 'bg-white border-black/10' : 'bg-white/40 border-black/5'
                        }`}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                    >
                        <div className={`w-2 h-2 shrink-0 rounded-full ${step.status === 'completed' ? 'bg-black' : step.status === 'active' ? 'bg-neutral-500 animate-pulse' : 'bg-neutral-200'}`} />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-neutral-800 truncate">{step.step}</p>
                            {step.status === 'active' && (
                                <p className="text-[10px] text-neutral-500 truncate">{step.description}</p>
                            )}
                            <div className="w-full bg-neutral-200 h-1 mt-1.5 rounded-full overflow-hidden">
                                <motion.div 
                                    className="h-full bg-black"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${step.confidence * 100}%` }}
                                />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* SYNTHESIS BLOCK (New Feature) */}
            <AnimatePresence>
                {isComplete && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        className="mt-2 p-3 bg-neutral-900 rounded-xl text-white shadow-lg shrink-0"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <CheckCircle2 size={12} className="text-green-400" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Synthèse Noyau</span>
                        </div>
                        <p className="text-xs leading-relaxed font-light text-neutral-200">
                            Processus cognitif finalisé. Convergence optimale vers une réponse structurée. Validé par éthique dynamique.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Bar Visualization for Ethics ---
export const EthicsBars: React.FC<{ principles: EthicsPrinciple[] }> = ({ principles }) => {
    return (
        <div className="flex flex-col gap-3 w-full justify-center">
            {principles.map((p) => (
                <div key={p.name} className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] uppercase tracking-wider text-neutral-500 font-medium">
                        <span>{p.name}</span>
                        <span>{(p.weight * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                        <motion.div
                            className={`h-full rounded-full ${p.status === 'safe' ? 'bg-neutral-800' : p.status === 'warning' ? 'bg-neutral-500' : 'bg-red-500'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${p.weight * 100}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- Triad Visualization (∆∞Ο) ---
export const TriadVisualizer: React.FC<{ triad: Triad }> = ({ triad }) => {
    const cx = 50;
    const cy = 60;
    const tx = 50 + (triad.theta * 40) - (triad.delta * 40);
    const ty = 50 - (triad.infinity * 40) + (triad.theta * 20) + (triad.delta * 20);

    return (
        <div className="relative w-full h-32 flex items-center justify-center">
             {/* Background Triangle */}
             <svg className="absolute w-full h-full" viewBox="0 0 100 100">
                <path d="M50 10 L10 90 L90 90 Z" fill="rgba(0,0,0,0.02)" stroke="rgba(0,0,0,0.1)" strokeWidth="0.5" />
                
                {/* Labels */}
                <text x="50" y="8" fontSize="6" fill="#171717" textAnchor="middle" fontWeight="bold">∞ (Inf)</text>
                <text x="5" y="95" fontSize="6" fill="#171717" textAnchor="start" fontWeight="bold">∆ (Delta)</text>
                <text x="95" y="95" fontSize="6" fill="#171717" textAnchor="end" fontWeight="bold">Ο (Omega)</text>

                {/* Connection Lines */}
                <motion.line x1="50" y1="50" x2={tx} y2={ty} stroke="rgba(0,0,0,0.3)" strokeWidth="1" strokeDasharray="2"
                    animate={{ x2: tx, y2: ty }} transition={{ type: "spring", stiffness: 100 }}
                />
             </svg>

             {/* The Morphic Point */}
             <motion.div
                className="absolute w-4 h-4 rounded-full bg-black shadow-lg z-10 border-2 border-white"
                style={{ top: 0, left: 0 }} 
                animate={{ 
                    x: `${tx}%`, 
                    y: `${ty}%`,
                }}
                transition={{ type: "spring", stiffness: 60, damping: 10 }}
             >
             </motion.div>

             {/* Value Indicators */}
             <div className="absolute bottom-0 w-full flex justify-between px-4 text-[8px] text-neutral-400 font-mono">
                <span>D: {triad.delta.toFixed(2)}</span>
                <span>I: {triad.infinity.toFixed(2)}</span>
                <span>O: {triad.theta.toFixed(2)}</span>
             </div>
        </div>
    );
};