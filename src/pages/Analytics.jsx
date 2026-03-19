import React, { useState } from 'react';
import GlowCard from '../components/ui/GlowCard';

const Analytics = () => {
    // 儲存目前選中的數據節點
    const [activePoint, setActivePoint] = useState(null);

    // 定義光軌上的數據點
    const dataPoints = [
        { id: 1, cx: 250, cy: 80, value: 45, date: 'TUE' },
        { id: 2, cx: 500, cy: 120, value: 30, date: 'THU' },
        { id: 3, cx: 750, cy: 40, value: 85, date: 'SAT' },
        { id: 4, cx: 1000, cy: 60, value: 110, date: 'SUN' },
    ];

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 fade-in-slow">
            <div className="w-full max-w-4xl flex justify-between items-end mb-12">
                <div>
                    <h2 className="text-zinc-500 font-light tracking-[0.2em] text-sm mb-2">PROGRESS</h2>
                    <h1 className="text-3xl font-light text-zinc-200 tracking-widest glow-text">
                        空間裡的痕跡
                    </h1>
                </div>

                {/* 右側動態顯示選中節點的數據，增強點擊反饋 */}
                <div className="h-14 flex flex-col justify-end text-right">
                    {activePoint ? (
                        <div className="fade-in-slow">
                            <div className="text-3xl font-light text-[var(--color-primary)] drop-shadow-[0_0_15px_rgba(141,164,190,0.5)] tracking-wider">
                                {activePoint.value}<span className="text-sm opacity-50 ml-1">min</span>
                            </div>
                            <div className="text-xs text-zinc-500 tracking-[0.2em] mt-1 pr-1">{activePoint.date} RECORD</div>
                        </div>
                    ) : (
                        <div className="text-xs text-zinc-600 tracking-[0.2em] uppercase font-light opacity-50 mb-2">
                            點擊或懸停光點以檢視殘留數據
                        </div>
                    )}
                </div>
            </div>

            <GlowCard glowOnHover className="w-full max-w-4xl h-80 relative flex items-center justify-center overflow-visible">
                <div className="absolute top-6 left-8 text-sm text-zinc-500 tracking-[0.2em]">一週活動跡線</div>

                {/* 移除 preserveAspectRatio="none"，讓 SVG 隨比例縮放，避免圓點變形。設定高度 100% 寬度自動 */}
                <div className="w-full h-full px-4 sm:px-12 pt-16 pb-12 flex justify-center">
                    <svg viewBox="0 0 1020 200" className="w-full h-full overflow-visible">
                        {/* 網格 - 極淡 */}
                        <path d="M0 50 L1020 50 M0 100 L1020 100 M0 150 L1020 150" stroke="rgba(255,255,255,0.02)" strokeWidth="1" fill="none" />

                        {/* 殘目光軌濾鏡 */}
                        <defs>
                            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur stdDeviation="6" result="blur" />
                                <feComposite in="SourceGraphic" in2="blur" operator="over" />
                            </filter>
                        </defs>

                        <path
                            d="M0 180 Q 150 160, 250 80 T 500 120 T 750 40 T 1000 60"
                            fill="none"
                            stroke="var(--color-primary)"
                            strokeWidth="2"
                            filter="url(#glow)"
                            className="drop-shadow-[0_0_15px_rgba(141,164,190,0.8)] opacity-80"
                        />

                        {/* 可點擊的紀錄點 */}
                        {dataPoints.map((pt) => {
                            const isActive = activePoint?.id === pt.id;
                            return (
                                <g
                                    key={pt.id}
                                    className="cursor-pointer group outline-none"
                                    onClick={() => setActivePoint(pt)}
                                    // 支援手機點擊與桌機懸停
                                    onMouseEnter={() => setActivePoint(pt)}
                                >
                                    {/* 增加隱形的感應區，方便滑鼠或手指點擊 */}
                                    <circle cx={pt.cx} cy={pt.cy} r="24" fill="transparent" />

                                    {/* 視覺圓點 */}
                                    <circle
                                        cx={pt.cx} cy={pt.cy}
                                        r={isActive ? "6" : "4"}
                                        fill={isActive ? "var(--color-primary)" : "var(--color-lumen-bg)"}
                                        stroke="var(--color-primary)"
                                        strokeWidth={isActive ? "3" : "2"}
                                        className="group-hover:fill-[var(--color-primary)] transition-all duration-500 drop-shadow-[0_0_10px_var(--color-primary)]"
                                    />

                                    {/* 懸停或選中時出現的小字標示數據 */}
                                    <text
                                        x={pt.cx}
                                        y={pt.cy - 20}
                                        textAnchor="middle"
                                        fill="var(--color-primary)"
                                        className={`font-mono tracking-wider font-light transition-all duration-500 ease-out text-sm
                                            ${isActive ? 'opacity-100 -translate-y-2' : 'opacity-0 -translate-y-0 group-hover:opacity-50 group-hover:-translate-y-1'}`}
                                    >
                                        {pt.value}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* 底部 Y 軸簡約標籤 */}
                <div className="absolute bottom-4 w-full px-12 sm:px-20 flex justify-between text-zinc-600 text-xs font-mono opacity-70 pointer-events-none">
                    <span>MON</span>
                    <span>TUE</span>
                    <span>WED</span>
                    <span>THU</span>
                    <span>FRI</span>
                    <span>SAT</span>
                    <span>SUN</span>
                </div>
            </GlowCard>
        </div>
    );
};

export default Analytics;
