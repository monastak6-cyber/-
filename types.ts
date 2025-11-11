export interface BrailleNumber {
  numeral: string;
  name: string;
  digitDots: readonly boolean[];
}

export interface QuizQuestion {
  type: 'recognition' | 'production';
  brailleNumber: BrailleNumber;
  questionText: string;
  // Options are only for 'recognition' type questions.
  // It includes the correct answer and some random wrong answers.
  options?: BrailleNumber[];
}
