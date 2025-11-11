import React, { useState } from 'react';
import BrailleCard from './components/BrailleCard';
import Quiz from './components/Quiz';
import { ARABIC_NUMBERS } from './constants';

const Brochure: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 md:gap-8 max-w-7xl mx-auto">
    {ARABIC_NUMBERS.map((number) => (
      <BrailleCard
        key={number.numeral}
        numeral={number.numeral}
        name={number.name}
        digitDots={number.digitDots}
      />
    ))}
  </div>
);

const App: React.FC = () => {
  const [view, setView] = useState<'brochure' | 'quiz'>('brochure');

  const getButtonClasses = (buttonView: typeof view) => {
    const baseClasses = "px-6 py-2 text-lg font-bold rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500";
    if (view === buttonView) {
      return `${baseClasses} bg-sky-600 text-white shadow-md`;
    }
    return `${baseClasses} bg-white text-slate-700 hover:bg-slate-200`;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold text-sky-700 mb-2">
          الأرقام العربية بطريقة برايل
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          دليل مرئي وتفاعلي لتعلم كيفية تمثيل الأرقام العربية باستخدام نظام برايل.
        </p>
        <div className="mt-8 flex justify-center items-center gap-4 bg-slate-200/80 p-2 rounded-full max-w-xs mx-auto">
          <button onClick={() => setView('brochure')} className={getButtonClasses('brochure')}>
            المطوية
          </button>
          <button onClick={() => setView('quiz')} className={getButtonClasses('quiz')}>
            الاختبار
          </button>
        </div>
      </header>
      <main>
        {view === 'brochure' ? <Brochure /> : <Quiz />}
      </main>
      <footer className="text-center mt-12 py-4">
        <p className="text-slate-500 text-sm">
          تم إنشاؤه لغرض التعليم والتوعية.
        </p>
      </footer>
    </div>
  );
};

export default App;
