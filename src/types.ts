/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  durationMinutes: number;
  subject: string;
  isAI?: boolean;
}

export interface QuizHistory {
  id: string;
  quizId: string;
  quizTitle: string;
  subject: string;
  score: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  date: string;
  answers: Record<number, number>; // questionIndex -> selectedOptionIndex
}
