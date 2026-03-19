import React, { useState } from 'react';

const MinimalInput = ({
    label,
    id,
    type = 'text',
    className = '',
    ...props
}) => {
    const [isFocused, setIsFocused] = useState(false);

    // 如果有 placeholder，標籤永遠保持懸浮狀態，避免重疊
    const isFloated = isFocused || props.value || props.placeholder;
    const labelColor = isFocused ? 'text-[var(--color-primary)]/80' : 'text-zinc-500';

    return (
        <div className={`relative flex flex-col group mt-4 ${className}`}>
            {label && (
                <label
                    htmlFor={id}
                    className={`
            absolute left-0 transition-all duration-500 ease-out pointer-events-none text-xs font-light tracking-widest
            ${isFloated ? `-top-6 ${labelColor}` : `top-1 text-zinc-600`}
          `}
                >
                    {label}
                </label>
            )}
            <input
                id={id}
                type={type}
                className="
          w-full bg-transparent border-0 border-b border-white/10 py-1 text-zinc-200 font-light tracking-wider
          focus:ring-0 focus:outline-none focus:border-[var(--color-primary)]/50
          transition-colors duration-500
        "
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                {...props}
            />
            {/* 聚焦時的底部光暈線 */}
            <div
                className={`absolute bottom-0 left-0 h-[1px] bg-[var(--color-primary)] transition-all duration-700 ease-out ${isFocused ? 'w-full shadow-[0_0_8px_rgba(141,164,190,0.6)]' : 'w-0'}`}
            ></div>
        </div>
    );
};

export default MinimalInput;
