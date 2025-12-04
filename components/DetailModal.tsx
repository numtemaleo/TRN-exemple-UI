import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity, Brain, Shield, GitBranch, Terminal, Triangle, Sliders, Zap, ArrowRight, MousePointerClick } from 'lucide-react';
import GlassCard from './GlassCard';
import { ModuleType, ChainOfReasonStep, MemoryNode, EthicsPrinciple, Triad } from '../types';
import { TriadVisualizer } from './Visualizations';

interface DetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: ModuleType | null;
    data: any;
    onAction?: (action: string, payload?: any) => void;
}

const DetailModal: React.FC<DetailModalProps> = ({ isOpen, onClose, type, data, onAction }) => {
    // Local state for Triad Morphism controls
    const [targetTriad, setTargetTriad] = useState<Triad>({ delta: 0.5, infinity: 0.5, theta: 0.5 });

    useEffect(() => {
        if (type === 'triad' && data?.triad) {
            setTargetTriad(data.triad);
        }
    }, [type, data]);

    if (!type) return null;

    const getIcon = () => {
        switch(type) {
            case 'reasoning': return <GitBranch className="text-neutral-800" size={32} />;
            case 'memory': return <Brain className="text-neutral-800" size={32} />;
            case 'ethics': return <Shield className="text-neutral-800" size={32} />;
            case 'core': return <Terminal className="text-neutral-800" size={32} />;
            case 'triad': return <Triangle className="text-neutral-800" size={32} />;
            default: return <Activity className="text-neutral-800" size={32} />;
        }
    };

    const getTitle = () => {
        switch(type) {
            case 'reasoning': return "Chain of Reason (CoR)";
            case 'memory': return "Brins de Cecco (Memory)";
            case 'ethics': return "Dynamic Ethics Engine";
            case 'core': return "Morphique Kernel Stats";
            case 'triad': return "Embeddings ∆∞Ο";
            default: return "System Process";
        }
    };

    const handleApplyMorphism = () => {
        if (onAction) {
            onAction('apply_morphism', targetTriad);
        }
    };

    const applyPreset = (preset: 'abstract' | 'concrete' | 'balance') => {
        if (preset === 'abstract') setTargetTriad({ delta: 0.4, infinity: 0.9, theta: 0.1 });
        if (preset === 'concrete') setTargetTriad({ delta: 0.3, infinity: 0.2, theta: 0.9 });
        if (preset === 'balance') setTargetTriad({ delta: 0.5, infinity: 0.5, theta: 0.5 });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div 
                        className="absolute inset-0 bg-white/40 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Modal Content */}
                    <motion.div 
                        className="relative w-full max-w-2xl z-10"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    >
                        <GlassCard className="p-8 max-h-[85vh] overflow-y-auto !bg-white/95 shadow-2xl border-white/50 custom-scrollbar">
                            <button 
                                onClick={onClose} 
                                className="absolute top-6 right-6 p-2 rounded-full bg-black/5 hover:bg-black/10 transition-colors"
                            >
                                <X size={20} className="text-neutral-500" />
                            </button>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-4 rounded-2xl bg-neutral-100 border border-neutral-200">
                                    {getIcon()}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-neutral-900">
                                        {getTitle()}
                                    </h2>
                                    <p className="text-sm text-neutral-500 font-light">
                                        Internal System Diagnostics • Live Feed
                                    </p>
                                </div>
                            </div>

                            {/* Dynamic Content based on Type */}
                            <div className="space-y-6">
                                {type === 'reasoning' && (
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-medium text-neutral-800">Decision Trace</h3>
                                        <div className="space-y-0 relative border-l border-neutral-200 ml-3">
                                            {(data.steps as ChainOfReasonStep[]).map((step, i) => (
                                                <div key={i} className="mb-6 ml-6 relative">
                                                    <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${step.status === 'completed' ? 'bg-black' : 'bg-neutral-300'}`} />
                                                    <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="font-mono text-xs font-bold text-neutral-900">{step.step}</span>
                                                            <span className="text-xs text-neutral-400">{(step.confidence * 100).toFixed(0)}% Conf.</span>
                                                        </div>
                                                        <p className="text-sm text-neutral-600">{step.description}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {type === 'memory' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {(data.nodes as MemoryNode[]).map(node => (
                                            <div key={node.id} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-neutral-900">{node.concept}</span>
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-600">
                                                        {(node.activationLevel * 100).toFixed(0)}% Act.
                                                    </span>
                                                </div>
                                                <div className="text-xs text-neutral-400">
                                                    Links: {node.connections.join(' • ')}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                
                                {type === 'ethics' && (
                                    <div className="space-y-4">
                                        {(data.principles as EthicsPrinciple[]).map((principle, idx) => (
                                            <div key={idx} className="group">
                                                <div className="flex justify-between mb-2">
                                                    <span className="font-medium text-neutral-900">{principle.name}</span>
                                                    <span className={`text-xs uppercase font-bold ${principle.status === 'safe' ? 'text-green-600' : 'text-amber-600'}`}>
                                                        {principle.status}
                                                    </span>
                                                </div>
                                                <div className="h-2 bg-neutral-200 rounded-full overflow-hidden mb-2">
                                                    <div 
                                                        className={`h-full rounded-full ${principle.status === 'safe' ? 'bg-neutral-800' : 'bg-amber-500'}`}
                                                        style={{ width: `${principle.weight * 100}%` }}
                                                    />
                                                </div>
                                                <p className="text-xs text-neutral-500 font-light italic">
                                                    "{principle.description}"
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {type === 'core' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-xl bg-neutral-50 text-center border border-neutral-100">
                                            <div className="text-3xl font-light text-neutral-900 mb-1">{data.cpuLoad}%</div>
                                            <div className="text-xs uppercase tracking-widest text-neutral-400">Neural Load</div>
                                        </div>
                                        <div className="p-4 rounded-xl bg-neutral-50 text-center border border-neutral-100">
                                            <div className="text-3xl font-light text-neutral-900 mb-1">{data.selfConfidence}%</div>
                                            <div className="text-xs uppercase tracking-widest text-neutral-400">Self Confidence</div>
                                        </div>
                                        <div className="col-span-2 p-4 rounded-xl bg-neutral-50 border border-neutral-100 font-mono text-xs text-neutral-500">
                                            <div className="flex justify-between py-1 border-b border-neutral-200">
                                                <span>State</span>
                                                <span className="text-neutral-900 font-bold">{data.emotionalState}</span>
                                            </div>
                                            <div className="flex justify-between py-1 border-b border-neutral-200">
                                                <span>Uptime</span>
                                                <span>04:23:12</span>
                                            </div>
                                            <div className="flex justify-between py-1 pt-2">
                                                <span>RRLA Version</span>
                                                <span>2.0.4-alpha</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {type === 'triad' && (
                                    <div className="space-y-8">
                                        <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-center relative overflow-hidden">
                                            <div className="w-64 relative z-10">
                                                {/* Visualize the TARGET triad if it's different from the current data, else current */}
                                                <TriadVisualizer triad={targetTriad} />
                                            </div>
                                            <div className="absolute top-2 right-2 text-[10px] bg-white px-2 py-1 rounded-full border border-neutral-200 text-neutral-400">
                                                Target Preview
                                            </div>
                                        </div>
                                        
                                        {/* Morphism Controls */}
                                        <div className="pt-4 border-t border-neutral-100">
                                            <div className="flex items-center gap-2 mb-6">
                                                <Sliders size={18} className="text-neutral-900" />
                                                <h3 className="text-md font-bold text-neutral-900">Contrôle des Morphismes</h3>
                                            </div>
                                            
                                            {/* Sliders */}
                                            <div className="space-y-5">
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="font-semibold text-neutral-700">∆ Delta (Complexité)</span>
                                                        <span className="font-mono text-neutral-500">{targetTriad.delta.toFixed(2)}</span>
                                                    </div>
                                                    <input 
                                                        type="range" min="0" max="1" step="0.01" 
                                                        value={targetTriad.delta}
                                                        onChange={(e) => setTargetTriad(prev => ({ ...prev, delta: parseFloat(e.target.value) }))}
                                                        className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="font-semibold text-neutral-700">∞ Infinity (Abstraction)</span>
                                                        <span className="font-mono text-neutral-500">{targetTriad.infinity.toFixed(2)}</span>
                                                    </div>
                                                    <input 
                                                        type="range" min="0" max="1" step="0.01" 
                                                        value={targetTriad.infinity}
                                                        onChange={(e) => setTargetTriad(prev => ({ ...prev, infinity: parseFloat(e.target.value) }))}
                                                        className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="font-semibold text-neutral-700">Ο Omega (Concrétude)</span>
                                                        <span className="font-mono text-neutral-500">{targetTriad.theta.toFixed(2)}</span>
                                                    </div>
                                                    <input 
                                                        type="range" min="0" max="1" step="0.01" 
                                                        value={targetTriad.theta}
                                                        onChange={(e) => setTargetTriad(prev => ({ ...prev, theta: parseFloat(e.target.value) }))}
                                                        className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                                                    />
                                                </div>
                                            </div>

                                            {/* Presets & Apply */}
                                            <div className="mt-8 flex flex-col gap-4">
                                                <div className="flex gap-2">
                                                    <button onClick={() => applyPreset('abstract')} className="flex-1 py-2 px-3 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-xs font-medium transition-colors">
                                                        Abstraire
                                                    </button>
                                                    <button onClick={() => applyPreset('concrete')} className="flex-1 py-2 px-3 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-xs font-medium transition-colors">
                                                        Concrétiser
                                                    </button>
                                                    <button onClick={() => applyPreset('balance')} className="flex-1 py-2 px-3 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-xs font-medium transition-colors">
                                                        Équilibrer
                                                    </button>
                                                </div>
                                                <button 
                                                    onClick={handleApplyMorphism}
                                                    className="w-full py-3 bg-black text-white rounded-xl flex items-center justify-center gap-2 font-medium hover:bg-neutral-800 transition-all shadow-md active:scale-95"
                                                >
                                                    <Zap size={16} />
                                                    <span>Appliquer Transformation</span>
                                                    <ArrowRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default DetailModal;