import React, { useState, useRef, useEffect } from 'react';
import GlowCard from '../components/ui/GlowCard';
import GlowButton from '../components/ui/GlowButton';
import { 
    User, 
    Settings, 
    ArrowLeft, 
    LogOut, 
    Camera, 
    Mail, 
    Phone,
    Scale,
    Activity,
    Flame,
    Zap
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../context/LanguageContext';

const Profile = ({ onBackToDashboard }) => {
    // ---- 1. Hook & States ----
    const { language, changeLanguage, t } = useLanguage();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [avatar, setAvatar] = useState(null);
    const [totalMinutes, setTotalMinutes] = useState(0);
    const [joinDate, setJoinDate] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [activeSubView, setActiveSubView] = useState('main');
    const fileInputRef = useRef(null);

    // 身體指標
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [gender, setGender] = useState('male');
    const [birthday, setBirthday] = useState('');
    const [activityLevel, setActivityLevel] = useState(1.2);
    const [targetCalories, setTargetCalories] = useState('');

    // ---- 2. Derived State ----
    const bmi = (weight && height) ? (weight / Math.pow(height/100, 2)).toFixed(1) : '--';
    
    const calculateBMR = () => {
        if (!weight || !height || !birthday) return 1700;
        const born = new Date(birthday);
        const age = new Date().getFullYear() - born.getFullYear();
        let base = (10 * weight) + (6.25 * height) - (5 * age);
        return gender === 'male' ? Math.round(base + 5) : Math.round(base - 161);
    };

    const bmr = calculateBMR();
    const tdee = Math.round(bmr * activityLevel);

    // ---- 3. Fetch Data ----
    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setEmail(user.email);
        setPhone(user.phone || '');
        setJoinDate(new Date(user.created_at).toLocaleDateString());

        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (profile) {
            setName(profile.full_name || '無名氏');
            setAvatar(profile.avatar_url);
            setHeight(profile.height || '');
            setWeight(profile.weight || '');
            setGender(profile.gender || 'male');
            setBirthday(profile.birthday || '');
            setActivityLevel(profile.activity_level || 1.2);
            setTargetCalories(profile.target_calories || '');
        }

        const { data: workouts } = await supabase
            .from('workouts')
            .select('duration_seconds')
            .eq('user_id', user.id);
        
        if (workouts) {
            const totalSec = workouts.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
            setTotalMinutes(Math.floor(totalSec / 60));
        }
    };

    // ---- 4. Handlers ----
    const handleUpdateProfile = async (overrideCalories = null) => {
        setSaving(true);
        setMessage('');
        try {
            const finalCalories = overrideCalories !== null 
                ? (overrideCalories !== '' ? Math.max(0, parseInt(overrideCalories) || tdee) : tdee)
                : (targetCalories !== '' ? Math.max(0, parseInt(targetCalories) || tdee) : tdee);

            const { data: { user } } = await supabase.auth.getUser();
            const { error: profileError } = await supabase
                .from('profiles')
                .upsert({
                    id: user.id,
                    full_name: name,
                    phone: phone,
                    avatar_url: avatar,
                    language: language,
                    birthday: birthday || null,
                    gender: gender,
                    activity_level: activityLevel,
                    height: parseFloat(height) || null,
                    weight: parseFloat(weight) || null,
                    target_calories: finalCalories,
                    updated_at: new Date().toISOString()
                });
            
            if (profileError) throw profileError;
            
            setMessage(t('msg.sync_success'));
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Update Profile Error:', error);
            setMessage(t('msg.sync_failed') + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setMessage(t('msg.avatar_syncing'));
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `avatars/${fileName}`;
            const { error: uploadError } = await supabase.storage
                .from('assets')
                .upload(filePath, file);

            if (uploadError) throw uploadError;
            const { data: publicUrlData } = supabase.storage
                .from('assets')
                .getPublicUrl(filePath);

            setAvatar(publicUrlData.publicUrl);
            setMessage(t('msg.avatar_success'));
        } catch (error) {
            setMessage(t('msg.sync_failed') + error.message);
        } finally {
            setTimeout(() => setMessage(''), 3000);
        }
    };

    // ---- 5. Renderers ----
    const renderSettingsView = () => (
        <div className="w-full h-full flex flex-col items-center">
            <header className="w-full max-w-5xl mb-20 flex justify-between items-center px-4 sm:px-0">
                <div className="flex items-center gap-6">
                    <button 
                        onClick={async () => {
                            await handleUpdateProfile(targetCalories);
                            if (onBackToDashboard) onBackToDashboard();
                            else setActiveSubView('main');
                        }} 
                        className="group flex items-center gap-4 px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 transition-all active:scale-95"
                    >
                        <ArrowLeft size={18} className="text-[var(--color-primary)] opacity-60 group-hover:opacity-100 transition-opacity" />
                        <span className="text-[11px] tracking-[0.4em] text-zinc-400 uppercase group-hover:text-white font-extrabold">{t('back')}</span>
                    </button>
                    <div className="h-6 w-[1px] bg-white/10 mx-2"></div>
                    <h2 className="text-2xl font-light text-white/90 tracking-[0.2em] hidden sm:block">{t('settings.title')}</h2>
                </div>
                <button 
                    onClick={handleUpdateProfile} 
                    disabled={saving}
                    className="px-10 py-4 bg-[var(--color-primary)] text-zinc-900 text-[11px] font-bold tracking-[0.3em] rounded-full hover:brightness-125 transition-all uppercase"
                >
                    {saving ? t('syncing') : t('save')}
                </button>
            </header>

            <div className="w-full max-w-2xl px-4 sm:px-0 space-y-24">
                {/* 1. 環境設定 */}
                <section className="space-y-8">
                    <div className="flex items-center gap-4 px-2">
                        <Settings size={15} className="text-[var(--color-primary)] opacity-60" />
                        <h3 className="text-[11px] tracking-[0.5em] uppercase text-zinc-500 font-bold">{t('settings.env')}</h3>
                    </div>
                    <GlowCard className="p-10 space-y-10 border-white/[0.05]">
                        <div className="flex justify-between items-center border-b border-white/[0.03] pb-10">
                            <span className="text-[11px] tracking-widest text-zinc-600 uppercase font-bold">{t('settings.lang')}</span>
                            <select 
                                value={language}
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="bg-transparent text-white text-sm outline-none cursor-pointer font-light appearance-none"
                            >
                                <option value="zh-TW" className="bg-zinc-900">繁體中文</option>
                                <option value="en" className="bg-zinc-900">English</option>
                            </select>
                        </div>
                    </GlowCard>
                </section>

                {/* 2. 生理數據 - 拆分為獨立卡片以釋放間距 */}
                <section className="space-y-10 text-center sm:text-left">
                    <div className="flex items-center gap-4 px-2">
                        <Scale size={15} className="text-[var(--color-primary)] opacity-60" />
                        <h3 className="text-[11px] tracking-[0.5em] uppercase text-zinc-500 font-bold">{t('settings.bio')}</h3>
                    </div>
                    
                    {/* 身高體重卡片 */}
                    <GlowCard className="p-12 sm:p-14 border-white/[0.08] bg-white/[0.01]">
                        <div className="grid grid-cols-2 gap-12">
                            <div className="space-y-5">
                                <span className="text-[11px] tracking-widest text-zinc-600 block uppercase ml-1 font-bold">{t('settings.height')} CM</span>
                                <input value={height} onChange={(e) => setHeight(e.target.value)} onBlur={handleUpdateProfile} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-8 text-4xl font-light text-white outline-none focus:border-[var(--color-primary)]/50 transition-all placeholder:opacity-10" placeholder="0" />
                            </div>
                            <div className="space-y-5">
                                <span className="text-[11px] tracking-widest text-zinc-600 block uppercase ml-1 font-bold">{t('settings.weight')} KG</span>
                                <input value={weight} onChange={(e) => setWeight(e.target.value)} onBlur={handleUpdateProfile} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-8 text-4xl font-light text-white outline-none focus:border-[var(--color-primary)]/50 transition-all placeholder:opacity-10" placeholder="0" />
                            </div>
                        </div>
                    </GlowCard>

                    {/* 活動強度卡片 - 增加頂部間距 */}
                    <div className="pt-10">
                        <GlowCard className="p-12 sm:p-14 border-white/[0.08] bg-white/[0.01] flex flex-col sm:flex-row justify-between items-center gap-12">
                            <div className="space-y-4 text-center sm:text-left">
                                <span className="text-[11px] tracking-widest text-zinc-600 uppercase block font-bold">{t('settings.activity')}</span>
                                <select value={activityLevel} onChange={(e) => { setActivityLevel(parseFloat(e.target.value)); handleUpdateProfile(); }} className="bg-transparent text-lg text-[var(--color-primary)] p-0 outline-none cursor-pointer font-extrabold">
                                    <option value="1.2" className="bg-zinc-900">{t('activity.sedentary')}</option>
                                    <option value="1.375" className="bg-zinc-900">{t('activity.light')}</option>
                                    <option value="1.55" className="bg-zinc-900">{t('activity.moderate')}</option>
                                    <option value="1.725" className="bg-zinc-900">{t('activity.active')}</option>
                                </select>
                            </div>
                            <div className="text-center sm:text-right space-y-4">
                                <span className="text-[11px] tracking-widest text-zinc-600 uppercase block font-bold">BMI</span>
                                <div className="text-5xl font-light text-white tracking-tighter">{bmi}</div>
                            </div>
                        </GlowCard>
                    </div>
                </section>

                {/* 3. 熱量目標卡片 */}
                <section className="space-y-10">
                    <div className="flex items-center gap-4 px-2">
                        <Flame size={15} className="text-[var(--color-primary)] opacity-60" />
                        <h3 className="text-[11px] tracking-[0.5em] uppercase text-zinc-500 font-bold">{t('settings.daily_goal')}</h3>
                    </div>
                    <GlowCard className="p-12 sm:p-14 border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--color-primary)]/5 blur-[100px] rounded-full"></div>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-10 mb-16 relative z-10">
                            <div>
                                <h4 className="text-[12px] tracking-[0.5em] text-[var(--color-primary)] uppercase font-extrabold mb-3">{t('settings.daily_goal')}</h4>
                                <p className="text-[10px] text-[var(--color-primary)]/50 tracking-wider font-bold">{t('settings.goal_desc')}</p>
                            </div>
                            <button 
                                onClick={async () => { 
                                    setTargetCalories(tdee); 
                                    await handleUpdateProfile(tdee); 
                                }}
                                className="px-10 py-3.5 text-[11px] font-extrabold tracking-[0.2em] text-[var(--color-primary)] border-2 border-[var(--color-primary)]/40 rounded-full hover:bg-[var(--color-primary)] hover:text-zinc-900 transition-all uppercase"
                            >
                                {t('settings.recom')} {tdee}
                            </button>
                        </div>
                        <div className="flex items-center gap-6 relative z-10">
                            <div className="flex-1 flex items-baseline">
                                <input 
                                    value={targetCalories} 
                                    onChange={(e) => setTargetCalories(e.target.value)} 
                                    onBlur={handleUpdateProfile}
                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateProfile()}
                                    className="bg-transparent border-0 text-7xl sm:text-8xl font-light text-white w-full outline-none placeholder:opacity-10 tracking-tighter" 
                                    placeholder={tdee} 
                                />
                                <span className="text-[16px] text-[var(--color-primary)]/60 font-mono tracking-[0.4em] uppercase font-extrabold whitespace-nowrap shrink-0 ml-4">{t('kcal')}</span>
                            </div>
                            <button 
                                onClick={handleUpdateProfile}
                                disabled={saving}
                                className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 flex items-center justify-center hover:bg-[var(--color-primary)] hover:text-zinc-900 transition-all active:scale-95 group shadow-lg"
                                title={t('save')}
                            >
                                <Zap size={22} className={saving ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'} />
                            </button>
                        </div>
                    </GlowCard>

                    <div className="grid grid-cols-2 gap-8">
                        <div className="p-12 rounded-[40px] bg-white/5 border border-white/10">
                            <div className="text-[11px] tracking-[0.4em] text-zinc-600 uppercase mb-5 font-bold">{t('settings.tdee_label')}</div>
                            <div className="text-4xl font-light text-zinc-400 tracking-tight">{tdee} <span className="text-[12px] opacity-40 font-bold ml-2">{t('kcal')}</span></div>
                        </div>
                        <div className="p-12 rounded-[40px] bg-white/5 border border-white/10 text-right">
                            <div className="text-[11px] tracking-[0.4em] text-zinc-600 uppercase mb-5 font-bold">{t('settings.bmr_label')}</div>
                            <div className="text-4xl font-light text-zinc-400 tracking-tight">{bmr} <span className="text-[12px] opacity-40 font-bold ml-2">{t('kcal')}</span></div>
                        </div>
                    </div>
                </section>
            </div>
            
            <div className="mt-32 pb-32 opacity-20 text-[9px] tracking-[1em] uppercase font-bold text-zinc-900">Synchronized Navigation</div>
            {message && <p className={`fixed bottom-12 left-1/2 -translate-x-1/2 px-12 py-4 rounded-full backdrop-blur-3xl border border-white/5 text-[11px] tracking-widest shadow-2xl z-[100] ${message.includes('失敗') || message.includes('Failed') ? 'text-red-400 bg-red-500/10' : 'text-emerald-400 bg-emerald-500/10'}`}>{message}</p>}
        </div>
    );

    const renderMainView = () => (
        <div className="w-full max-w-5xl px-4 sm:px-0 fade-in-slow">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-14">
                <GlowCard className="lg:col-span-2 flex flex-col justify-center px-10 sm:px-16 py-28 relative overflow-hidden group border-white/[0.05]">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--color-primary)]/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2 group-hover:bg-[var(--color-primary)]/10 transition-colors"></div>
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-16 mb-24 relative z-10">
                        <div className="flex flex-col items-center gap-6 shrink-0">
                            <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
                            <div onClick={() => fileInputRef.current?.click()} className="relative w-40 h-40 rounded-full border-2 border-[var(--color-primary)]/20 flex flex-col items-center justify-center bg-[var(--color-primary)]/10 shadow-[0_0_60px_rgba(var(--color-primary-rgb),0.2)] cursor-pointer group/avatar overflow-hidden transition-transform hover:scale-105 active:scale-95">
                                {avatar ? (<img src={avatar} alt="Avatar" className="w-full h-full object-cover" />) : (<User size={60} className="text-[var(--color-primary)]/40" strokeWidth={1} />)}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center backdrop-blur-sm">
                                    <Camera size={32} className="text-white mb-2" />
                                    <span className="text-[9px] text-zinc-300 tracking-[0.2em] font-bold uppercase">{t('profile.update_avatar')}</span>
                                </div>
                            </div>
                            {avatar && <button onClick={() => setAvatar(null)} className="text-[10px] text-zinc-600 hover:text-red-400 tracking-[0.4em] transition-colors uppercase font-bold">{t('profile.remove_avatar')}</button>}
                        </div>
                        <div className="flex flex-col gap-6 w-full text-center md:text-left">
                            <h2 className="text-4xl sm:text-5xl font-light text-white tracking-tight leading-tight">{name || '無名氏'}</h2>
                            <div className="space-y-2">
                                <div className="text-[10px] text-zinc-500 tracking-[0.5em] uppercase font-bold">{t('profile.member_since')} <span className="text-white/30 font-mono ml-3">{joinDate}</span></div>
                                <div className="text-[10px] text-[var(--color-primary)] tracking-[0.5em] uppercase font-bold opacity-70">{t('profile.level')}</div>
                            </div>
                            
                            <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-8">
                                <div className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-4 font-bold">
                                    <Mail size={12} className="text-[var(--color-primary)] opacity-40" /> {email}
                                </div>
                                <div className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-4 font-bold">
                                    <Phone size={12} className="text-[var(--color-primary)] opacity-40" /> {phone || '未綁定設備'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-20 border-t border-white/10 pt-20 relative z-10">
                        <div className="space-y-6">
                            <div className="text-zinc-600 text-[11px] tracking-[0.4em] uppercase font-bold">{t('profile.accumulated')}</div>
                            <div className="flex items-baseline gap-4">
                                <span className="text-7xl font-light text-[var(--color-primary)] tracking-tighter leading-none">{totalMinutes}</span>
                                <span className="text-[11px] text-zinc-600 tracking-[0.2em] uppercase font-bold">{t('min')}</span>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div className="text-zinc-600 text-[11px] tracking-[0.4em] uppercase font-bold">{t('profile.metrics_title')}</div>
                            <div className="flex flex-col gap-3">
                                <div className="text-4xl font-light text-white tracking-tighter leading-none">BMI {bmi}</div>
                                <div className="text-[11px] text-zinc-600 tracking-[0.2em] uppercase mt-3 font-bold">{weight || 0}{t('kg')} / {height || 0}{t('cm')}</div>
                            </div>
                        </div>
                    </div>
                </GlowCard>

                <div className="flex flex-col gap-4">
                    <GlowButton onClick={() => setActiveSubView('settings')} variant="outline" className="w-full h-28 flex items-center justify-start px-10 gap-8 border-white/[0.05] bg-white/[0.01] hover:bg-white/[0.03] group relative overflow-hidden transition-all">
                        <div className="absolute top-0 right-0 w-24 h-full bg-[var(--color-primary)]/[0.03] -skew-x-12 translate-x-12 group-hover:translate-x-6 transition-transform duration-700"></div>
                        <Settings size={18} className="text-[var(--color-primary)] opacity-60 group-hover:scale-110 transition-transform shrink-0" />
                        <div className="flex flex-col items-start gap-1">
                            <span className="text-[11px] tracking-[0.4em] text-white uppercase font-bold">{t('profile.settings_btn')}</span>
                            <span className="text-[9px] text-zinc-600 tracking-normal uppercase font-bold opacity-60">{t('profile.settings_desc')}</span>
                        </div>
                    </GlowButton>
                    <GlowButton onClick={() => supabase.auth.signOut()} variant="outline" className="w-full h-24 flex items-center justify-start px-10 gap-8 border-red-500/5 hover:border-red-500/10 group bg-red-900/[0.01] hover:bg-red-900/[0.03] transition-all">
                        <LogOut size={16} className="text-red-900/40 group-hover:text-red-500 transition-colors shrink-0" />
                        <span className="text-[9px] tracking-[0.4em] text-zinc-600 group-hover:text-red-500/80 uppercase font-bold text-left">{t('profile.signout')}</span>
                    </GlowButton>
                </div>
            </div>
        </div>
    );

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 py-24 sm:py-32 fade-in-slow overflow-y-auto">
            {activeSubView === 'main' ? renderMainView() : renderSettingsView()}
            <div className="mt-48 text-[9px] text-zinc-900 tracking-[0.8em] font-light uppercase opacity-30 font-bold">
                Synchronized with Space
            </div>
        </div>
    );
};

export default Profile;
