import React, { useState, useEffect } from 'react';
import GlowCard from '../components/ui/GlowCard';
import GlowButton from '../components/ui/GlowButton';
import { Activity, Flame, Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../context/LanguageContext';

const Dashboard = ({ onStartWorkout }) => {
    const { t } = useLanguage();
    const [stats, setStats] = useState({ kcal: 0, mins: 0, sets: 0 });
    const [loading, setLoading] = useState(true);
    const [targetKcal, setTargetKcal] = useState(2000);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const { data: workouts, error: wError } = await supabase
            .from('workouts')
            .select('duration_seconds')
            .eq('user_id', user.id)
            .gte('created_at', today.toISOString());
        
        const { data: profile } = await supabase
            .from('profiles')
            .select('target_calories')
            .eq('id', user.id)
            .single();

        if (profile?.target_calories) {
            setTargetKcal(profile.target_calories);
        }

        if (!wError && workouts) {
            const totalSec = workouts.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
            const mins = Math.floor(totalSec / 60);
            const sets = workouts.length;
            const kcal = mins * 7; 
            setStats({ kcal, mins, sets });
        }
        setLoading(false);
    };

    const kcalProgress = Math.min(Math.round((stats.kcal / targetKcal) * 100), 100);

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 sm:p-12 fade-in-slow overflow-y-auto">
            {/* 頂部問候 - 緊湊比例 */}
            <div className="w-full max-w-5xl flex flex-col sm:flex-row justify-between items-center sm:items-end gap-12 mb-16 sm:mb-20">
                <div className="text-center sm:text-left">
                    <h2 className="text-zinc-500 font-bold tracking-[0.6em] text-[10px] sm:text-[11px] mb-5 uppercase opacity-60">{t('dashboard.today_momentum')}</h2>
                    <h1 className="text-4xl sm:text-5xl font-light text-white tracking-[0.15em] glow-text-strong leading-tight">
                        {t('dashboard.greeting')}
                    </h1>
                </div>
                <div className="flex flex-col items-center sm:items-end gap-6">
                    <div className="text-[10px] tracking-[0.4em] text-[var(--color-primary)] font-bold px-6 py-2 rounded-full border border-[var(--color-primary)]/30 bg-[var(--color-primary)]/5">{t('dashboard.goal_base')} / {targetKcal} kcal</div>
                    <GlowButton variant="ghost" className="!px-0 cursor-pointer group" onClick={onStartWorkout}>
                        <span className="opacity-50 group-hover:opacity-100 transition-opacity tracking-[0.4em] text-[10px] uppercase font-bold text-zinc-400">{t('dashboard.start_workout')}</span>
                        <div className="w-11 h-11 rounded-full border border-white/10 flex items-center justify-center ml-6 group-hover:border-[var(--color-primary)]/40 group-hover:bg-[var(--color-primary)]/5 transition-all">
                            <Zap size={16} className="text-[var(--color-primary)] opacity-60 group-hover:opacity-100" />
                        </div>
                    </GlowButton>
                </div>
            </div>

            {/* 數據面板 */}
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-[10px]">
                <GlowCard glowOnHover className="flex flex-col items-center justify-center py-20 relative group overflow-hidden border-white/[0.05] bg-white/[0.01]">
                    <Flame size={22} className="text-[var(--color-primary)] mb-12 opacity-40 group-hover:opacity-100 transition-all duration-500" strokeWidth={1.5} />
                    <div className="text-5xl sm:text-6xl font-light text-white tracking-tighter mb-5 leading-none">
                        {loading ? '...' : stats.kcal}
                        <span className="text-xs text-zinc-500 ml-3 font-mono uppercase tracking-[0.3em] font-bold">{t('kcal')}</span>
                    </div>
                    <div className="text-[9px] text-zinc-500 tracking-[0.6em] uppercase font-bold opacity-40 group-hover:opacity-80 transition-opacity">{t('dashboard.energy_burn')} / {kcalProgress}%</div>
                </GlowCard>

                <GlowCard glowOnHover className="flex flex-col items-center justify-center py-20 relative overflow-hidden border-white/[0.05] bg-white/[0.01]">
                    <Activity size={22} className="text-[var(--color-primary)] mb-12 opacity-40 group-hover:opacity-100 transition-all duration-500" strokeWidth={1.5} />
                    <div className="text-5xl sm:text-6xl font-light text-[var(--color-primary)] drop-shadow-[0_0_15px_rgba(var(--color-primary-rgb),0.3)] tracking-wider mb-5">
                        {loading ? '...' : stats.mins}
                        <span className="text-xs text-[var(--color-primary)]/40 ml-3 font-bold tracking-widest uppercase">{t('min')}</span>
                    </div>
                    <div className="text-[9px] text-zinc-500 tracking-[0.6em] uppercase font-bold opacity-40 group-hover:opacity-80 transition-opacity">{t('dashboard.focus_duration')}</div>
                </GlowCard>

                <GlowCard glowOnHover className="flex flex-col items-center justify-center py-20 border-white/[0.05] bg-white/[0.01] group">
                    <Zap size={22} className="text-[var(--color-primary)] mb-12 opacity-40 group-hover:opacity-100 transition-all duration-500" strokeWidth={1.5} />
                    <div className="text-5xl sm:text-6xl font-light text-zinc-100 tracking-wider mb-5">
                        {loading ? '...' : stats.sets}
                        <span className="text-xs text-zinc-600 ml-3 font-bold tracking-widest uppercase">{t('sets')}</span>
                    </div>
                    <div className="text-[9px] text-zinc-500 tracking-[0.6em] uppercase font-bold opacity-40 group-hover:opacity-80 transition-opacity">{t('dashboard.completed_sets')}</div>
                </GlowCard>
            </div>

            <div className="mt-48 text-[10px] text-zinc-700 tracking-[0.8em] font-light uppercase opacity-40 font-bold text-center">
                {t('dashboard.intro')}
            </div>
        </div>
    );
};

export default Dashboard;
