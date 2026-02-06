
import React, { useState, useEffect, useMemo } from 'react';
import { WordData, AppView, UserStats } from './types';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { WordInput } from './components/WordInput';
import { StudyView } from './components/StudyView';
import { CombinedQuiz } from './components/CombinedQuiz';

const STORAGE_KEY_WORDS = 'ttbsd_words';
const STORAGE_KEY_STATS = 'ttbsd_stats';
const REVIEW_INTERVALS = [0, 1, 12, 24, 48, 96, 168, 360];

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('dashboard');
  const [words, setWords] = useState<WordData[]>([]);
  const [showWordsOverlay, setShowWordsOverlay] = useState<{ title: string, list: WordData[] } | null>(null);
  const [stats, setStats] = useState<UserStats>({
    xp: 0,
    streak: 0,
    lastActive: Date.now(),
    totalLearned: 0,
    masteredCount: 0
  });

  useEffect(() => {
    const savedWords = localStorage.getItem(STORAGE_KEY_WORDS);
    const savedStats = localStorage.getItem(STORAGE_KEY_STATS);
    if (savedWords) setWords(JSON.parse(savedWords));
    if (savedStats) {
      const parsed = JSON.parse(savedStats);
      // Ensure we don't overwrite if existing stats are better
      setStats(prev => ({ ...prev, ...parsed }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_WORDS, JSON.stringify(words));
  }, [words]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
  }, [stats]);

  const addBonusXp = (amount: number) => {
    setStats(prev => ({ ...prev, xp: prev.xp + amount }));
  };

  const handleQuizResult = (wordResults: { id: string, correct: boolean }[]) => {
    const now = Date.now();
    let earnedXp = wordResults.length * 3; 
    let allPerfect = wordResults.every(r => r.correct);
    if (allPerfect) earnedXp += 10;

    const today = new Date().toDateString();
    const last = new Date(stats.lastActive).toDateString();
    if (today !== last) earnedXp += 5;

    setWords(prev => prev.map(w => {
      const res = wordResults.find(r => r.id === w.id);
      if (!res) return w;
      const nextLevel = res.correct ? Math.min(w.level + 1, 7) : Math.max(w.level - 1, 0);
      return {
        ...w,
        level: nextLevel,
        nextReview: now + REVIEW_INTERVALS[nextLevel] * 3600000,
        wrongCount: res.correct ? w.wrongCount : w.wrongCount + 1
      };
    }));

    setStats(prev => ({
      ...prev,
      xp: prev.xp + earnedXp,
      streak: today !== last ? prev.streak + 1 : prev.streak,
      lastActive: now,
      masteredCount: words.filter(w => w.level >= 7).length
    }));

    setView('dashboard');
  };

  const statsInfo = useMemo(() => {
    const now = Date.now();
    const oneDay = 24 * 3600000;
    return {
      now: words.filter(w => w.nextReview <= now && w.level > 0),
      oneDay: words.filter(w => w.nextReview > now && w.nextReview <= now + oneDay),
      threeDays: words.filter(w => w.nextReview > now + oneDay && w.nextReview <= now + 3 * oneDay),
      sevenDays: words.filter(w => w.nextReview > now + 3 * oneDay && w.nextReview <= now + 7 * oneDay),
    };
  }, [words]);

  const renderView = () => {
    switch (view) {
      case 'dashboard': return <Dashboard words={words} stats={stats} onNavigate={setView} onAddBonusXp={addBonusXp} />;
      case 'add': return <WordInput onAdd={(w) => { setWords(prev => [...prev, ...w]); setView('dashboard'); }} onCancel={() => setView('dashboard')} />;
      case 'study': 
        const studyPool = [...words.filter(w => w.level === 0), ...words.filter(w => w.nextReview <= Date.now() && w.level > 0)].slice(0, 10);
        return <StudyView words={studyPool} onComplete={() => setView('quiz_combined')} onCancel={() => setView('dashboard')} />;
      case 'quiz_combined': 
        const quizPool = [...words.filter(w => w.level === 0), ...words.filter(w => w.nextReview <= Date.now() && w.level > 0)].slice(0, 10);
        return <CombinedQuiz words={quizPool} onCompleteQuiz={handleQuizResult} onCancel={() => setView('dashboard')} />;
      case 'mistakes': 
        const mistakes = words.filter(w => w.wrongCount > 0);
        return (
          <div className="p-6 space-y-4 pb-24 animate-in slide-in-from-right duration-300">
             <h2 className="text-2xl font-black text-slate-800">错题本 🍎</h2>
             <div className="grid grid-cols-1 gap-3">
               {mistakes.map(w => (
                 <div key={w.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex justify-between items-center shadow-sm">
                    <div>
                      <p className="font-black text-slate-800 text-lg">{w.english}</p>
                      <p className="text-xs text-slate-400">{w.chinese}</p>
                    </div>
                    <div className="text-red-500 font-black text-xl">{w.wrongCount}</div>
                 </div>
               ))}
               {mistakes.length === 0 && <p className="text-center py-20 text-slate-300 font-bold italic">暂无错词，继续保持！</p>}
             </div>
          </div>
        );
      case 'stats':
        return (
          <div className="p-6 space-y-6 pb-24 animate-in slide-in-from-right duration-300">
             <h2 className="text-2xl font-black text-slate-800">学习统计 📊</h2>
             <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-8">
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest text-center">复习天气预报 (点击查看)</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "24小时内", count: statsInfo.oneDay.length, list: statsInfo.oneDay, bg: 'bg-blue-50', text: 'text-blue-500' },
                      { label: "未来3天", count: statsInfo.threeDays.length, list: statsInfo.threeDays, bg: 'bg-purple-50', text: 'text-purple-500' },
                      { label: "未来一周", count: statsInfo.sevenDays.length, list: statsInfo.sevenDays, bg: 'bg-indigo-50', text: 'text-indigo-500' },
                      { label: "已掌握", count: stats.masteredCount, list: [], bg: 'bg-emerald-50', text: 'text-emerald-500' }
                    ].map((item, i) => (
                      <button 
                        key={i} 
                        onClick={() => item.count > 0 && item.list.length > 0 && setShowWordsOverlay({ title: item.label, list: item.list })}
                        className={`${item.bg} p-5 rounded-3xl text-center active:scale-95 transition-all`}
                      >
                        <p className="text-[10px] font-bold text-slate-400 mb-1">{item.label}</p>
                        <p className={`text-3xl font-black ${item.text}`}>{item.count}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest text-center">记忆曲线分布 (LV.0 - LV.7)</p>
                  <div className="h-5 w-full bg-slate-50 rounded-full flex overflow-hidden p-0.5">
                    {[...Array(8)].map((_, lv) => {
                      const count = words.filter(w => w.level === lv).length;
                      const width = words.length > 0 ? (count / words.length) * 100 : 0;
                      const colors = ['bg-slate-200', 'bg-blue-200', 'bg-blue-300', 'bg-indigo-300', 'bg-indigo-400', 'bg-purple-400', 'bg-purple-500', 'bg-emerald-500'];
                      return <div key={lv} className={`h-full ${colors[lv]} transition-all duration-1000`} style={{ width: `${width}%` }} />
                    })}
                  </div>
                  <div className="flex justify-between text-[8px] font-black text-slate-300 px-1">
                    <span>新生代</span>
                    <span>超凡大师</span>
                  </div>
                </div>
             </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] relative">
      <Header stats={stats} onGoHome={() => setView('dashboard')} onNavigate={setView} />
      <main className="max-w-4xl mx-auto">{renderView()}</main>

      {(view === 'dashboard' || view === 'mistakes' || view === 'stats') && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-100 flex justify-around items-center py-3 z-50 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
           <button onClick={() => setView('dashboard')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'dashboard' ? 'text-indigo-600 scale-110' : 'text-slate-300 hover:text-slate-400'}`}>
             <i className="fas fa-home text-xl"></i>
             <span className="text-[10px] font-black uppercase">主页</span>
           </button>
           <button onClick={() => setView('mistakes')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'mistakes' ? 'text-red-500 scale-110' : 'text-slate-300 hover:text-slate-400'}`}>
             <i className="fas fa-ghost text-xl"></i>
             <span className="text-[10px] font-black uppercase">错题</span>
           </button>
           <button onClick={() => setView('stats')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'stats' ? 'text-indigo-600 scale-110' : 'text-slate-300 hover:text-slate-400'}`}>
             <i className="fas fa-chart-pie text-xl"></i>
             <span className="text-[10px] font-black uppercase">统计</span>
           </button>
        </nav>
      )}

      {showWordsOverlay && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4" onClick={() => setShowWordsOverlay(null)}>
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 shadow-2xl animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-black text-slate-800 mb-4">{showWordsOverlay.title}</h3>
            <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {showWordsOverlay.list.map(w => (
                <div key={w.id} className="p-3 bg-slate-50 rounded-xl flex justify-between items-center">
                  <span className="font-black text-slate-800">{w.english}</span>
                  <span className="text-slate-400 text-xs font-bold">{w.chinese}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setShowWordsOverlay(null)} className="w-full mt-6 py-4 bg-slate-800 text-white rounded-xl font-black">好哒</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
