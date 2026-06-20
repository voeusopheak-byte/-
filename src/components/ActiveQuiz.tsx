/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { Quiz } from "../types";
import { Timer, AlertTriangle, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

interface ActiveQuizProps {
  quiz: Quiz;
  onCancel: () => void;
  onSubmit: (answers: Record<number, number>, timeTakenSeconds: number) => void;
}

export default function ActiveQuiz({ quiz, onCancel, onSubmit }: ActiveQuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(quiz.durationMinutes * 60);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const timeLimitSeconds = quiz.durationMinutes * 60;

  // Track elapsed time
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          // Auto submit when time runs out
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleAutoSubmit = () => {
    const elapsed = timeLimitSeconds;
    onSubmit(answers, elapsed);
  };

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const calculateTimeTaken = (): number => {
    return timeLimitSeconds - timeLeft;
  };

  const triggerFormSubmit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    onSubmit(answers, calculateTimeTaken());
  };

  // Format time (e.g. 05:45)
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const answeredCount = Object.keys(answers).length;
  const isTimeCritical = timeLeft < 60; // Less than 1 minute

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Quiz Top Action & Info Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-100 p-4 rounded-2xl shadow-2xs">
        <div>
          <h2 className="font-bold text-slate-800 text-lg leading-tight line-clamp-1">{quiz.title}</h2>
          <p className="text-slate-500 text-xs mt-1">ប្រភេទ៖ <span className="font-semibold text-teal-600">{quiz.subject}</span></p>
        </div>

        <div className="flex items-center gap-4 justify-between sm:justify-end">
          {/* Answered progress */}
          <div className="text-right">
            <span className="text-xs font-semibold text-slate-500 block">ឆ្លើយបាន</span>
            <span className="text-sm font-bold text-slate-800 font-mono">
              {answeredCount}/{totalQuestions} สំនួរ
            </span>
          </div>

          {/* Countdown timer */}
          <div className={`flex items-center gap-2 border px-4 py-2.5 rounded-xl transition-all ${
            isTimeCritical 
              ? "bg-rose-50 border-rose-200 text-rose-700 animate-pulse" 
              : "bg-slate-50 border-slate-200 text-slate-700"
          }`}>
            <Timer className={`w-4 h-4 ${isTimeCritical ? "text-rose-600" : "text-slate-400"}`} />
            <div className="font-mono text-base font-bold tracking-wider">
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left column - main quiz panel */}
        <div className="md:col-span-8 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-xs relative">
            {/* Question Progress bar */}
            <div className="w-full bg-slate-100 h-1.5 rounded-full mb-6 overflow-hidden">
              <div 
                className="bg-teal-500 h-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
              />
            </div>

            {/* Question header */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-teal-600 font-mono uppercase bg-teal-50 px-2.5 py-1 rounded-md">
                សំណួរទី {currentQuestionIndex + 1} នៃ {totalQuestions}
              </span>
              
              <h3 className="text-slate-800 font-bold text-base sm:text-lg leading-relaxed">
                {currentQuestion.questionText}
              </h3>
            </div>

            {/* Answer Options */}
            <div className="mt-8 space-y-3.5">
              {currentQuestion.options.map((option, index) => {
                const label = String.fromCharCode(65 + index); // A, B, C, D
                const isSelected = answers[currentQuestionIndex] === index;

                return (
                  <button
                    key={index}
                    id={`opt-btn-${currentQuestionIndex}-${index}`}
                    onClick={() => handleSelectOption(index)}
                    className={`w-full text-left p-4 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium transition-all flex items-center gap-4 shadow-2xs group cursor-pointer ${
                      isSelected
                        ? "bg-teal-50/80 border-teal-500 text-teal-800 ring-1 ring-teal-500"
                        : "bg-white hover:bg-slate-50 border-slate-100 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center font-bold text-xs uppercase transition-colors ${
                      isSelected
                        ? "bg-teal-600 text-white"
                        : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                    }`}>
                      {label}
                    </span>
                    <span className="leading-relaxed">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                id="btn-prev-question"
                onClick={handlePrev}
                disabled={currentQuestionIndex === 0}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:pointer-events-none py-2 px-3 border border-slate-200 rounded-lg bg-white"
              >
                <ChevronLeft className="w-4 h-4" /> ថយក្រោយ
              </button>

              {currentQuestionIndex === totalQuestions - 1 ? (
                <button
                  id="btn-show-submit"
                  onClick={() => setShowSubmitConfirm(true)}
                  className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" /> បញ្ចប់និងបញ្ជូនវិញ្ញាសា
                </button>
              ) : (
                <button
                  id="btn-next-question"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700 py-2 px-3 border border-slate-200 rounded-lg bg-white"
                >
                  បន្ទាប់មក <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right column - questions navigator bubble grid */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">តារាងសំណួរ</h4>
            
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {quiz.questions.map((_, index) => {
                const isSelected = index === currentQuestionIndex;
                const isAnswered = answers[index] !== undefined;

                return (
                  <button
                    key={index}
                    id={`nav-bubble-${index}`}
                    onClick={() => setCurrentQuestionIndex(index)}
                    className={`aspect-square rounded-xl text-xs font-bold font-mono transition-all border flex items-center justify-center cursor-pointer ${
                      isSelected
                        ? "bg-teal-600 text-white border-teal-600 shadow-sm ring-2 ring-offset-2 ring-teal-500"
                        : isAnswered
                          ? "bg-teal-50 text-teal-700 border-teal-100"
                          : "bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {(index + 1).toString().padStart(2, "0")}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center gap-4 flex-wrap text-[10px] text-slate-400 font-medium">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-md bg-teal-600" />
                <span>កំពុងមើល</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-md bg-teal-50 border border-teal-100" />
                <span>បានឆ្លើយ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-md bg-slate-50 border border-slate-200" />
                <span>មិនទាន់ឆ្លើយ</span>
              </div>
            </div>
          </div>

          <button
            id="btn-quit-quiz"
            onClick={onCancel}
            className="w-full text-center py-2.5 text-xs font-semibold text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all border border-rose-100"
          >
            បោះបង់ការប្រឡង
          </button>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3.5 text-amber-500">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">តើអ្នកពិតជាចង់បញ្ជូនវិញ្ញាសា?</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              អ្នកបានឆ្លើយចំនួន <span className="font-bold text-slate-700">{answeredCount}</span> ក្នុងចំណោម {totalQuestions} សំណួរ។ អ្នកនៅសល់ម៉ោង {formatTime(timeLeft)} ទៀតសម្រាប់ការសើរើឡើងវិញ។
            </p>

            <div className="flex gap-3">
              <button
                id="btn-confirm-cancel"
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 text-center py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold"
              >
                ត្រឡប់ទៅធ្វើវិញ
              </button>
              <button
                id="btn-confirm-submit"
                onClick={triggerFormSubmit}
                className="flex-1 text-center py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm"
              >
                បញ្ជូនវិញ្ញាសាស្ករពិត
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
