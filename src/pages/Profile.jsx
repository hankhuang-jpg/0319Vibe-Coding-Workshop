import React, { useState, useRef } from 'react';
import GlowCard from '../components/ui/GlowCard';
import GlowButton from '../components/ui/GlowButton';
import { User, Settings, LogOut, Mail, Phone, Camera, Trash2 } from 'lucide-react';

const Profile = () => {
    // 讓個人資料轉為可編輯的狀態 (Controlled Component)
    const [name, setName] = useState('殘光行者');
    const [email, setEmail] = useState('lumen@example.com');
    const [phone, setPhone] = useState('0900-123-456');
    const [avatar, setAvatar] = useState(null);
    const fileInputRef = useRef(null);

    const handleAvatarUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setAvatar(imageUrl);
        }
    };

    const handleAvatarDelete = (e) => {
        e.stopPropagation(); // 避免觸發上傳點擊
        setAvatar(null);
        if (fileInputRef.current) fileInputRef.current.value = ''; // 允許重新上傳相同檔案
    };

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

                {/* 核心個人資訊，輸入框化且極簡留白 */}
                <GlowCard className="md:col-span-2 flex flex-col justify-center px-12 py-16">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-12 mb-16">
                        {/* 大頭貼互動區域：支援上傳與刪除 */}
                        <div className="flex flex-col items-center gap-4 shrink-0">
                            {/* 隱藏的檔案輸入框 */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleAvatarUpload}
                                accept="image/*"
                                className="hidden"
                            />

                            {/* 點擊上傳區域 */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="relative w-24 h-24 rounded-full border border-[var(--color-primary)]/20 flex flex-col items-center justify-center bg-[var(--color-primary)]/5 shadow-[0_0_20px_rgba(141,164,190,0.05)] cursor-pointer group overflow-hidden transition-all duration-300 hover:border-[var(--color-primary)]/50"
                            >
                                {avatar ? (
                                    <>
                                        {/* 順利顯示上傳的圖片 */}
                                        <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />

                                        {/* Hover 遮罩顯示替換提示 */}
                                        <div className="absolute inset-0 bg-[var(--color-lumen-bg)]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center backdrop-blur-sm">
                                            <Camera size={24} className="text-[var(--color-primary)]/80" strokeWidth={1.5} />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <User size={32} className="text-[var(--color-primary)]/50 group-hover:scale-110 transition-transform duration-500" strokeWidth={1} />
                                        <div className="absolute inset-0 bg-[var(--color-lumen-bg)]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center backdrop-blur-sm">
                                            <Camera size={16} className="text-[var(--color-primary)]/80 mb-1" strokeWidth={1.5} />
                                            <span className="text-[9px] text-[var(--color-primary)]/80 tracking-widest">更換頭像</span>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* 若有頭像則顯示專屬的獨立刪除按鈕 */}
                            {avatar && (
                                <button
                                    onClick={handleAvatarDelete}
                                    className="text-[10px] text-zinc-600 hover:text-red-400 flex items-center gap-1.5 tracking-widest transition-colors outline-none"
                                >
                                    <Trash2 size={12} />
                                    <span>移除</span>
                                </button>
                            )}
                        </div>

                        <div className="flex flex-col gap-2 w-full max-w-xs">
                            {/* 可編輯的名稱 */}
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="bg-transparent border-0 border-b border-white/5 hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)]/80 focus:ring-0 text-2xl font-light text-zinc-200 tracking-widest px-0 py-1 transition-colors outline-none w-full shadow-none"
                                placeholder="輸入名稱"
                            />
                            <div className="text-xs text-zinc-600 tracking-[0.2em] mb-4">ID: LUMEN-7734</div>

                            {/* 聯絡資訊 */}
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-4 text-xs tracking-wider group">
                                    <Mail size={14} className="text-zinc-600 group-focus-within:text-[var(--color-primary)] transition-colors" />
                                    <input
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="bg-transparent border-0 border-b border-transparent hover:border-white/10 focus:border-[var(--color-primary)]/50 focus:ring-0 text-zinc-400 font-light px-0 py-1 transition-colors outline-none w-full shadow-none"
                                        placeholder="輸入 Email"
                                    />
                                </div>
                                <div className="flex items-center gap-4 text-xs tracking-wider group">
                                    <Phone size={14} className="text-zinc-600 group-focus-within:text-[var(--color-primary)] transition-colors" />
                                    <input
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="bg-transparent border-0 border-b border-transparent hover:border-white/10 focus:border-[var(--color-primary)]/50 focus:ring-0 text-zinc-400 font-light px-0 py-1 transition-colors outline-none w-full shadow-none"
                                        placeholder="輸入電話號碼"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 數據紀錄 */}
                    <div className="grid grid-cols-2 gap-8 border-t border-white/5 pt-8">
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

                {/* 操作選項，確保 icon 與文字有距離且不重疊 */}
                <div className="flex flex-col gap-6 justify-center">
                    <GlowButton variant="outline" className="w-full h-20 flex items-center justify-start px-8 text-xs tracking-[0.2em] group overflow-hidden">
                        <Settings size={18} className="text-zinc-500 mr-6 shrink-0" strokeWidth={1} />
                        <span className="text-zinc-400 group-hover:text-zinc-200 transition-colors">系統偏好</span>
                    </GlowButton>

                    <GlowButton variant="outline" className="w-full h-20 flex items-center justify-start px-8 text-xs tracking-[0.2em] group border-red-900/10 hover:border-red-500/20 hover:bg-red-500/5 hover:text-red-400">
                        <LogOut size={18} className="text-red-900/40 group-hover:text-red-500/60 transition-colors mr-6 shrink-0" strokeWidth={1} />
                        <span className="text-zinc-500 group-hover:text-red-400/80 transition-colors">中斷連線</span>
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
