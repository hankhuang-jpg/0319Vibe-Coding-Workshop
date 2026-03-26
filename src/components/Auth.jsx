import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import GlowButton from './ui/GlowButton';
import MinimalInput from './ui/MinimalInput';
import { Mail, Lock, Chrome, Phone, MessageSquare, ArrowLeft, MessageCircle } from 'lucide-react';

const Auth = ({ onRecovered, initialView = 'login' }) => {
  const [loading, setLoading] = useState(false);
  const [authMethod, setAuthMethod] = useState('email'); // 'email', 'phone', 'social'
  const [authView, setAuthView] = useState(initialView); // login, signup, forgot, updatePassword
  const [message, setMessage] = useState('');
  
  // 當 initialView 改變時重新更新視圖 (例如從 App.jsx 傳入 updatePassword)
  useEffect(() => {
    if (initialView === 'updatePassword') {
      setAuthView('updatePassword');
      setAuthMethod('email');
    }
  }, [initialView]);
  
  // Email states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Phone states
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+886');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);

  useEffect(() => {
    // 監聽密碼重設的回調
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthView('updatePassword');
      }
    });
  }, []);

  const resetMessage = () => setMessage('');
  
  const formatPhoneNumber = (code, number) => {
    // 若使用者輸入 0912... 去掉開頭的 0
    const cleanNumber = number.startsWith('0') ? number.substring(1) : number;
    return `${code}${cleanNumber}`;
  };

  // Email Auth
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    resetMessage();
    try {
      if (authView === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage('註冊成功！請檢查您的 Email 以驗證。');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset Password Request
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    resetMessage();
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setMessage('密碼重設信已發送，請檢查您的 Email。');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Update Password (after clicking link)
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    resetMessage();
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setMessage('密碼已成功更新！');
      if (onRecovered) onRecovered();
      setTimeout(() => setAuthView('login'), 2000);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Phone Auth (Send OTP)
  const handlePhoneSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    resetMessage();
    const fullPhone = formatPhoneNumber(countryCode, phone);
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone: fullPhone });
      if (error) throw error;
      setShowOtpInput(true);
      setMessage('驗證碼已發送至您的手機。');
    } catch (error) {
      setMessage('發送失敗：' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Phone Auth (Verify OTP)
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    resetMessage();
    const fullPhone = formatPhoneNumber(countryCode, phone);
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: fullPhone,
        token: otp,
        type: 'sms'
      });
      if (error) throw error;
    } catch (error) {
      setMessage('驗證碼錯誤。');
    } finally {
      setLoading(false);
    }
  };

  // OAuth (Google / LINE)
  const handleOAuthLogin = async (provider) => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(`${provider === 'line' ? 'LINE' : 'Google'} 登入失敗。`);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[var(--color-lumen-bg)] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-[var(--color-primary)]/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10 fade-in-slow">
        <div className="text-center mb-12">
            <h1 className="text-3xl font-light text-zinc-200 tracking-[0.3em] glow-text mb-4">LUMEN FIT</h1>
            <p className="text-zinc-500 text-xs tracking-[0.4em] font-light">與空間同步呼吸</p>
        </div>

        <div className="bg-[var(--color-lumen-surface)]/20 backdrop-blur-2xl border border-white/5 p-10 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.3)] min-h-[500px] flex flex-col">
          
          {/* Tabs */}
          {!showOtpInput && (
            <div className="flex justify-center gap-8 mb-10 border-b border-white/5 pb-2">
                {['email', 'phone', 'social'].map(m => (
                    <button 
                        key={m}
                        onClick={() => { setAuthMethod(m); resetMessage(); }}
                        className={`text-[9px] tracking-[0.3em] uppercase transition-colors outline-none
                            ${authMethod === m ? 'text-[var(--color-primary)]' : 'text-zinc-600 hover:text-zinc-400'}`}
                    >
                        {m === 'email' ? 'Email' : m === 'phone' ? 'Phone' : 'Social'}
                    </button>
                ))}
            </div>
          )}

          <div className="flex-1 flex flex-col justify-center">
            {/* Email Form */}
            {authMethod === 'email' && (
              <div className="fade-in-slow">
                {authView === 'forgot' ? (
                  <form onSubmit={handleResetPassword} className="flex flex-col gap-6">
                    <h2 className="text-[10px] font-light text-zinc-500 tracking-[0.2em] mb-4 text-center uppercase">重設密碼</h2>
                    <div className="relative group">
                        <Mail size={16} className="absolute left-0 top-3 text-zinc-600 group-focus-within:text-[var(--color-primary)]/50 transition-colors" />
                        <MinimalInput id="email" type="email" label="EMAIL" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="!pl-8 w-full" required />
                    </div>
                    <GlowButton type="submit" variant="primary" className="mt-4 h-14" disabled={loading}>{loading ? '發送中...' : '發送重設信'}</GlowButton>
                    <button type="button" onClick={() => setAuthView('login')} className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors tracking-widest uppercase">返回登入</button>
                  </form>
                ) : authView === 'updatePassword' ? (
                  <form onSubmit={handleUpdatePassword} className="flex flex-col gap-6">
                    <h2 className="text-[10px] font-light text-zinc-500 tracking-[0.2em] mb-4 text-center uppercase">更新您的新密碼</h2>
                    <div className="relative group">
                        <Lock size={16} className="absolute left-0 top-3 text-zinc-600 group-focus-within:text-[var(--color-primary)]/50 transition-colors" />
                        <MinimalInput id="new-password" type="password" label="NEW PASSWORD" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="!pl-8 w-full" required />
                    </div>
                    <GlowButton type="submit" variant="primary" className="mt-4 h-14" disabled={loading}>{loading ? '更新密碼' : '確定更新'}</GlowButton>
                  </form>
                ) : (
                  <form onSubmit={handleEmailAuth} className="flex flex-col gap-6">
                    <h2 className="text-[10px] font-light text-zinc-500 tracking-[0.2em] mb-4 text-center uppercase">
                      {authView === 'signup' ? '註冊帳號' : '密碼登入'}
                    </h2>
                    <div className="relative group">
                        <Mail size={16} className="absolute left-0 top-3 text-zinc-600 group-focus-within:text-[var(--color-primary)]/50 transition-colors" />
                        <MinimalInput id="email" type="email" label="EMAIL" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="!pl-8 w-full" required />
                    </div>
                    <div className="relative group">
                        <Lock size={16} className="absolute left-0 top-3 text-zinc-600 group-focus-within:text-[var(--color-primary)]/50 transition-colors" />
                        <MinimalInput id="password" type="password" label="PASSWORD" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="!pl-8 w-full" required />
                        {authView === 'login' && (
                            <button 
                                type="button" 
                                onClick={() => setAuthView('forgot')}
                                className="absolute right-0 -bottom-6 text-[10px] text-zinc-600 hover:text-[var(--color-primary)]/50 transition-colors tracking-widest uppercase"
                            >
                                忘記密碼？
                            </button>
                        )}
                    </div>
                    <GlowButton type="submit" variant="primary" className="mt-4 h-14" disabled={loading}>
                      {loading ? '請稍候...' : (authView === 'signup' ? '註冊' : '進入')}
                    </GlowButton>
                    
                    <button 
                      type="button" 
                      onClick={() => setAuthView(authView === 'signup' ? 'login' : 'signup')}
                      className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors tracking-widest uppercase mt-4"
                    >
                      {authView === 'signup' ? '已有帳號？登入' : '尚無帳號？註冊'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {authMethod === 'phone' && (
              <div className="fade-in-slow">
                {!showOtpInput ? (
                    <form onSubmit={handlePhoneSendOtp} className="flex flex-col gap-6">
                        <h2 className="text-[10px] font-light text-zinc-500 tracking-[0.2em] mb-4 text-center uppercase">簡訊驗證登入</h2>
                        <div className="flex gap-2 relative group">
                            <div className="w-24 relative">
                                <Phone size={14} className="absolute left-0 top-3 text-zinc-600 pointer-events-none" />
                                <select 
                                    value={countryCode} 
                                    onChange={(e) => setCountryCode(e.target.value)}
                                    className="w-full bg-transparent border-0 border-b border-white/10 text-[10px] text-zinc-400 font-light pt-2 pb-1.5 pl-5 outline-none hover:border-[var(--color-primary)]/50 transition-colors cursor-pointer appearance-none uppercase tracking-widest"
                                >
                                    <option value="+886" className="bg-zinc-900 border-0">TW +886</option>
                                    <option value="+852" className="bg-zinc-900 border-0">HK +852</option>
                                    <option value="+81" className="bg-zinc-900 border-0">JP +81</option>
                                    <option value="+1" className="bg-zinc-900 border-0">US +1</option>
                                </select>
                            </div>
                            <div className="flex-1 relative">
                                <MinimalInput id="phone" type="tel" label="PHONE NUMBER" placeholder="912345678" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full" required />
                            </div>
                        </div>
                        <GlowButton type="submit" variant="primary" className="mt-4 h-14" disabled={loading}>{loading ? '發送中...' : '獲取驗證碼'}</GlowButton>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="flex flex-col gap-6">
                        <button onClick={() => setShowOtpInput(false)} type="button" className="flex items-center gap-2 text-[9px] text-zinc-600 tracking-widest mb-4 outline-none">
                            <ArrowLeft size={12} /> 返回修改號碼
                        </button>
                        <h2 className="text-[10px] font-light text-zinc-500 tracking-[0.2em] mb-2 text-center uppercase">輸入驗證碼</h2>
                        <p className="text-center text-[9px] text-zinc-600 mb-4 tracking-wider">已發送至 {phone}</p>
                        <div className="relative group">
                            <MessageSquare size={16} className="absolute left-0 top-3 text-zinc-600 group-focus-within:text-[var(--color-primary)]/50 transition-colors" />
                            <MinimalInput id="otp" type="text" label="OTP" placeholder="6-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} className="!pl-8 w-full text-center tracking-[1em]" required />
                        </div>
                        <GlowButton type="submit" variant="primary" className="mt-4 h-14" disabled={loading}>{loading ? '驗證中...' : '確認登入'}</GlowButton>
                    </form>
                )}
              </div>
            )}

            {authMethod === 'social' && (
              <div className="flex flex-col gap-6 fade-in-slow">
                <h2 className="text-[10px] font-light text-zinc-500 tracking-[0.2em] mb-4 text-center uppercase">快速整合進入</h2>
                <GlowButton onClick={() => handleOAuthLogin('google')} variant="outline" className="h-16 flex items-center justify-center gap-4">
                  <Chrome size={20} strokeWidth={1} />
                  <span className="text-[10px] tracking-[0.3em]">GOOGLE</span>
                </GlowButton>
                <GlowButton onClick={() => handleOAuthLogin('line')} variant="outline" className="h-16 flex items-center justify-center gap-4 border-green-900/10 hover:border-green-500/30 hover:bg-green-500/5 hover:text-green-400">
                  <MessageCircle size={20} className="text-green-600" strokeWidth={1.5} />
                  <span className="text-[10px] tracking-[0.3em]">LINE</span>
                </GlowButton>
              </div>
            )}

            {message && (
              <p className={`text-[10px] tracking-widest text-center mt-8 ${message.includes('成功') || message.includes('發送') ? 'text-green-400/70' : 'text-red-400/70'}`}>
                {message}
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Auth;
