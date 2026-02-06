
import React, { useState } from 'react';
import { WordData } from '../types';
import { fetchWordData } from '../services/dictionaryService';

interface WordInputProps {
  onAdd: (words: WordData[]) => void;
  onCancel: () => void;
}

interface PendingWord {
  id: string;
  english: string;
  chinese: string;
  pos: string[];
  example?: string;
}

export const WordInput: React.FC<WordInputProps> = ({ onAdd, onCancel }) => {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingWords, setPendingWords] = useState<PendingWord[]>([]);
  const [finalProcessed, setFinalProcessed] = useState<WordData[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // 支持空格、换行、逗号分割
    const wordsToProcess = inputText
      .split(/[\s,，\n\r]+/)
      .map(w => w.trim())
      .filter(w => w.length > 0 && /^[a-zA-Z\s-]+$/.test(w));

    if (wordsToProcess.length === 0) {
      setError("请输入有效的英文单词（仅限字母）。");
      return;
    }

    setLoading(true);
    try {
      const needFix: PendingWord[] = [];
      const success: WordData[] = [];

      for (const wordStr of wordsToProcess) {
        const data = await fetchWordData(wordStr);
        if (data) {
          const isFailed = data.chinese === "解析失败";
          const item = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            english: data.english,
            chinese: data.chinese,
            pos: data.pos,
            example: data.example,
          };

          if (isFailed) {
            needFix.push(item);
          } else {
            success.push({
              ...item,
              level: 0,
              nextReview: Date.now(),
              wrongCount: 0
            });
          }
        }
      }

      if (needFix.length > 0) {
        setPendingWords(needFix);
        setFinalProcessed(success);
      } else {
        onAdd(success);
        setInputText('');
      }
    } catch (err) {
      setError("处理失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  const handleFixWordChange = (id: string, field: keyof PendingWord, value: string) => {
    setPendingWords(prev => prev.map(w => {
      if (w.id === id) {
        if (field === 'pos') return { ...w, pos: value.split(/[,，\s]+/).filter(Boolean) };
        return { ...w, [field]: value };
      }
      return w;
    }));
  };

  const handleCompleteManualFix = () => {
    const fixedWords: WordData[] = pendingWords.map(pw => ({
      ...pw,
      level: 0,
      nextReview: Date.now(),
      wrongCount: 0
    }));
    onAdd([...finalProcessed, ...fixedWords]);
    setPendingWords([]);
    setFinalProcessed([]);
    setInputText('');
  };

  if (pendingWords.length > 0) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-[2.5rem] shadow-2xl mt-8 border border-orange-100 animate-in zoom-in duration-300">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center text-2xl">
            <i className="fas fa-edit"></i>
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800">请补充单词意思</h2>
            <p className="text-xs text-slate-400 font-bold">由于浏览器安全限制，部分单词需要您手动输入释义：</p>
          </div>
        </div>

        <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
          {pendingWords.map((pw) => (
            <div key={pw.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
               <div className="flex items-center justify-between mb-3">
                 <span className="text-2xl font-black text-indigo-600">{pw.english}</span>
                 <input 
                   placeholder="词性 (如 n. / v.)"
                   value={pw.pos.join(', ')} 
                   onChange={(e) => handleFixWordChange(pw.id, 'pos', e.target.value)}
                   className="w-24 px-2 py-1 text-xs border-b border-slate-200 bg-transparent outline-none focus:border-indigo-400"
                 />
               </div>
               <input 
                 type="text" 
                 autoFocus
                 value={pw.chinese === "解析失败" ? "" : pw.chinese} 
                 placeholder="输入中文意思..."
                 onChange={(e) => handleFixWordChange(pw.id, 'chinese', e.target.value)}
                 className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all"
               />
            </div>
          ))}
        </div>

        <div className="mt-8 flex space-x-3">
          <button onClick={() => setPendingWords([])} className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all text-sm">取消</button>
          <button 
            onClick={handleCompleteManualFix} 
            disabled={pendingWords.some(pw => !pw.chinese || pw.chinese === "解析失败")}
            className="flex-[2] py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-lg shadow-indigo-100 active:scale-95 disabled:opacity-30 transition-all"
          >
            完成录入 ({pendingWords.length + finalProcessed.length}个词)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-[2.5rem] shadow-xl mt-12 border border-slate-50">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center">
          <i className="fas fa-keyboard"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-800">批量录入新词</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full px-5 py-5 bg-slate-50 border-2 border-transparent focus:border-indigo-400 rounded-[2rem] outline-none transition-all text-xl font-bold text-slate-700 h-48 resize-none shadow-inner"
            placeholder="apple, banana, orange..."
            required
            disabled={loading}
          />
          <div className="absolute bottom-4 right-6 text-[10px] font-black text-slate-300 uppercase">
            支持逗号或换行分隔
          </div>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-xl text-xs font-bold flex items-center">
            <i className="fas fa-exclamation-circle mr-2"></i> {error}
          </div>
        )}
        
        <div className="flex space-x-3">
          <button type="button" onClick={onCancel} className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all">
            返回
          </button>
          <button 
            type="submit" 
            disabled={loading || !inputText.trim()} 
            className="flex-[2] py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95 disabled:opacity-20"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : "确认录入"}
          </button>
        </div>
      </form>
    </div>
  );
};
