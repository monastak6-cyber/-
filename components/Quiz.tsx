import React, { useState, useEffect, useMemo } from 'react';
import { ARABIC_NUMBERS, NUMBER_SIGN_DOTS } from '../constants';
import type { BrailleNumber, QuizQuestion } from '../types';
import BrailleGrid from './BrailleGrid';
import { generateSpeech } from '../services/gemini';
import { playAudio } from '../utils/audio';

// --- Helper Functions ---
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const generateQuestions = (): QuizQuestion[] => {
  const questions: QuizQuestion[] = [];
  const allNumbers = ARABIC_NUMBERS;

  allNumbers.forEach(brailleNumber => {
    // Recognition Question
    const wrongOptions = shuffleArray(allNumbers.filter(n => n.numeral !== brailleNumber.numeral)).slice(0, 3);
    const recognitionOptions = shuffleArray([...wrongOptions, brailleNumber]);
    questions.push({
      type: 'recognition',
      brailleNumber,
      questionText: 'ما هو الرقم الممثل بنقاط برايل التالية؟',
      options: recognitionOptions,
    });

    // Production Question
    questions.push({
      type: 'production',
      brailleNumber,
      // The question text will be modified in the component render
      questionText: `اكتب الرقم "${brailleNumber.name}" (${brailleNumber.numeral}) باستخدام نقاط برايل.`,
    });
  });

  return shuffleArray(questions);
};

const DOT_NAMES = ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة'];

