import React, { useMemo, useState } from 'react';
import { WordData, AppView, UserStats } from '../types';

interface DashboardProps {
  words: WordData[];
  stats: UserStats;
  onNavigate: (view: AppView) => void;
  onAddBonusXp: (amount: number) => void;
}

const QUOTES = [
  { cn: "成功是日复一日小努力的积累。", en: "Success is the sum of small efforts repeated day in and day out." },
  { cn: "每一个单词都是通往世界的窗户。", en: "Every word is a window to the world." },
  { cn: "今天的努力是明天的收获。", en: "Today's effort is tomorrow's harvest." },
  { cn: "相信自己，你就已经成功了一半。", en: "Believe you can and you're halfway there." }
];

const RANK_THRESHOLDS = [
  { min: 0, title: "词汇萌新", icon: "🌱", color: "bg-green-100 text-green-600", border: "border-green-200" },
  { min: 100, title: "单词达人", icon: "⭐", color: "bg-blue-100 text-blue-600", border: "border-blue-200" },
  { min: 500, title: "记忆大师", icon: "🧠", color: "bg-purple-100 text-purple-600", border: "border-purple-200" },
  { min: 2000, title: "词海领航员", icon: "⛵", color: "bg-indigo-100 text-indigo-600", border: "border-indigo-200" },
  { min: 5000, title: "单词之王", icon: "👑", color: "bg-orange-100 text-orange-600", border: "border-orange-200" }
];

export const Dashboard: React.FC<DashboardProps> = ({ words, stats, onNavigate, onAddBonusXp }) => {
  const [showXpRules, setShowXpRules] = useState(false);
  const [showBirthday, setShowBirthday] = useState(false);
  
  const now = new Date();
  const dueWords = words.filter(w => w.level > 0 && w.nextReview <= now.getTime());
  const newWords = words.filter(w => w.level === 0);
  
  const quote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], []);

  const rankInfo = useMemo(() => {
    let currentRankIdx = 0;
    for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
      if (stats.xp >= RANK_THRESHOLDS[i].min) {
        currentRankIdx = i;
        break;
      }
    }
    const currentRank = RANK_THRESHOLDS[currentRankIdx];
    const nextRank = RANK_THRESHOLDS[currentRankIdx + 1];
    
    let progress = 100;
    let needed = 0;
    if (nextRank) {
      const range = nextRank.min - currentRank.min;
      const gained = stats.xp - currentRank.min;
      progress = (gained / range) * 100;
      needed = nextRank.min - stats.xp;
    }

    return { ...currentRank, progress, needed, nextTitle: nextRank?.title };
  }, [stats.xp]);

  const handleStartChallenge = () => {
    // Check for Feb 8th (Month is 0-indexed, so 1 is Feb)
    if (now.getMonth() === 1 && now.getDate() === 8) {
      setShowBirthday(true);
      onAddBonusXp(10);
    } else {
      onNavigate('study');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
      {/* 升级进度头 */}
      <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
           <div className={`px-3 py-1 rounded-full text-[10px] font-black flex items-center space-x-1 ${rankInfo.color} ${rankInfo.border} border`}>
              <span>{rankInfo.icon}</span>
              <span>{rankInfo.title}</span>
           </div>
           <div className="flex items-center space-x-3">
              <button 
                onClick={() => setShowXpRules(true)}
                className="text-sm font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full"
              >
                {stats.xp} <span className="text-[10px] text-indigo-300">XP</span>
              </button>
              <span className="text-orange-500 font-black text-sm"><i className="fas fa-fire"></i> {stats.streak}天</span>
           </div>
        </div>
        
        {rankInfo.nextTitle && (
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
               <span>距离升级 {rankInfo.nextTitle}</span>
               <span>还差 {rankInfo.needed} XP</span>
            </div>
            <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden p-0.5 border border-slate-100">
               <div className={`h-full rounded-full transition-all duration-1000 ${rankInfo.color.split(' ')[1].replace('text', 'bg')}`} style={{ width: `${rankInfo.progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      <div className="text-center py-2 space-y-1">
         <h1 className="text-xl font-black text-slate-800 tracking-tight leading-tight">{quote.cn}</h1>
         <p className="text-slate-400 font-medium italic text-[11px]">{quote.en}</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl shadow-slate-200/40 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600/10"></div>
        <div className="flex justify-around mb-8">
           <div className="text-center">
             <p className="text-[10px] font-black text-slate-300 uppercase mb-1">今日新词</p>
             <p className="text-4xl font-black text-indigo-600">{newWords.length}</p>
           </div>
           <div className="w-px h-12 bg-slate-100 self-center"></div>
           <div className="text-center">
             <p className="text-[10px] font-black text-slate-300 uppercase mb-1">待复习</p>
             <p className="text-4xl font-black text-orange-500">{dueWords.length}</p>
           </div>
        </div>
        <button 
          onClick={handleStartChallenge}
          disabled={newWords.length === 0 && dueWords.length === 0}
          className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xl hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-100 flex items-center justify-center space-x-3 disabled:opacity-30"
        >
          <i className="fas fa-rocket text-2xl"></i>
          <span>开启挑战</span>
        </button>
      </div>

      <button onClick={() => onNavigate('add')} className="w-full bg-white p-5 rounded-[2rem] border border-slate-100 flex items-center justify-between group shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center text-lg"><i className="fas fa-plus"></i></div>
          <p className="font-black text-slate-700">录入新单词</p>
        </div>
        <i className="fas fa-chevron-right text-slate-200 group-hover:text-indigo-300"></i>
      </button>

      {/* Birthday Surprise Overlay */}
      {showBirthday && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6" onClick={() => { setShowBirthday(false); onNavigate('study'); }}>
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl animate-in zoom-in duration-500 text-center relative overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400"></div>
            <div className="text-6xl mb-6 animate-bounce">🎂</div>
            <h2 className="text-3xl font-black text-slate-800 mb-2">生日快乐！</h2>
            <p className="text-slate-500 font-bold mb-6">今天是 2 月 8 号，特别送你一个小礼物：</p>
            <div className="bg-indigo-50 py-4 px-6 rounded-2xl inline-block mb-8">
              <span className="text-indigo-600 font-black text-2xl">+10 XP 💎</span>
            </div>
            <button 
              onClick={() => { setShowBirthday(false); onNavigate('study'); }}
              className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xl shadow-lg shadow-indigo-100 active:scale-95 transition-all"
            >
              收下礼物，开始学习
            </button>
          </div>
        </div>
      )}

      {showXpRules && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6" onClick={() => setShowXpRules(false)}>
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-black text-slate-800 mb-6 text-center">积分规则 📖</h3>
            <div className="space-y-3">
              {[
                { label: "答对一个题目", val: "+1 XP", icon: "✨" },
                { label: "全组一次全对", val: "+10 XP", icon: "💎" },
                { label: "每日首登挑战", val: "+5 XP", icon: "🔥" },
              ].map((r, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-sm font-bold text-slate-600">{r.icon} {r.label}</span>
                  <span className="text-indigo-600 font-black text-sm">{r.val}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setShowXpRules(false)} className="w-full mt-6 py-4 bg-slate-800 text-white rounded-xl font-black">好哒</button>
          </div>
        </div>
      )}
    </div>
  );
};