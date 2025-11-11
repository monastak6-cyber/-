import React from 'react';

interface BrailleGridProps {
  dots: readonly boolean[];
  ariaLabel: string;
  onDotClick?: (index: number) => void;
  loadingDot?: number | null;
  isToggleMode?: boolean; // To distinguish between speech-only clicks and state-toggling clicks
  highlightedDot?: number | null; // To visually highlight a dot during speech sequence
}

const BrailleGrid: React.FC<BrailleGridProps> = ({ dots, ariaLabel, onDotClick, loadingDot, isToggleMode = false, highlightedDot }) => {
  if (dots.length !== 6) {
    return null;
  }

  // The visual layout of dots for RTL:
  // To get [1, 4], [2, 5], [3, 6] visually, with grid flowing R->L, the order must be:
  // Item 1: Dot 4 (idx 3), Item 2: Dot 1 (idx 0)
  // Item 3: Dot 5 (idx 4), Item 4: Dot 2 (idx 1)
  // Item 5: Dot 6 (idx 5), Item 6: Dot 3 (idx 2)
  const gridLayoutIndices = [3, 0, 4, 1, 5, 2];
  
  return (
    <div className="grid grid-cols-2 gap-3 p-2" aria-label={ariaLabel}>
      {gridLayoutIndices.map((index) => {
        const isRaised = dots[index];
        const isLoading = loadingDot === index;
        const isHighlighted = highlightedDot === index;
        
        // Base classes define the shape, size, and focus state.
        const baseClasses = "w-8 h-8 md:w-10 md:h-10 rounded-full transition-all duration-200 border-2 border-slate-300/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 relative flex items-center justify-center";
        
        // --- Visually Appealing Dot Styles ---
        // Raised dots appear convex with an inner highlight/shadow and an outer drop shadow for a 3D effect.
        const raisedClasses = "bg-slate-700 scale-100 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.3),_inset_-2px_-2px_4px_rgba(0,0,0,0.4)] [filter:drop-shadow(2px_2px_3px_rgba(0,0,0,0.25))]";
        
        // Flat dots look pressed-in (concave) in toggle mode, and much flatter in display-only mode.
        const flatClasses = isToggleMode 
            ? "bg-slate-300 scale-95 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.25)]" 
            : "bg-slate-200 scale-90 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.15)]";

        const highlightClasses = "ring-4 ring-amber-400 ring-offset-2";
        const disabledDuringLoad = loadingDot !== null && loadingDot !== index;

        return (
            <button
              key={index}
              onClick={() => onDotClick && onDotClick(index)}
              className={`${baseClasses} ${isRaised ? raisedClasses : flatClasses} ${isHighlighted ? highlightClasses : ''} ${onDotClick ? 'cursor-pointer' : ''}`}
              aria-pressed={isToggleMode ? isRaised : undefined}
              aria-label={`النقطة ${index + 1}`}
              disabled={disabledDuringLoad || !onDotClick}
            >
              {isLoading && (
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              )}
            </button>
        )
      })}
    </div>
  );
};

export default BrailleGrid;