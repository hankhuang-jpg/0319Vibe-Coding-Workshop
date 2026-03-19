import React from 'react';
import GlowCard from '../components/ui/GlowCard';
import GlowButton from '../components/ui/GlowButton';
import { Activity, Flame, Zap } from 'lucide-react';

const Dashboard = ({ onStartWorkout }) => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 fade-in-slow">
            {/* 頂部極簡問候 */}
            <div className="w-full max-w-4xl flex justify-between items-end mb-24">
                <div>
                    <h2 className="text-zinc-500 font-light tracking-[0.2em] text-sm mb-2">TODAY</h2>
                    <h1 className="text-3xl font-light text-zinc-200 tracking-widest glow-text">
                        安靜、專注。
                    </h1>
                </div>
                <GlowButton variant="ghost" className="!px-0 cursor-pointer" onClick={onStartWorkout}>
                    <span className="opacity-50">啟動訓練</span>
                    <Activity size={16} className="ml-2 text-[var(--color-primary)]" />
                </GlowButton>
            </div>

            {/* 數據面板 - 大量留白，僅透出些微光芒 */}
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-8">

                <GlowCard glowOnHover className="flex flex-col items-center justify-center py-12">
                    <Flame size={24} className="text-zinc-600 mb-6" strokeWidth={1} />
                    <div className="text-4xl font-light text-zinc-300 drop-shadow-sm tracking-wider mb-2">320<span className="text-sm text-zinc-600 ml-1">kcal</span></div>
                    <div className="text-xs text-zinc-600 tracking-[0.1em] uppercase">能量殘留</div>
                </GlowCard>

                <GlowCard glowOnHover className="flex flex-col items-center justify-center py-12 relative overflow-hidden">
                    {/* 模擬圓環的極細漸層弧線 */}
                    <div className="absolute w-32 h-32 rounded-full border border-white/5 border-t-[var(--color-primary)]/40 rotate-45 shadow-[inset_0_0_20px_rgba(141,164,190,0.05)]"></div>

                    <Activity size={24} className="text-zinc-600 mb-6 z-10" strokeWidth={1} />
                    <div className="text-4xl font-light text-[var(--color-primary)] drop-shadow-md tracking-wider mb-2 z-10">45<span className="text-sm text-[var(--color-primary)]/50 ml-1">min</span></div>
                    <div className="text-xs text-zinc-600 tracking-[0.1em] uppercase z-10">專注時長</div>
                </GlowCard>

                <GlowCard glowOnHover className="flex flex-col items-center justify-center py-12">
                    <Zap size={24} className="text-zinc-600 mb-6" strokeWidth={1} />
                    <div className="text-4xl font-light text-zinc-300 drop-shadow-sm tracking-wider mb-2">12<span className="text-sm text-zinc-600 ml-1">sets</span></div>
                    <div className="text-xs text-zinc-600 tracking-[0.1em] uppercase">完成組數</div>
                </GlowCard>

            </div>

            {/* 底部情緒短語 */}
            <div className="mt-32 text-xs text-zinc-700 tracking-[0.3em] font-light">
                情緒在空間中緩慢消散
            </div>
        </div>
    );
};

export default Dashboard;
