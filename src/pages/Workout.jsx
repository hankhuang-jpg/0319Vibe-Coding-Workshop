import React, { useState, useEffect } from 'react';
import MinimalInput from '../components/ui/MinimalInput';
import GlowButton from '../components/ui/GlowButton';
import { Play, Square, X } from 'lucide-react';

const Workout = () => {
    const [isActive, setIsActive] = useState(false);
    const [seconds, setSeconds] = useState(0);

    // 紀錄表單的 State
    const [exercise, setExercise] = useState('');
    const [weight, setWeight] = useState('');
    const [reps, setReps] = useState('');
    const [tag, setTag] = useState('');
    const [records, setRecords] = useState([]);
    const [showSuccess, setShowSuccess] = useState(false);

    const availableTags = ['胸', '背', '腿', '肩', '核心', '有氧'];

    // 極簡計時器邏輯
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
    const handleRecord = () => {
        if (!exercise.trim()) return; // 至少要填寫動作名稱

        const newRecord = {
            id: Date.now(),
            exercise,
            weight,
            reps,
            tag,
            time: formatTime(seconds)
        };

        setRecords([newRecord, ...records]);
        setShowSuccess(true);

        // 重置部分欄位準備下一組
        setWeight('');
        setReps('');

        // 成功提示 2 秒後消失
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleDeleteRecord = (id) => {
        setRecords(records.filter(r => r.id !== id));
    };

    return (
        <div className="w-full min-h-screen flex flex-col items-center p-8 fade-in-slow relative overflow-x-hidden pt-20 pb-40">

            {/* 若隱若現的背景光暈 (代表訓練中的高能狀態) */}
            <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full blur-[150px] transition-all duration-1000 ease-out pointer-events-none z-0 ${isActive ? 'bg-[var(--color-primary)]/10' : 'bg-transparent'}`}></div>

            {/* 計時器主體 */}
            <div className="z-10 flex flex-col items-center mb-12">
                <h2 className="text-zinc-600 font-light tracking-[0.4em] text-xs uppercase mb-8">CURRENT FOCUS</h2>

                {/* 極大、極細的數字字體，營造時間流動的寂靜感 */}
                <div className={`text-7xl sm:text-9xl font-light tracking-widest transition-all duration-1000 ${isActive ? 'text-[var(--color-primary)] glow-text drop-shadow-md' : 'text-zinc-400 opacity-50'}`}>
                    {formatTime(seconds)}<span className="text-2xl sm:text-4xl text-zinc-600 ml-4">{isActive ? '.00' : ''}</span>
                </div>

                <div className="mt-16 flex gap-8">
                    <GlowButton onClick={() => setIsActive(!isActive)} variant={isActive ? "ghost" : "primary"} className="!w-16 !h-16 !p-0 !rounded-full">
                        {isActive ? <Square size={20} className="text-zinc-400" /> : <Play size={20} className="ml-1" />}
                    </GlowButton>
                </div>
            </div>

            {/* 紀錄表單區塊 - 強化功能、留存資料 */}
            <div className="w-full max-w-md flex flex-col gap-8 z-10 bg-[var(--color-lumen-surface)]/20 p-8 rounded-2xl border border-white/5 backdrop-blur-md shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                <h3 className="text-xs text-zinc-500 tracking-[0.2em] mb-2 text-center relative">RECORD</h3>

                <MinimalInput
                    value={exercise}
                    onChange={(e) => setExercise(e.target.value)}
                    id="exercise"
                    label="動作名稱"
                    type="text"
                    className="w-full"
                    placeholder="如：啞鈴臥推"
                />

                <div className="flex flex-col gap-4 mt-2">
                    <span className="text-[10px] text-[var(--color-primary)]/50 tracking-widest uppercase">部位標籤</span>
                    <div className="flex gap-3 flex-wrap">
                        {availableTags.map((t) => (
                            <button
                                key={t}
                                onClick={() => setTag(tag === t ? '' : t)}
                                className={`text-[10px] px-4 py-1.5 rounded-full border transition-all duration-300 tracking-widest outline-none
                                    ${tag === t
                                        ? 'border-[var(--color-primary)] text-[var(--color-primary)] shadow-[0_0_8px_rgba(141,164,190,0.3)] bg-[var(--color-primary)]/10'
                                        : 'border-white/10 text-zinc-500 hover:border-white/30 hover:text-zinc-300'}`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex gap-6 mt-4">
                    <MinimalInput
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        id="weight"
                        label="重量 (kg)"
                        type="number"
                        className="flex-1"
                    />
                    <MinimalInput
                        value={reps}
                        onChange={(e) => setReps(e.target.value)}
                        id="reps"
                        label="次數"
                        type="number"
                        className="flex-1"
                    />
                </div>

                <GlowButton
                    onClick={handleRecord}
                    variant="outline"
                    className={`mt-4 text-xs w-full tracking-[0.2em] ${showSuccess ? 'border-[var(--color-primary)]/50 text-[var(--color-primary)]' : ''}`}
                >
                    {showSuccess ? '已記錄殘留' : '記錄殘留'}
                </GlowButton>

                {/* 歷史紀錄展示 (即時反饋) */}
                {records.length > 0 && (
                    <div className="mt-6 flex flex-col gap-2 border-t border-white/5 pt-4">
                        {records.map((r) => (
                            <div key={r.id || r.exercise} className="group flex justify-between items-center text-[11px] font-light tracking-widest text-zinc-400 fade-in-slow hover:bg-white/[0.02] p-2 -mx-2 rounded-lg transition-colors">
                                <div className="flex items-center gap-3">
                                    {r.tag && <span className="text-[10px] text-[var(--color-primary)]/80 border border-[var(--color-primary)]/30 px-2 py-0.5 rounded-sm bg-[var(--color-primary)]/5">{r.tag}</span>}
                                    <span className="text-zinc-200">{r.exercise}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-zinc-500 flex gap-3 text-right items-center">
                                        {r.weight && <span>{r.weight} <span className="text-[9px] opacity-50">kg</span></span>}
                                        {r.reps && <span>{r.reps} <span className="text-[9px] opacity-50">reps</span></span>}
                                        {r.time && r.time !== '00:00' && <span className="text-[var(--color-primary)]/60 text-[10px] ml-2 font-mono py-0.5 px-2 border border-white/5 rounded-full">{r.time}</span>}
                                    </div>
                                    <button
                                        onClick={() => handleDeleteRecord(r.id)}
                                        className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400/80 transition-all duration-300 outline-none pointer-events-none group-hover:pointer-events-auto"
                                    >
                                        <X size={14} />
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
