import React, { useState, useEffect } from 'react';
import MinimalInput from '../components/ui/MinimalInput';
import GlowButton from '../components/ui/GlowButton';
import { Play, Square, X, Timer as TimerIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../context/LanguageContext';

const Workout = () => {
    const { t } = useLanguage();
    const [isActive, setIsActive] = useState(false);
    const [seconds, setSeconds] = useState(0);

    // 紀錄表單的 State
    const [exercise, setExercise] = useState('');
    const [weight, setWeight] = useState('');
    const [reps, setReps] = useState('');
    const [tag, setTag] = useState('');
    const [records, setRecords] = useState([]);
    const [showSuccess, setShowSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    const availableTags = ['胸', '背', '腿', '肩', '核心', '有氧'];

    // 獲取歷史紀錄
    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('workouts')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (!error && data) {
            setRecords(data.map(r => ({
                id: r.id,
                exercise: r.exercise_name,
                weight: r.weight,
                reps: r.reps,
                tag: r.tag,
                time: formatTime(r.duration_seconds)
            })));
        }
        setLoading(false);
    };

    // 計時器邏輯
    useEffect(() => {
        let interval = null;
        if (isActive) {
            interval = setInterval(() => {
                setSeconds(seconds => seconds + 1);
            }, 1000);
        } else if (!isActive && seconds !== 0) {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isActive, seconds]);

    const formatTime = (totalSeconds) => {
        const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // 儲存動作狀態
    const handleRecord = async () => {
        if (!exercise.trim()) return;

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
            .from('workouts')
            .insert([{
                user_id: user.id,
                exercise_name: exercise,
                weight: weight ? parseFloat(weight) : null,
                reps: reps ? parseInt(reps) : null,
                tag,
                duration_seconds: seconds
            }])
            .select();

        if (error) {
            console.error('Error saving workout:', error);
            return;
        }

        if (data) {
            const newRecord = {
                id: data[0].id,
                exercise: data[0].exercise_name,
                weight: data[0].weight,
                reps: data[0].reps,
                tag: data[0].tag,
                time: formatTime(data[0].duration_seconds)
            };
            setRecords([newRecord, ...records]);
        }

        setShowSuccess(true);
        setWeight('');
        setReps('');
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleDeleteRecord = async (id) => {
        const { error } = await supabase
            .from('workouts')
            .delete()
            .eq('id', id);
        
        if (!error) {
            setRecords(records.filter(r => r.id !== id));
        }
    };

    return (
        <div className="w-full min-h-screen flex flex-col items-center p-8 fade-in-slow relative overflow-x-hidden pt-20 pb-40">

            <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full blur-[150px] transition-all duration-1000 ease-out pointer-events-none z-0 ${isActive ? 'bg-[var(--color-primary)]/10' : 'bg-transparent'}`}></div>

            {/* 計時器主體 */}
            <div className="z-10 flex flex-col items-center mb-16">
                <h2 className="text-zinc-600 font-bold tracking-[0.5em] text-[10px] uppercase mb-10 opacity-60">{t('workout.focus')}</h2>

                <div className={`text-8xl sm:text-9xl font-light tracking-widest transition-all duration-1000 ${isActive ? 'text-[var(--color-primary)] glow-text drop-shadow-md' : 'text-zinc-400 opacity-50'}`}>
                    {formatTime(seconds)}<span className="text-2xl sm:text-4xl text-zinc-600 ml-4 font-mono">{isActive ? '.00' : ''}</span>
                </div>

                <div className="mt-16 flex gap-10">
                    <GlowButton onClick={() => setIsActive(!isActive)} variant={isActive ? "ghost" : "primary"} className="!w-20 !h-20 !p-0 !rounded-full shadow-2xl transition-transform active:scale-95">
                        {isActive ? <Square size={24} className="text-zinc-400" /> : <Play size={24} className="ml-1.5" />}
                    </GlowButton>
                </div>
            </div>

            {/* 紀錄表單 */}
            <div className="w-full max-w-lg flex flex-col gap-10 z-10 bg-white/[0.02] p-10 sm:p-12 rounded-[40px] border border-white/[0.05] backdrop-blur-2xl shadow-2xl">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[10px] text-zinc-500 tracking-[0.4em] font-extrabold uppercase">{t('workout.record_title')}</h3>
                    {isActive && <div className="flex items-center gap-2 animate-pulse"><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div><span className="text-[9px] text-red-500 font-bold tracking-widest">RECORDING</span></div>}
                </div>

                <MinimalInput
                    value={exercise}
                    onChange={(e) => setExercise(e.target.value)}
                    id="exercise"
                    label={t('workout.exercise_label')}
                    type="text"
                    className="w-full"
                    placeholder={t('workout.exercise_placeholder')}
                />

                <div className="flex flex-col gap-5">
                    <span className="text-[10px] text-zinc-600 tracking-widest uppercase font-bold">{t('workout.tag_label')}</span>
                    <div className="flex gap-4 flex-wrap">
                        {availableTags.map((t) => (
                            <button
                                key={t}
                                onClick={() => setTag(tag === t ? '' : t)}
                                className={`text-[10px] px-6 py-2 rounded-full border transition-all duration-400 tracking-widest outline-none font-bold
                                    ${tag === t
                                        ? 'border-[var(--color-primary)]/60 text-[var(--color-primary)] bg-[var(--color-primary)]/10 shadow-[0_0_15px_rgba(var(--color-primary-rgb),0.1)]'
                                        : 'border-white/5 text-zinc-500 hover:border-white/20 hover:text-zinc-300 bg-white/[0.01]'}`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex gap-10">
                    <MinimalInput
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        id="weight"
                        label={t('workout.weight_label')}
                        type="number"
                        className="flex-1"
                    />
                    <MinimalInput
                        value={reps}
                        onChange={(e) => setReps(e.target.value)}
                        id="reps"
                        label={t('workout.reps_label')}
                        type="number"
                        className="flex-1"
                    />
                </div>

                <GlowButton
                    onClick={handleRecord}
                    variant="outline"
                    className={`mt-4 py-6 text-[11px] w-full tracking-[0.4em] font-extrabold border-white/10 ${showSuccess ? 'border-[var(--color-primary)]/50 text-[var(--color-primary)] shadow-[0_0_30px_rgba(var(--color-primary-rgb),0.1)]' : 'hover:border-white/20'}`}
                >
                    {showSuccess ? t('workout.save_success') : t('workout.save_btn')}
                </GlowButton>

                {/* 歷史紀錄 */}
                {records.length > 0 && (
                    <div className="mt-8 flex flex-col gap-4 border-t border-white/5 pt-10">
                        {records.slice(0, 5).map((r) => (
                            <div key={r.id || r.exercise} className="group flex justify-between items-center text-[11px] font-medium tracking-[0.1em] text-zinc-500 fade-in-slow hover:bg-white/[0.02] p-4 -mx-4 rounded-2xl transition-all">
                                <div className="flex items-center gap-5">
                                    {r.tag && <span className="text-[9px] text-[var(--color-primary)] font-bold border border-[var(--color-primary)]/20 px-3 py-1 rounded-full bg-[var(--color-primary)]/5 tracking-normal">{r.tag}</span>}
                                    <span className="text-zinc-200">{r.exercise}</span>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="flex gap-4 items-center font-mono">
                                        {r.weight && <span className="text-zinc-400">{r.weight}<span className="text-[9px] opacity-40 ml-1">KG</span></span>}
                                        {r.reps && <span className="text-zinc-400">{r.reps}<span className="text-[9px] opacity-40 ml-1">REPS</span></span>}
                                        {r.time && r.time !== '00:00' && <span className="text-[var(--color-primary)]/50 text-[10px] bg-white/5 px-3 py-1 rounded-full border border-white/5">{r.time}</span>}
                                    </div>
                                    <button
                                        onClick={() => handleDeleteRecord(r.id)}
                                        className="opacity-0 group-hover:opacity-100 text-zinc-700 hover:text-red-500 transition-all active:scale-90"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Workout;
