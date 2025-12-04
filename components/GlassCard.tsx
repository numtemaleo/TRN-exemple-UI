import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    hoverEffect?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className = "", onClick, hoverEffect = false, ...props }) => {
    return (
        <motion.div
            className={`
                relative overflow-hidden
                bg-white/60 backdrop-blur-2xl 
                border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)]
                rounded-3xl
                ${className}
            `}
            onClick={onClick}
            whileHover={hoverEffect ? { scale: 1.01, backgroundColor: "rgba(255, 255, 255, 0.8)", boxShadow: "0 20px 40px rgb(0,0,0,0.08)" } : {}}
            whileTap={hoverEffect ? { scale: 0.99 } : {}}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            {...props}
        >
            {/* Glossy reflection gradient (Light) */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
            {children}
        </motion.div>
    );
};

export default GlassCard;