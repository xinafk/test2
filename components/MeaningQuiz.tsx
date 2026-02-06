
import React, { useState, useEffect } from 'react';
import { WordData } from '../types';
import { playAudio } from '../services/geminiService';

interface MeaningQuizProps {
  words: WordData[];
  onComplete: (score: number) => void;
  onCancel: () => void;
}

export const MeaningQuiz: React.FC<MeaningQuizProps> = ({ words, onComplete, onCancel }) => {
  const [index, setIndex] = useState(0);
  const [options, setOptions] = useState<{chinese: string, id: string}[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [score, setScore] = useState(0);

  const currentWord = words[index];

  useEffect(() => {
    if (!currentWord) return;
    
    // Generate distractors
    const otherWords = words.filter(w => w.id !== currentWord.id);
    const shuffledOthers = [...otherWords].sort(() => 0.5 - Math.random());
    const distractors = shuffledOthers.slice(0, 3).map(w => ({ chinese: w.chinese, id: w.id }));
    const allOptions = [...distractors, { chinese: currentWord.chinese, id: currentWord.id }].sort(() => 0.5 - Math.random());
    
    setOptions(allOptions);
    setSelected(null);
    setFeedback(null);
    if (currentWord.english) playAudio(currentWord.english);
  }, [index, words, currentWord]);

  const handleSelect = (optionId: string) => {
    if (selected) return;
    setSelected(optionId);
    
    if (optionId === currentWord.id) {
      setFeedback('correct');
      setScore(s => s + 1);
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      if (index + 1 < words.length) {
        setIndex(i => i + 1);
      } else {
        onComplete(score + (optionId === currentWord.id ? 1 : 0));
      }
    }, 1500);
  };

  if (!currentWord) return null;

  return (
    <div className="max-w-xl mx-auto p-6 mt-12 bg-white rounded-3xl shadow-xl">
      <div className="flex justify-between items-center mb-10">
        <button onClick={onCancel} className="text-gray-400 hover:text-red-500">
          <i className="fas fa-times text-xl"></i>
        </button>
        <div className="h-2 flex-1 mx-6 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500 transition-all duration-500" 
            style={{ width: `${((index + 1) / words.length) * 100}%` }}
          ></div>
        </div>
        <span className="text-gray-400 font-bold">{index + 1}/{words.length}</span>
      </div>

      <div className="text-center space-y-8">
        <div className="flex flex-col items-center">
          <div className="bg-indigo-50 text-indigo-500 px-4 py-1 rounded-full text-xs font-bold uppercase mb-4">
            {currentWord.pos.join(', ')}
          </div>
          <h2 className="text-6xl font-black text-indigo-900 mb-4">{currentWord.english}</h2>
          <button 
            onClick={() => currentWord.english && playAudio(currentWord.english)}
            className="text-indigo-400 hover:text-indigo-600"
          >
            <i className="fas fa-volume-up text-2xl"></i>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleSelect(opt.id)}
              disabled={!!selected}
              className={`py-5 px-8 rounded-2xl text-xl font-bold transition-all border-2 text-left flex justify-between items-center ${
                selected === opt.id 
                  ? (opt.id === currentWord.id ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700')
                  : (selected && opt.id === currentWord.id ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-100 hover:border-indigo-200 text-gray-700')
              }`}
            >
              <span>{opt.chinese}</span>
              {selected === opt.id && opt.id === currentWord.id && <i className="fas fa-check-circle"></i>}
              {selected === opt.id && opt.id !== currentWord.id && <i className="fas fa-times-circle"></i>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
