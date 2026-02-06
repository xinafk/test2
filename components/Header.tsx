
import React from 'react';
import { UserStats } from '../types';

interface HeaderProps {
  stats: UserStats;
  onGoHome: () => void;
  onNavigate: (view: any) => void;
}

export const Header: React.FC<HeaderProps> = ({ stats, onGoHome, onNavigate }) => {
  return (
    <header className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
      <div 
        className="flex items-center space-x-3 cursor-pointer group"
        onClick={onGoHome}
      >
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <i className="fas fa-book-open"></i>
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none">天天背单词</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Daily Vocabulary</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button 
          onClick={() => onNavigate('stats')}
          className="hidden md:flex items-center space-x-2 text-slate-500 hover:text-indigo-600 font-bold transition-colors mr-4 text-sm"
        >
          <i className="fas fa-chart-line"></i>
          <span>学习成就</span>
        </button>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-orange-600 border border-orange-100">
            <i className="fas fa-fire"></i>
            <span className="font-bold text-sm">{stats.streak}天坚持</span>
          </div>
        </div>
      </div>
    </header>
  );
};
