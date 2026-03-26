import React, { useState, useEffect } from 'react';
import GlowCard from '../components/ui/GlowCard';
import { supabase } from '../lib/supabase';

const Analytics = () => {
    // 儲存目前選中的數據節點
    const [activePoint, setActivePoint] = useState(null);
    const [activeMetric, setActiveMetric] = useState(null);
    const [dataPoints, setDataPoints] = useState([]);
    const [metricPoints, setMetricPoints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWeeklyData();
        fetchMetricsData();
    }, []);

    const fetchMetricsData = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // 獲取最近 30 天的身體指標
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data: metrics } = await supabase
            .from('body_metrics')
            .select('created_at, weight, body_fat')
            .eq('user_id', user.id)
            .gte('created_at', thirtyDaysAgo.toISOString())
            .order('created_at', { ascending: true });

        if (metrics && metrics.length > 0) {
            // 找出體重的最大最小值來做縮放
            const weights = metrics.map(m => m.weight).filter(w => w != null);
            const minW = Math.min(...weights) - 2;
            const maxW = Math.max(...weights) + 2;
            const range = maxW - minW || 1;

            const points = metrics.map((m, index) => {
                const date = new Date(m.created_at);
                const label = `${date.getMonth() + 1}/${date.getDate()}`;
                return {
                    id: index,
                    cx: (index / (metrics.length - 1 || 1)) * 900 + 50,
                    cy: 160 - ((m.weight - minW) / range * 120),
                    value: m.weight,
                    fat: m.body_fat,
                    date: label
                };
            });
            setMetricPoints(points);
        }
    };

    const fetchWeeklyData = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // 獲取最近 7 天的資料
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const { data: workouts } = await supabase
            .from('workouts')
            .select('created_at, duration_seconds')
            .eq('user_id', user.id)
            .gte('created_at', sevenDaysAgo.toISOString());

        // 處理數據按天分組
        const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const dailyTotals = {};
        
        // 初始化 7 天
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            const dayName = days[date.getDay()];
            dailyTotals[dayName] = 0;
        }

        if (workouts) {
            workouts.forEach(w => {
                const dayName = days[new Date(w.created_at).getDay()];
                if (dailyTotals[dayName] !== undefined) {
                    dailyTotals[dayName] += Math.floor(w.duration_seconds / 60);
                }
            });
        }

        // 映射到 SVG 座標 (x: 0~1000, y: 180~20)
        const points = Object.entries(dailyTotals).map(([date, value], index) => {
            return {
                id: index,
                cx: (index + 1) * 125, // 分配在 1000 寬度內
                cy: 180 - (Math.min(value, 120) / 120 * 160), // 最高顯示 120 分鐘
                value,
                date
            };
        });

        setDataPoints(points);
        setLoading(false);
    };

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
                            d={dataPoints.length > 0 ? `M 0 180 ${dataPoints.map(p => `L ${p.cx} ${p.cy}`).join(' ')}` : "M 0 180 L 1020 180"}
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

            {/* 身體態勢追蹤 - 新增模組 */}
            <div className="w-full max-w-4xl mt-12 mb-8 flex justify-between items-end">
                <div>
                    <h2 className="text-zinc-500 font-light tracking-[0.2em] text-[10px] mb-2 uppercase">BODY EVOLUTION</h2>
                    <h1 className="text-xl font-light text-zinc-300 tracking-widest">身體態勢追蹤</h1>
                </div>
                {activeMetric && (
                    <div className="text-right fade-in-slow">
                        <div className="text-2xl font-light text-emerald-400/80 tracking-wider">
                            {activeMetric.value}<span className="text-xs opacity-50 ml-1">kg</span>
                            {activeMetric.fat && <span className="text-sm text-zinc-500 ml-4">FAT {activeMetric.fat}%</span>}
                        </div>
                        <div className="text-[9px] text-zinc-600 tracking-widest uppercase mt-1">{activeMetric.date} MEASURED</div>
                    </div>
                )}
            </div>

            <GlowCard className="w-full max-w-4xl h-64 relative flex items-center justify-center p-8">
                {metricPoints.length > 1 ? (
                    <svg viewBox="0 0 1000 200" className="w-full h-full overflow-visible">
                        <defs>
                            <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="rgba(52, 211, 153, 0.2)" />
                                <stop offset="100%" stopColor="rgba(52, 211, 153, 0)" />
                            </linearGradient>
                        </defs>
                        
                        {/* 面積區域 */}
                        <path
                            d={`M ${metricPoints[0].cx} 180 ${metricPoints.map(p => `L ${p.cx} ${p.cy}`).join(' ')} L ${metricPoints[metricPoints.length-1].cx} 180 Z`}
                            fill="url(#metricGradient)"
                            className="opacity-30"
                        />

                        {/* 趨勢線 */}
                        <path
                            d={`M ${metricPoints[0].cx} ${metricPoints[0].cy} ${metricPoints.map(p => `L ${p.cx} ${p.cy}`).join(' ')}`}
                            fill="none"
                            stroke="rgba(52, 211, 153, 0.5)"
                            strokeWidth="2"
                            strokeDasharray="4 2"
                        />

                        {/* 數據點 */}
                        {metricPoints.map((pt) => {
                            const isActive = activeMetric?.id === pt.id;
                            return (
                                <g key={pt.id} className="cursor-pointer outline-none" 
                                   onClick={() => setActiveMetric(pt)}
                                   onMouseEnter={() => setActiveMetric(pt)}>
                                    <circle cx={pt.cx} cy={pt.cy} r="15" fill="transparent" />
                                    <circle
                                        cx={pt.cx} cy={pt.cy}
                                        r={isActive ? "5" : "3"}
                                        fill={isActive ? "#34d399" : "transparent"}
                                        stroke="#34d399"
                                        strokeWidth="1.5"
                                        className="transition-all duration-300"
                                    />
                                    {isActive && (
                                        <line x1={pt.cx} y1={pt.cy} x2={pt.cx} y2="180" stroke="rgba(52, 211, 153, 0.2)" strokeDasharray="2 2" />
                                    )}
                                </g>
                            );
                        })}
                        
                        {/* 日期標籤 (抽樣顯示) */}
                        {metricPoints.filter((_, i) => i % Math.ceil(metricPoints.length/5) === 0).map(pt => (
                            <text key={pt.id} x={pt.cx} y="195" textAnchor="middle" fill="#52525b" className="text-[10px] font-mono">{pt.date}</text>
                        ))}
                    </svg>
                ) : (
                    <div className="flex flex-col items-center gap-4 py-8">
                        <div className="text-zinc-700 text-[10px] tracking-[0.3em] uppercase">尚無足夠的身體指標記錄</div>
                        <div className="text-zinc-800 text-[9px] tracking-widest">請至個人檔案輸入至少兩次體重數據以開啟趨勢圖</div>
                    </div>
                )}
            </GlowCard>
        </div>
    );
};

export default Analytics;
