
import React, { useState, useEffect } from 'react';
import { WordData } from '../types';

interface SpellingQuizProps {
  words: WordData[];
  onComplete: (score: number) => void;
  onCancel: () => void;
}

export const SpellingQuiz: React.FC<SpellingQuizProps> = ({ words, onComplete, onCancel }) => {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [score, setScore] = useState(0);

  const currentWord = words[index];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback) return;

    if (input.toLowerCase().trim() === currentWord.english.toLowerCase()) {
      setFeedback('correct');
      setScore(s => s + 1);
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      if (index + 1 < words.length) {
        setIndex(i => i + 1);
        setInput('');
        setFeedback(null);
      } else {
        onComplete(score + (input.toLowerCase().trim() === currentWord.english.toLowerCase() ? 1 : 0));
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
            className="h-full bg-green-500 transition-all duration-500" 
            style={{ width: `${((index + 1) / words.length) * 100}%` }}
          ></div>
        </div>
        <span className="text-gray-400 font-bold">{index + 1}/{words.length}</span>
      </div>

      <div className="text-center space-y-8">
        <div>
          <h4 className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-2">Write the English word for</h4>
          <h2 className="text-5xl font-black text-indigo-900">{currentWord.chinese}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!!feedback}
            className={`w-full text-center text-4xl font-bold py-6 bg-gray-50 rounded-3xl outline-none transition-all border-4 ${
              feedback === 'correct' ? 'border-green-500 bg-green-50 text-green-700' :
              feedback === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' :
              'border-transparent focus:border-indigo-400 text-indigo-900'
            }`}
            placeholder="..."
          />
          
          <button
            type="submit"
            disabled={!input || !!feedback}
            className="w-full py-5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg disabled:opacity-50"
          >
            Check Answer
          </button>
        </form>

        {feedback === 'wrong' && (
          <p className="text-red-500 font-bold animate-bounce">Oops! It was <span className="underline">{currentWord.english}</span></p>
        )}
        {feedback === 'correct' && (
          <p className="text-green-500 font-bold animate-pulse">Perfect! ✨</p>
        )}
      </div>
    </div>
  );
};
