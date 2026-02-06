
import React, { useState, useEffect } from 'react';
import { WordData } from '../types';
import { playAudio } from '../services/geminiService';

interface FlashcardProps {
  word: WordData;
  onNext: () => void;
  onPrev?: () => void;
  currentIndex: number;
  total: number;
}

export const Flashcard: React.FC<FlashcardProps> = ({ word, onNext, onPrev, currentIndex, total }) => {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setFlipped(false);
    if (word.english) {
      playAudio(word.english);
    }
  }, [word]);

  const handleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (word.english) playAudio(word.english);
  };

  return (
    <div className="max-w-xl mx-auto p-6 mt-10">
      <div className="mb-6 flex justify-between items-center px-4">
        <span className="text-slate-400 font-bold">单词 {currentIndex + 1} / {total}</span>
        <div className="flex space-x-2">
           <button onClick={onPrev} disabled={!onPrev} className="w-10 h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-600 disabled:opacity-30 shadow-sm">
             <i className="fas fa-chevron-left"></i>
           </button>
           <button onClick={onNext} className="w-10 h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-600 shadow-sm">
             <i className="fas fa-chevron-right"></i>
           </button>
        </div>
      </div>

      <div 
        className="perspective-1000 w-full h-[500px] cursor-pointer"
        onClick={() => setFlipped(!flipped)}
      >
        <div className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
          {/* 正面 */}
          <div className="absolute inset-0 bg-white rounded-[2.5rem] shadow-xl p-8 flex flex-col items-center justify-center backface-hidden border border-slate-100">
            <div className="w-24 h-24 mb-10 rounded-3xl bg-indigo-50 flex items-center justify-center text-indigo-500">
              <i className="fas fa-spell-check text-4xl"></i>
            </div>
            
            <h3 className="text-6xl font-black text-slate-800 tracking-tight mb-8">{word.english}</h3>
            
            <button 
              onClick={handleAudio}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                word.english ? 'bg-indigo-600 text-white hover:scale-110 shadow-lg shadow-indigo-100' : 'bg-slate-100 text-slate-300'
              }`}
              disabled={!word.english}
            >
              <i className="fas fa-volume-up text-2xl"></i>
            </button>
            
            <div className="mt-auto text-slate-300 text-xs font-bold uppercase tracking-widest">点击翻转查看释义</div>
          </div>

          {/* 背面 */}
          <div className="absolute inset-0 bg-indigo-600 rounded-[2.5rem] shadow-xl p-10 flex flex-col items-center justify-center backface-hidden rotate-y-180 text-white">
            <div className="bg-white/20 px-4 py-1 rounded-full text-white text-xs font-bold uppercase mb-4">{word.pos.join(', ')}</div>
            <h4 className="text-4xl font-bold mb-8 text-center">{word.chinese}</h4>
            
            <div className="space-y-6 w-full">
              {word.mnemonic && (
                <div className="bg-white/10 p-5 rounded-2xl border border-white/10">
                  <p className="text-xs font-bold text-indigo-200 mb-2 uppercase">💡 助记</p>
                  <p className="text-lg italic font-medium">"{word.mnemonic}"</p>
                </div>
              )}

              {word.example && (
                <div className="text-center">
                  <p className="text-indigo-200 text-xs font-bold uppercase mb-2">例句</p>
                  <p className="text-xl font-medium leading-tight italic">"{word.example}"</p>
                </div>
              )}
            </div>
            
            <div className="mt-auto text-indigo-300 text-xs font-bold uppercase tracking-widest">点击返回单词</div>
          </div>
        </div>
      </div>
    </div>
  );
};
