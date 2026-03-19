import React, { useState } from 'react';
import { Menu, Activity, Timer, BarChart2, User } from 'lucide-react';
import './App.css';

import Dashboard from './pages/Dashboard';
import Workout from './pages/Workout';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';

function App() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', icon: Activity, label: '概覽' },
    { id: 'workout', icon: Timer, label: '訓練' },
    { id: 'analytics', icon: BarChart2, label: '數據' },
    { id: 'profile', icon: User, label: '個人' },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard onStartWorkout={() => setCurrentPage('workout')} />;
      case 'workout': return <Workout />;
      case 'analytics': return <Analytics />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="relative min-h-screen w-full flex bg-[var(--color-lumen-bg)] text-zinc-200 overflow-x-hidden font-sans">

      {/* 左側邊緣感應區 (用來觸發導覽列顯示) */}
      <div
        className="fixed left-0 top-0 h-full w-8 z-40 bg-transparent"
        onMouseEnter={() => setIsNavOpen(true)}
      ></div>

      {/* 隱藏式極簡導覽列 - 滑鼠懸停顯示 */}
      <nav
        onMouseLeave={() => setIsNavOpen(false)}
        className={`fixed left-0 top-0 h-full z-50 transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] flex flex-col items-center py-8 w-20 
          bg-[var(--color-lumen-surface)]/80 backdrop-blur-2xl border-r border-white/5 shadow-[0_0_30px_rgba(141,164,190,0.1)]
          ${isNavOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >

        {/* Menu Icon */}
        <div className="mb-12 flex flex-col items-center justify-center relative z-50 outline-none">
          <Menu size={20} className={isNavOpen ? "text-[var(--color-primary)] glow-text" : "text-[var(--color-primary)]/50"} />
        </div>

        <div className="flex flex-col flex-1 gap-4 w-full items-center mt-10">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`relative group block h-24 transition-colors duration-500 w-full outline-none
                  ${isActive ? 'text-[var(--color-primary)]' : 'text-zinc-600 hover:text-zinc-300'}`}
              >
                {/* 絕對定位 Icon，距離頂部 24px */}
                <item.icon
                  size={20}
                  strokeWidth={isActive ? 2 : 1.5}
                  className={`absolute left-1/2 -translate-x-1/2 top-[24px] transition-all duration-500 z-10 ${isActive ? 'drop-shadow-[0_0_8px_rgba(141,164,190,0.6)]' : 'group-hover:drop-shadow-[0_0_8px_rgba(141,164,190,0.3)]'}`}
                />

                {isActive && <div className="absolute left-3 top-[33px] w-1 h-1 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--color-primary)]"></div>}

                {/* 絕對定位文字，只在 isNavOpen 時才顯示 (opacity 與 scale 變化) */}
                <span
                  className={`absolute top-[59px] left-1/2 -translate-x-1/2 text-[10px] font-light tracking-[0.2em] transition-all duration-500 ease-out whitespace-nowrap
                             ${isActive ? 'text-[var(--color-primary)]' : 'text-zinc-400'}
                             ${isNavOpen ? 'opacity-80 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'}`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 主畫面 */}
      <main className="flex-1 min-h-screen relative z-10 w-full transition-all duration-700">
        {renderPage()}
      </main>

      <div className="fixed top-1/4 left-1/3 w-[500px] h-[500px] bg-[var(--color-primary)]/5 rounded-full blur-[120px] pointer-events-none mix-blend-screen opacity-30 z-0"></div>
    </div>
  );
}

export default App;
