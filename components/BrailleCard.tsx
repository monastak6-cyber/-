import React, { useState } from 'react';
import BrailleGrid from './BrailleGrid';
import { NUMBER_SIGN_DOTS } from '../constants';
import { generateSpeech } from '../services/gemini';
import { playAudio } from '../utils/audio';

// Create a single AudioContext instance to be reused.
// FIX: Cast window to 'any' to allow access to vendor-prefixed webkitAudioContext for older browser compatibility.
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

const DOT_NAMES = ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة'];

interface BrailleCardProps {
  numeral: string;
  name: string;
  digitDots: readonly boolean[];
}

const SpeakerIcon: React.FC<{loading: boolean}> = ({ loading }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={`w-6 h-6 transition-opacity ${loading ? 'opacity-50 animate-pulse' : 'opacity-100'}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
    />
  </svg>
);


const BrailleCard: React.FC<BrailleCardProps> = ({ numeral, name, digitDots }) => {
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [loadingDot, setLoadingDot] = useState<number | null>(null);
  const [highlightedDot, setHighlightedDot] = useState<number | null>(null);

  const handlePlaySound = async () => {
    if (isLoadingAudio) return;
    setIsLoadingAudio(true);
    try {
      // 1. Play number name
      let base64Audio = await generateSpeech(name);
      if (base64Audio && audioContext) {
        await playAudio(base64Audio, audioContext);
      } else {
        throw new Error(`Audio generation failed for "${name}"`);
      }

      await new Promise(resolve => setTimeout(resolve, 200));

      // 2. Announce "its dots are..."
      base64Audio = await generateSpeech("نقاطه هي");
      if (base64Audio && audioContext) {
        await playAudio(base64Audio, audioContext);
      } else {
        throw new Error(`Audio generation failed for announcement`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // 3. Find and play each dot
      const raisedDotIndices = digitDots
        .map((isRaised, index) => (isRaised ? index : -1))
        .filter(index => index !== -1);

      for (const index of raisedDotIndices) {
        setHighlightedDot(index);
        const dotName = DOT_NAMES[index];
        base64Audio = await generateSpeech(dotName);
        if (base64Audio && audioContext) {
            await playAudio(base64Audio, audioContext);
        } else {
            throw new Error(`Audio generation failed for dot "${dotName}"`);
        }
        await new Promise(resolve => setTimeout(resolve, 150));
      }

    } catch (error) {
      console.error("Failed to play audio sequence:", error);
      alert("عذراً، حدث خطأ أثناء تشغيل الصوت المتسلسل.");
    } finally {
      setIsLoadingAudio(false);
      setHighlightedDot(null);
    }
  };


  const handleDotSound = async (index: number) => {
    if (loadingDot !== null || isLoadingAudio) return;
    setLoadingDot(index);
    try {
        const dotName = DOT_NAMES[index];
        const base64Audio = await generateSpeech(dotName);
        if (base64Audio && audioContext) {
            await playAudio(base64Audio, audioContext);
        }
    } catch (error) {
        console.error(`Failed to play audio for dot ${index + 1}:`, error);
    } finally {
        setLoadingDot(null);
    }
  };


  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300 ease-in-out transform hover:-translate-y-1 overflow-hidden flex flex-col items-center p-6 text-center">
        <div className="w-full">
            <p className="text-8xl font-bold text-sky-600 mb-2">{numeral}</p>
            <div className="flex justify-center items-center gap-2">
              <p className="text-2xl font-bold text-slate-700 mb-4">{name}</p>
              <button
                onClick={handlePlaySound}
                disabled={isLoadingAudio}
                className="text-slate-500 hover:text-sky-600 disabled:opacity-50 disabled:cursor-not-allowed mb-4 p-1"
                aria-label={`نطق اسم الرقم ${name} ونقاطه`}
              >
                <SpeakerIcon loading={isLoadingAudio} />
              </button>
            </div>
        </div>
        <div className="border-t-2 border-slate-200 w-full pt-4 mt-auto">
            <p className="text-sm text-slate-500 mb-3">تمثيل برايل</p>
            <div className="flex justify-center items-center gap-4 bg-slate-100 p-4 rounded-lg bg-texture">
                {/* Swapped order for correct RTL visual layout: Digit on right, Sign on left */}
                <div className="flex flex-col items-center">
                    <BrailleGrid 
                      dots={digitDots} 
                      ariaLabel={`رمز برايل للرقم ${name}`}
                      onDotClick={handleDotSound}
                      loadingDot={loadingDot}
                      highlightedDot={highlightedDot}
                    />
                    <span className="text-xs text-slate-500 mt-2">الرقم</span>
                </div>
                <div className="flex flex-col items-center">
                    <BrailleGrid 
                      dots={NUMBER_SIGN_DOTS} 
                      ariaLabel="علامة الرقم في برايل"
                      onDotClick={handleDotSound}
                      loadingDot={loadingDot}
                      highlightedDot={highlightedDot}
                    />
                    <span className="text-xs text-slate-500 mt-2">علامة الرقم</span>
                </div>
            </div>
        </div>
    </div>
  );
};

export default BrailleCard;