// --- Main Quiz Component ---
const Quiz: React.FC = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState<string | boolean[] | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: 'correct' | 'incorrect' } | null>(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isQuizOver, setIsQuizOver] = useState(false);
  const [loadingDot, setLoadingDot] = useState<number | null>(null);

  const audioContext = useMemo(() => new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 }), []);

  useEffect(() => {
    startNewQuiz();
  }, []);

  const startNewQuiz = () => {
    const newQuestions = generateQuestions();
    setQuestions(newQuestions);
    setCurrentQuestionIndex(0);
    // Initialize userAnswer for the first question
    const firstQuestionType = newQuestions[0]?.type;
    setUserAnswer(firstQuestionType === 'production' ? Array(6).fill(false) : null);
    setFeedback(null);
    setScore(0);
    setIsAnswered(false);
    setIsQuizOver(false);
    setLoadingDot(null);
  };

  const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);

  const handleOptionClick = (numeral: string) => {
    if (isAnswered) return;
    setUserAnswer(numeral);
  };

  const handleDotSound = async (index: number) => {
    if (loadingDot !== null) return;
    setLoadingDot(index);
    try {
        const dotName = DOT_NAMES[index];
        const base64Audio = await generateSpeech(dotName);
        if (base64Audio) {
            await playAudio(base64Audio, audioContext);
        }
    } catch (error) {
        console.error(`Failed to play audio for dot ${index + 1}:`, error);
    } finally {
        setLoadingDot(null);
    }
  };

  const handleDotToggleAndSpeak = (index: number) => {
    if (isAnswered || loadingDot !== null) return;
    
    // Toggle dot state immediately for UI responsiveness
    const newDots = Array.isArray(userAnswer) ? [...userAnswer] : Array(6).fill(false);
    newDots[index] = !newDots[index];
    setUserAnswer(newDots);

    // Play sound
    handleDotSound(index);
  };


  const checkAnswer = () => {
    if (userAnswer === null) return;

    let isCorrect = false;
    if (currentQuestion.type === 'recognition') {
      isCorrect = userAnswer === currentQuestion.brailleNumber.numeral;
    } else {
      const userAnswerArray = Array.isArray(userAnswer) ? userAnswer : Array(6).fill(false);
      isCorrect = userAnswerArray.every((dot, i) => dot === currentQuestion.brailleNumber.digitDots[i]);
    }
    
    if (isCorrect) {
      setFeedback({ message: 'إجابة صحيحة! أحسنت!', type: 'correct' });
      setScore(prev => prev + 1);
    } else {
      setFeedback({ message: 'إجابة خاطئة. حاول مرة أخرى!', type: 'incorrect' });
    }
    setIsAnswered(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      // Reset user answer based on the type of the *next* question
      setUserAnswer(questions[nextIndex].type === 'production' ? Array(6).fill(false) : null);
      setFeedback(null);
      setIsAnswered(false);
    } else {
      setIsQuizOver(true);
    }
  };

  if (isQuizOver) {
    return (
      <div className="max-w-2xl mx-auto text-center bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold text-sky-700 mb-4">انتهى الاختبار!</h2>
        <p className="text-xl text-slate-600 mb-6">
          نتيجتك النهائية هي: <span className="font-bold text-2xl text-sky-600">{score}</span> من <span className="font-bold text-2xl text-slate-700">{questions.length}</span>
        </p>
        <button
          onClick={startNewQuiz}
          className="bg-sky-600 text-white font-bold py-3 px-8 rounded-full hover:bg-sky-700 transition-colors duration-300 text-lg shadow-md"
        >
          إعادة الاختبار
        </button>
      </div>
    );
  }

  if (!currentQuestion) {
    return <div>جاري تحميل الاختبار...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
      <div className="mb-6">
        <p className="text-slate-500">سؤال {currentQuestionIndex + 1} / {questions.length}</p>
        <h2 className="text-2xl font-bold text-slate-800 mt-2">
           {currentQuestion.type === 'production' 
                ? `علامة الرقم معروضة. أدخل رمز برايل للرقم "${currentQuestion.brailleNumber.name}" (${currentQuestion.brailleNumber.numeral}).`
                : currentQuestion.questionText
            }
        </h2>
      </div>

      <div className="flex justify-center items-center my-8 p-4 bg-slate-100 rounded-lg min-h-[150px] bg-texture">
        {currentQuestion.type === 'recognition' && (
          <div className="flex items-center gap-4">
            {/* Swapped order for correct RTL visual layout: Digit on right, Sign on left */}
            <BrailleGrid 
                dots={currentQuestion.brailleNumber.digitDots} 
                ariaLabel="رمز برايل للسؤال"
                onDotClick={handleDotSound}
                loadingDot={loadingDot}
            />
            <BrailleGrid 
                dots={NUMBER_SIGN_DOTS} 
                ariaLabel="علامة الرقم"
                onDotClick={handleDotSound}
                loadingDot={loadingDot}
            />
          </div>
        )}
        {currentQuestion.type === 'production' && (
           <div className="flex items-center gap-4">
                <div className="flex flex-col items-center">
                    <BrailleGrid 
                        dots={NUMBER_SIGN_DOTS} 
                        ariaLabel="علامة الرقم (ثابتة)"
                        onDotClick={handleDotSound}
                        loadingDot={loadingDot}
                    />
                    <span className="text-xs text-slate-500 mt-2">علامة الرقم</span>
                </div>
                <div className="flex flex-col items-center">
                    <BrailleGrid 
                        dots={Array.isArray(userAnswer) ? userAnswer : Array(6).fill(false)} 
                        ariaLabel="أدخل رمز الرقم هنا"
                        onDotClick={handleDotToggleAndSpeak}
                        loadingDot={loadingDot}
                        isToggleMode={true}
                    />
                    <span className="text-xs text-slate-500 mt-2">أدخل الرقم</span>
                </div>
           </div>
        )}
      </div>

      {currentQuestion.type === 'recognition' && currentQuestion.options && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          {currentQuestion.options.map(option => {
             const isSelected = userAnswer === option.numeral;
             return (
              <button
                key={option.numeral}
                onClick={() => handleOptionClick(option.numeral)}
                disabled={isAnswered}
                className={`p-4 text-3xl font-bold rounded-lg border-2 transition-all duration-200 disabled:cursor-not-allowed
                  ${isSelected ? 'bg-sky-500 border-sky-600 text-white ring-2 ring-offset-2 ring-sky-500' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-sky-100 hover:border-sky-300'}`}
              >
                {option.numeral}
              </button>
            )
          })}
        </div>
      )}

      {feedback && (
        <div className={`my-4 p-3 rounded-lg text-center font-semibold text-lg ${feedback.type === 'correct' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {feedback.message}
        </div>
      )}

      <div className="mt-6 flex justify-center">
        {!isAnswered ? (
          <button onClick={checkAnswer} disabled={userAnswer === null || (Array.isArray(userAnswer) && userAnswer.every(d => !d)) } className="bg-sky-600 text-white font-bold py-3 px-10 rounded-full hover:bg-sky-700 transition-colors duration-300 text-lg shadow-md disabled:bg-slate-400 disabled:cursor-not-allowed">
            تحقق من الإجابة
          </button>
        ) : (
          <button onClick={nextQuestion} className="bg-green-600 text-white font-bold py-3 px-10 rounded-full hover:bg-green-700 transition-colors duration-300 text-lg shadow-md">
            السؤال التالي
          </button>
        )}
      </div>
    </div>
  );
};

export default Quiz;