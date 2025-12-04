import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Server, Database, Smartphone, Globe, Shield, Activity, ArrowRight, CheckCircle, XCircle, AlertTriangle, Layers, CreditCard } from 'lucide-react';
import { ComplexDashboardData, ArchNode, FlowStep } from '../types';

interface ComplexDashboardProps {
    data: ComplexDashboardData;
}

const NodeIcon = ({ type, status }: { type: ArchNode['type'], status: string }) => {
    const color = status === 'healthy' ? 'text-green-500' : status === 'warning' ? 'text-amber-500' : 'text-red-500';
    
    switch(type) {
        case 'frontend': return <Smartphone className={color} size={20} />;
        case 'gateway': return <Globe className={color} size={20} />;
        case 'service': return <Server className={color} size={20} />;
        case 'db': return <Database className={color} size={20} />;
        case 'external': return <CreditCard className={color} size={20} />;
        default: return <Activity className={color} size={20} />;
    }
};

export const ComplexDashboard: React.FC<ComplexDashboardProps> = ({ data }) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'architecture' | 'flow'>('overview');

    return (
        <div className="w-full bg-neutral-50 rounded-2xl border border-neutral-200 overflow-hidden shadow-sm my-4 flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-neutral-200 p-4 flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
                        <Layers size={20} className="text-blue-600" />
                        {data.title}
                    </h3>
                    {data.subtitle && <p className="text-xs text-neutral-500 uppercase tracking-wider">{data.subtitle}</p>}
                </div>
                <div className="flex bg-neutral-100 rounded-lg p-1 gap-1">
                    {['overview', 'architecture', 'flow'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                                activeTab === tab ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="p-6 min-h-[300px]">
                
                {/* --- TAB: OVERVIEW --- */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Metrics Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {data.metrics.map((m, i) => (
                                <motion.div 
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="bg-white p-4 rounded-xl border border-neutral-100 shadow-sm"
                                >
                                    <div className="text-xs text-neutral-500 mb-1">{m.label}</div>
                                    <div className="text-2xl font-bold text-neutral-900">{m.value}</div>
                                    {m.trend && (
                                        <div className={`text-xs mt-2 font-medium ${m.status === 'positive' ? 'text-green-600' : m.status === 'negative' ? 'text-red-600' : 'text-neutral-400'}`}>
                                            {m.trend}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>

                        {/* Recent Alerts */}
                        {data.alerts && (
                            <div className="bg-white rounded-xl border border-neutral-100 overflow-hidden">
                                <div className="px-4 py-3 border-b border-neutral-100 bg-neutral-50/50 text-xs font-bold text-neutral-500 uppercase">
                                    System Alerts
                                </div>
                                <div className="divide-y divide-neutral-50">
                                    {data.alerts.map((alert, i) => (
                                        <div key={i} className="px-4 py-3 flex items-start gap-3">
                                            {alert.type === 'critical' ? <XCircle size={16} className="text-red-500 mt-0.5" /> : 
                                             alert.type === 'warning' ? <AlertTriangle size={16} className="text-amber-500 mt-0.5" /> : 
                                             <Activity size={16} className="text-blue-500 mt-0.5" />}
                                            <div className="flex-1">
                                                <div className="text-sm text-neutral-800">{alert.message}</div>
                                                <div className="text-[10px] text-neutral-400 font-mono mt-0.5">{alert.time}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* --- TAB: ARCHITECTURE --- */}
                {activeTab === 'architecture' && data.architecture && (
                    <div className="flex flex-col gap-8 items-center relative">
                        {data.architecture.layers.map((layer, layerIdx) => (
                            <div key={layerIdx} className="w-full relative z-10">
                                {/* Layer Label */}
                                <div className="absolute -left-4 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-neutral-400 uppercase tracking-widest whitespace-nowrap">
                                    {layer.name}
                                </div>
                                
                                <div className="flex justify-center gap-4 flex-wrap ml-6">
                                    {layer.nodes.map((node) => (
                                        <motion.div
                                            key={node.id}
                                            className={`
                                                flex items-center gap-2 px-4 py-3 rounded-lg border shadow-sm min-w-[140px]
                                                ${node.status === 'down' ? 'bg-red-50 border-red-200' : 'bg-white border-neutral-200'}
                                            `}
                                            whileHover={{ scale: 1.05 }}
                                        >
                                            <NodeIcon type={node.type} status={node.status} />
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-neutral-800">{node.label}</span>
                                                <span className={`text-[10px] uppercase font-bold ${
                                                    node.status === 'healthy' ? 'text-green-600' : 
                                                    node.status === 'warning' ? 'text-amber-600' : 'text-red-600'
                                                }`}>
                                                    {node.status}
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                                
                                {/* Connectors (Simple visual lines) */}
                                {layerIdx < (data.architecture!.layers.length - 1) && (
                                    <div className="h-8 w-full flex justify-center items-center my-1 opacity-20">
                                        <div className="w-0.5 h-full bg-black"></div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* --- TAB: TRANSACTION FLOW --- */}
                {activeTab === 'flow' && data.transactionFlow && (
                    <div className="relative pl-6 border-l-2 border-neutral-200 space-y-8 my-4">
                        {data.transactionFlow.map((step, i) => (
                            <motion.div 
                                key={step.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.15 }}
                                className="relative"
                            >
                                {/* Dot on timeline */}
                                <div className={`
                                    absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm
                                    ${step.status === 'completed' ? 'bg-green-500' : 
                                      step.status === 'processing' ? 'bg-blue-500 animate-pulse' : 
                                      step.status === 'failed' ? 'bg-red-500' : 'bg-neutral-300'}
                                `} />

                                <div className="bg-white p-4 rounded-xl border border-neutral-100 shadow-sm flex justify-between items-start">
                                    <div>
                                        <div className="text-xs font-bold text-neutral-400 uppercase tracking-wide mb-1">{step.actor}</div>
                                        <div className="text-sm font-semibold text-neutral-900">{step.label}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                                            step.status === 'completed' ? 'bg-green-100 text-green-700' : 
                                            step.status === 'processing' ? 'bg-blue-100 text-blue-700' : 
                                            step.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-neutral-100 text-neutral-500'
                                        }`}>
                                            {step.status}
                                        </div>
                                        {step.timestamp && <div className="text-[10px] text-neutral-400 mt-1 font-mono">{step.timestamp}</div>}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};
