import React from 'react';

const GlowCard = ({ children, className = '', glowOnHover = false, ...props }) => {
    return (
        <div
            className={`
        relative rounded-2xl border border-white/5 
        bg-[var(--color-lumen-surface)]/30 backdrop-blur-xl
        p-6 transition-all duration-700
        ${glowOnHover ? 'hover:border-white/10 hover:shadow-[0_0_20px_rgba(141,164,190,0.15)] hover:bg-[var(--color-lumen-surface)]/50' : ''}
        ${className}
      `}
            {...props}
        >
            {/* 殘光裝飾線 (極弱) */}
            <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-[var(--color-primary)]/20 to-transparent"></div>

            {/* 內容區塊 */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
};

export default GlowCard;
