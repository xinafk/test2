
import React, { useState, useEffect, useMemo } from 'react';
import { WordData } from '../types';

interface CombinedQuizProps {
  words: WordData[];
  onCompleteQuiz: (results: { id: string, correct: boolean }[]) => void;
  onCancel: () => void;
}

type QuizPhase = 'CHOICE' | 'POS_MULTI' | 'SPELLING';

export const CombinedQuiz: React.FC<CombinedQuizProps> = ({ words, onCompleteQuiz, onCancel }) => {
  const [phase, setPhase] = useState<QuizPhase>('CHOICE');
  const [queue, setQueue] = useState<WordData[]>([]);
  const [input, setInput] = useState('');
  const [selectedPos, setSelectedPos] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [sessionResults, setSessionResults] = useState<Record<string, boolean>>({});
  const [isShowingAnswer, setIsShowingAnswer] = useState(false);

  useEffect(() => {
    setQueue([...words]);
  }, [words, phase]);

  const currentWord = queue[0];

  const playAudio = () => {
    if (currentWord?.english) {
      const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(currentWord.english)}&type=2`;
      const audio = new Audio(audioUrl);
      audio.play().catch(() => {});
    }
  };

  const options = useMemo(() => {
    if (!currentWord) return [];
    if (phase === 'CHOICE') {
      const distractors = words
        .filter(w => w.id !== currentWord.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(w => ({ label: w.chinese, id: w.id }));
      return [...distractors, { label: currentWord.chinese, id: currentWord.id }].sort(() => 0.5 - Math.random());
    }
    if (phase === 'POS_MULTI') {
      const allPos = ['n.', 'v.', 'adj.', 'adv.', 'prep.', 'pron.'];
      return allPos.map(p => ({ label: p, id: p }));
    }
    return [];
  }, [phase, currentWord, words]);

  const handleCorrect = () => {
    setFeedback('correct');
    setTimeout(() => {
      const newQueue = queue.slice(1);
      if (newQueue.length === 0) {
        if (phase === 'CHOICE') setPhase('POS_MULTI');
        else if (phase === 'POS_MULTI') setPhase('SPELLING');
        else {
          const finalResults = words.map(w => ({
            id: w.id,
            correct: sessionResults[w.id] !== false
          }));
          onCompleteQuiz(finalResults);
        }
      }
      setQueue(newQueue);
      setFeedback(null);
      setInput('');
      setSelectedPos([]);
    }, 600);
  };

  const handleWrong = () => {
    setFeedback('wrong');
    setSessionResults(prev => ({ ...prev, [currentWord.id]: false }));
    setIsShowingAnswer(true);
  };

  const onUnderstand = () => {
    setIsShowingAnswer(false);
    setFeedback(null);
    setInput('');
    setSelectedPos([]);
    setQueue(prev => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  const submitChoice = (id: string) => {
    if (feedback || isShowingAnswer) return;
    if (id === currentWord.id) handleCorrect();
    else handleWrong();
  };

  const submitPos = () => {
    if (feedback || isShowingAnswer || selectedPos.length === 0) return;
    const wordPosSet = new Set(currentWord.pos.map(p => p.toLowerCase().trim()));
    const selectedPosSet = new Set(selectedPos.map(p => p.toLowerCase().trim()));
    const isCorrect = wordPosSet.size === selectedPosSet.size && 
                      [...wordPosSet].every(p => selectedPosSet.has(p));
    if (isCorrect) handleCorrect();
    else handleWrong();
  };

  const submitSpelling = () => {
    if (feedback || isShowingAnswer || !input.trim()) return;
    if (input.trim().toLowerCase() === currentWord.english.toLowerCase()) handleCorrect();
    else handleWrong();
  };

  if (!currentWord) return null;

  return (
    <div className={`max-w-xl mx-auto p-4 md:p-6 mt-4 bg-white rounded-[2.5rem] shadow-2xl border-4 transition-all duration-300 min-h-[520px] flex flex-col relative overflow-hidden ${
      feedback === 'correct' ? 'border-green-400' : feedback === 'wrong' ? 'border-red-400' : 'border-slate-50'
    }`}>
      <div className="flex justify-between items-center mb-6">
        <button onClick={onCancel} className="text-slate-300"><i className="fas fa-times text-xl"></i></button>
        <div className="flex-1 mx-4">
          <p className="text-[10px] font-black text-indigo-500 uppercase text-center mb-1">
            {phase === 'CHOICE' ? '认词' : phase === 'POS_MULTI' ? '词性' : '拼写'} · 剩余 {queue.length}
          </p>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${((words.length - queue.length) / words.length) * 100}%` }}></div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center">
        <div className="text-center mb-6 w-full">
          {phase === 'SPELLING' ? (
            <div className="space-y-2">
              <div className="flex justify-center space-x-1 mb-2">
                 {currentWord.pos.map((p, i) => (
                   <span key={i} className="text-[10px] font-black bg-slate-100 text-slate-400 px-2 rounded">{p}</span>
                 ))}
              </div>
              <h2 className="text-4xl font-black text-slate-800 break-words">{currentWord.chinese}</h2>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-center space-x-1 mb-1">
                 {currentWord.pos.map((p, i) => (
                   <span key={i} className="text-[10px] font-black bg-indigo-50 text-indigo-400 px-2 rounded italic">{p}</span>
                 ))}
              </div>
              <h2 className="text-5xl font-black text-slate-800 break-all leading-none">{currentWord.english}</h2>
              <button onClick={playAudio} className="text-indigo-400 active:scale-90 transition-all p-2">
                <i className="fas fa-volume-up text-xl"></i>
              </button>
            </div>
          )}
        </div>

        <div className="w-full max-w-sm space-y-3">
          {isShowingAnswer ? (
             <div className="bg-slate-800 text-white p-6 rounded-3xl animate-in zoom-in duration-300">
               <p className="text-slate-400 text-[10px] font-black uppercase mb-1">正确答案是</p>
               <p className="text-2xl font-black text-orange-400 mb-1">{currentWord.english}</p>
               <p className="text-base font-bold mb-6">{currentWord.pos.join('/')} {currentWord.chinese}</p>
               <button 
                onClick={onUnderstand}
                className="w-full py-4 bg-white text-slate-800 rounded-2xl font-black active:scale-95 transition-all"
               >
                 我明白了
               </button>
             </div>
          ) : (
            <>
              {phase === 'CHOICE' && (
                <div className="grid grid-cols-1 gap-2">
                  {options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => submitChoice(opt.id)}
                      className="py-4 px-6 rounded-2xl text-base font-bold border-2 border-slate-100 bg-white text-slate-700 hover:border-indigo-300 transition-all active:bg-slate-50"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {phase === 'POS_MULTI' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {options.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedPos(prev => prev.includes(opt.id) ? prev.filter(i => i !== opt.id) : [...prev, opt.id])}
                        className={`py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                          selectedPos.includes(opt.id) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <button onClick={submitPos} disabled={selectedPos.length === 0} className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black disabled:opacity-20 active:scale-95 transition-all">确认选择</button>
                </div>
              )}

              {phase === 'SPELLING' && (
                <div className="space-y-4">
                  <input
                    autoFocus
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="w-full text-center text-3xl font-black py-4 bg-slate-50 rounded-2xl border-4 border-transparent focus:border-orange-400 outline-none"
                    placeholder="???"
                  />
                  <button onClick={submitSpelling} disabled={!input.trim()} className="w-full py-4 bg-orange-500 text-white rounded-2xl font-black shadow-lg shadow-orange-100 active:scale-95 disabled:opacity-20 transition-all">提交拼写</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
