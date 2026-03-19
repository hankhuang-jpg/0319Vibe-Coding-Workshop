import React from 'react';

const GlowButton = ({
    children,
    variant = 'primary', // primary, ghost, outline
    className = '',
    ...props
}) => {
    const baseStyles = "relative inline-flex items-center justify-center px-6 py-3 text-sm tracking-[0.15em] transition-all duration-700 outline-none rounded-full";

    const variants = {
        primary: "bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20 hover:bg-[var(--color-primary)]/20 hover:border-[var(--color-primary)]/40 hover:shadow-[0_0_15px_rgba(141,164,190,0.3)]",
        ghost: "text-zinc-500 hover:text-zinc-200 hover:text-shadow-[0_0_10px_rgba(255,255,255,0.2)]",
        outline: "border border-white/5 text-zinc-400 hover:border-white/20 hover:text-zinc-200 hover:bg-white/[0.02]"
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className} group overflow-hidden`}
            {...props}
        >
            {/* 殘留光影滑動特效 (Hover時) */}
            <span className="absolute inset-0 w-full h-full -translate-x-full bg-gradient-to-r from-transparent via-[var(--color-primary)]/10 to-transparent group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none"></span>
            <span className="relative z-10 flex items-center gap-2">
                {children}
            </span>
        </button>
    );
};

export default GlowButton;
