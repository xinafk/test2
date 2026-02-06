import React, { useState, useEffect } from 'react';
import { WordData } from '../types';

interface StudyViewProps {
  words: WordData[];
  onComplete: () => void;
  onCancel: () => void;
}

export const StudyView: React.FC<StudyViewProps> = ({ words, onComplete, onCancel }) => {
  const [queue, setQueue] = useState<WordData[]>([]);

  useEffect(() => {
    setQueue([...words]);
  }, [words]);

  const currentWord = queue[0];

  const handleNext = (remembered: boolean) => {
    if (remembered) {
      setQueue(prev => prev.slice(1));
    } else {
      setQueue(prev => {
        const [first, ...rest] = prev;
        return [...rest, first];
      });
    }
  };

  if (!currentWord && words.length > 0) {
    return (
      <div className="max-w-md mx-auto p-10 mt-12 bg-white rounded-[2.5rem] shadow-2xl text-center border border-slate-50">
        <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-check text-3xl"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-800 mb-2">预习完成！</h2>
        <p className="text-slate-400 mb-8 text-sm">接下来是正式的通关挑战，准备好了吗？</p>
        <button 
          onClick={onComplete}
          className="w-full py-4 bg-indigo-600 text-white font-black text-xl rounded-2xl hover:bg-indigo-700 active:scale-95 transition-all"
        >
          开始挑战 🔥
        </button>
      </div>
    );
  }

  if (!currentWord) return null;

  return (
    <div className="max-w-md mx-auto p-6 mt-4 bg-white rounded-[2.5rem] shadow-xl border border-slate-50 flex flex-col min-h-[550px]">
      <div className="flex justify-between items-center mb-6">
        <button onClick={onCancel} className="text-slate-300"><i className="fas fa-chevron-left"></i></button>
        <span className="text-indigo-500 font-black text-xs">剩余 {queue.length} 个新词</span>
      </div>

      <div className="flex-1 flex flex-col items-center">
        <h2 className="text-5xl font-black text-slate-800 mb-2 break-all text-center">{currentWord.english}</h2>
        <div className="flex space-x-2 mb-4">
           {currentWord.pos.map((p, i) => (
             <span key={i} className="text-[10px] font-black text-indigo-400 px-2 py-0.5 bg-indigo-50 rounded-md italic">{p}</span>
           ))}
        </div>
        
        <div className="w-full bg-slate-50 p-6 rounded-3xl border border-slate-100 mb-6 text-center space-y-4">
           {/* Multi-line display for multiple POS + meaning */}
           <div className="space-y-2">
             {currentWord.pos.map((p, idx) => (
               <p key={idx} className="text-2xl font-black text-slate-700">
                 <span className="text-indigo-400 text-lg mr-2 italic">{p}</span>
                 {idx === 0 ? currentWord.chinese : ""}
               </p>
             ))}
           </div>
           
           <div className="h-px bg-slate-200 w-full mx-auto opacity-50"></div>
           
           <div className="text-left">
              <p className="text-[10px] font-black text-slate-300 uppercase mb-2">助记提示</p>
              <p className="text-sm text-slate-600 leading-relaxed italic">"{currentWord.mnemonic}"</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4">
        <button 
          onClick={() => handleNext(false)}
          className="py-4 bg-slate-100 text-slate-500 font-black rounded-2xl active:scale-95 transition-all"
        >
          等会儿
        </button>
        <button 
          onClick={() => handleNext(true)}
          className="py-4 bg-green-500 text-white font-black rounded-2xl shadow-lg shadow-green-100 active:scale-95 transition-all"
        >
          记住了！
        </button>
      </div>
    </div>
  );
};