import React from 'react';
import { motion } from 'framer-motion';
import { AIState } from '../types';
import { Mic } from 'lucide-react';

interface AIOrbProps {
    state: AIState;
    onClick?: (e: React.MouseEvent) => void;
}

const AIOrb: React.FC<AIOrbProps> = ({ state, onClick }) => {
    const getColors = () => {
        switch (state) {
            case AIState.THINKING:
                return ['#171717', '#525252', '#a3a3a3']; // Black -> Gray Scale
            case AIState.SPEAKING:
                return ['#000000', '#262626', '#404040']; // Deep Black pulsing
            case AIState.LISTENING:
                return ['#ef4444', '#b91c1c', '#991b1b']; // Red for recording
            case AIState.IDLE:
            default:
                return ['#d4d4d4', '#e5e5e5', '#f5f5f5']; // Light Silver
        }
    };

    const colors = getColors();

    return (
        <div 
            className="relative w-48 h-48 flex items-center justify-center cursor-pointer group"
            onClick={onClick}
        >
            {/* Outer Glow Ring */}
            <motion.div
                className="absolute inset-0 rounded-full blur-2xl opacity-20"
                animate={{
                    background: `conic-gradient(from 0deg, ${colors[0]}, ${colors[2]}, ${colors[0]})`,
                    rotate: 360,
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            />

            {/* Core Orb Structure */}
            <motion.div
                className="w-32 h-32 rounded-full relative z-10 overflow-hidden"
                style={{
                    background: state === AIState.IDLE 
                        ? `radial-gradient(circle at 30% 30%, #ffffff, #d4d4d4)`
                        : state === AIState.LISTENING
                        ? `radial-gradient(circle at 30% 30%, #fca5a5, #ef4444)`
                        : `radial-gradient(circle at 30% 30%, #737373, #171717)`,
                    boxShadow: state === AIState.IDLE 
                        ? `0 10px 30px -10px rgba(0,0,0,0.1)`
                        : `0 10px 40px -10px rgba(0,0,0,0.5)`
                }}
                animate={{
                    scale: state === AIState.THINKING ? [1, 1.05, 0.95, 1] : state === AIState.SPEAKING ? [1, 1.02, 1] : 1,
                }}
                transition={{
                    duration: state === AIState.THINKING ? 2 : 1,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            >
                {/* Hover Overlay for Microphone hint */}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                    <Mic className="text-white drop-shadow-md" size={24} />
                </div>

                {/* Inner geometry (The ∆∞Ο representation) */}
                <div className={`absolute inset-0 flex items-center justify-center ${state === AIState.IDLE ? 'opacity-30' : 'opacity-80'}`}>
                   <svg viewBox="0 0 100 100" className={`w-20 h-20 fill-none stroke-[0.5] ${state === AIState.IDLE ? 'stroke-black' : 'stroke-white'}`}>
                        <motion.circle cx="50" cy="50" r="45" 
                            animate={{ rotate: -360 }} 
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        />
                        <motion.path d="M50 5 L95 90 H5 Z" 
                            animate={{ rotate: 360 }} 
                            style={{ transformOrigin: "50% 50%"}}
                            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                        />
                        <motion.path d="M30,50 Q50,20 70,50 T110,50" 
                             animate={{ x: [-20, 0, -20] }}
                             transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                             className="opacity-50"
                        />
                   </svg>
                </div>
            </motion.div>

            {/* Particle Effects for Thinking (Black particles) */}
            {state === AIState.THINKING && (
                <>
                    {[...Array(5)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1.5 h-1.5 bg-black rounded-full"
                            initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                            animate={{
                                opacity: [0, 0.6, 0],
                                scale: [0, 1.2, 0],
                                x: (Math.random() - 0.5) * 120,
                                y: (Math.random() - 0.5) * 120,
                            }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                delay: i * 0.2,
                            }}
                        />
                    ))}
                </>
            )}
        </div>
    );
};

export default AIOrb;