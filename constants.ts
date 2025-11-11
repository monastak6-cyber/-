import { BrailleNumber } from './types';

// Braille dot pattern for the number sign (⠼)
export const NUMBER_SIGN_DOTS: readonly boolean[] = [false, false, true, true, true, true];

// Braille dot patterns for Arabic numerals 0-9, now in order.
export const ARABIC_NUMBERS: readonly BrailleNumber[] = [
  { numeral: '٠', name: 'صفر', digitDots: [false, true, false, true, true, false] },      // 0 -> ⠚
  { numeral: '١', name: 'واحد', digitDots: [true, false, false, false, false, false] },    // 1 -> ⠁
  { numeral: '٢', name: 'اثنان', digitDots: [true, true, false, false, false, false] },    // 2 -> ⠃
  { numeral: '٣', name: 'ثلاثة', digitDots: [true, false, false, true, false, false] },    // 3 -> ⠉
  { numeral: '٤', name: 'أربعة', digitDots: [true, false, false, true, true, false] },     // 4 -> ⠙
  { numeral: '٥', name: 'خمسة', digitDots: [true, false, false, false, true, false] },     // 5 -> ⠑
  { numeral: '٦', name: 'ستة', digitDots: [true, true, false, true, false, false] },      // 6 -> ⠋
  { numeral: '٧', name: 'سبعة', digitDots: [true, true, false, true, true, false] },      // 7 -> ⠛
  { numeral: '٨', name: 'ثمانية', digitDots: [true, true, false, false, true, false] },    // 8 -> ⠓
  { numeral: '٩', name: 'تسعة', digitDots: [false, true, false, true, false, false] },     // 9 -> ⠊
];
