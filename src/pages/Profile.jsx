import React from 'react';
import GlowCard from '../components/ui/GlowCard';
import GlowButton from '../components/ui/GlowButton';
import { User, Settings, LogOut } from 'lucide-react';

const Profile = () => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 fade-in-slow">
            <div className="w-full max-w-4xl flex justify-between items-end mb-16">
                <div>
                    <h2 className="text-zinc-500 font-light tracking-[0.2em] text-sm mb-2">USER SPACE</h2>
                    <h1 className="text-3xl font-light text-zinc-200 tracking-widest glow-text">
                        個人檔案
                    </h1>
                </div>
            </div>

            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* 核心個人資訊，極簡留白 */}
                <GlowCard className="md:col-span-2 flex flex-col justify-center px-12 py-16">
                    <div className="flex items-center gap-8 mb-16">
                        {/* 微弱發光的大頭貼框 */}
                        <div className="w-24 h-24 rounded-full border border-[var(--color-primary)]/20 flex flex-col items-center justify-center bg-[var(--color-primary)]/5 shadow-[0_0_20px_rgba(141,164,190,0.05)]">
                            <User size={32} className="text-[var(--color-primary)]/50" strokeWidth={1} />
                        </div>
                        <div>
                            <div className="text-2xl font-light text-zinc-200 tracking-widest mb-2">殘光行者</div>
                            <div className="text-xs text-zinc-600 tracking-[0.2em]">ID: LUMEN-7734</div>
                        </div>
                    </div>

                    {/* 數據紀錄 */}
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <div className="text-xs text-[var(--color-primary)]/70 tracking-[0.15em] mb-2 uppercase">加入時間</div>
                            <div className="text-lg font-light text-zinc-400">2026.03.19</div>
                        </div>
                        <div>
                            <div className="text-xs text-[var(--color-primary)]/70 tracking-[0.15em] mb-2 uppercase">總訓練留存</div>
                            <div className="text-lg font-light text-zinc-300 drop-shadow-sm">1,402<span className="text-xs text-zinc-600 ml-1">mins</span></div>
                        </div>
                    </div>
                </GlowCard>

                {/* 操作選項，採用透明邊界 */}
                <div className="flex flex-col gap-6 justify-center">
                    <GlowButton variant="outline" className="w-full h-20 !justify-start pl-10 text-xs tracking-[0.2em] relative overflow-hidden">
                        <Settings size={18} className="mr-4 text-zinc-500 absolute left-8" strokeWidth={1} />
                        <span className="ml-10">系統偏好</span>
                    </GlowButton>

                    {/* 採用深紅色微光營造距離感但不刺眼的登出按鈕 */}
                    <GlowButton variant="outline" className="w-full h-20 !justify-start pl-10 text-xs tracking-[0.2em] relative border-red-900/10 hover:border-red-500/20 hover:bg-red-500/5 hover:text-red-400/80">
                        <LogOut size={18} className="mr-4 text-red-900/40 group-hover:text-red-500/60 transition-colors absolute left-8" strokeWidth={1} />
                        <span className="ml-10 text-zinc-500 group-hover:text-red-400/80 transition-colors">中斷連線</span>
                    </GlowButton>
                </div>
            </div>

            {/* 靜謐結語 */}
            <div className="mt-24 text-xs text-zinc-700 tracking-[0.4em] font-light">
                與空間同步呼吸
            </div>
        </div>
    );
};

export default Profile;
