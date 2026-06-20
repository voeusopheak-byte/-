/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Quiz, QuizHistory } from "../types";
import { 
  Trophy, 
  Clock, 
  HelpCircle, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  BookOpen, 
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Share2,
  ExternalLink
} from "lucide-react";

interface ReviewQuizProps {
  quiz: Quiz;
  historyRecord: QuizHistory;
  onRetry: () => void;
  onBackToDashboard: () => void;
}

export default function ReviewQuiz({
  quiz,
  historyRecord,
  onRetry,
  onBackToDashboard,
}: ReviewQuizProps) {
  const percentage = Math.round((historyRecord.score / historyRecord.totalQuestions) * 100);

  // Design helpers
  const getScoreMessage = () => {
    if (percentage >= 90) return "ជោគជ័យអស្ចារ្យ! អ្នកធ្វើបានល្អឥតខ្ចោះ។";
    if (percentage >= 70) return "ល្អណាស់! ចំណេះដឹងរបស់អ្នកពិតជារឹងមាំ។";
    if (percentage >= 50) return "សមរម្យ! អ្នកអាចសិក្សាបន្ថែមដើម្បីឱ្យកាន់តែប្រសើរ។";
    return "កុំបាក់ទឹកចិត្ត! អនុវត្តបន្ថែមទៀតនឹងទទួលបានជោគជ័យនៅពេលក្រោយ។";
  };

  const getScoreColor = () => {
    if (percentage >= 80) return "text-emerald-600 border-emerald-100 bg-emerald-50";
    if (percentage >= 50) return "text-amber-600 border-amber-100 bg-amber-50";
    return "text-rose-600 border-rose-100 bg-rose-50";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      {/* Back link */}
      <button
        id="btn-back-from-review"
        onClick={onBackToDashboard}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 bg-white border border-slate-200 py-2 px-3 rounded-xl shadow-2xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> ត្រឡប់ទៅកម្មវិធីដើម
      </button>

      {/* Hero Score Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left max-w-md">
          <div className="flex justify-center md:justify-start">
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full border ${getScoreColor()}`}>
              <Trophy className="w-3.5 h-3.5" /> លទ្ធផលប្រឡង៖ {percentage}%
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
            {getScoreMessage()}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            អ្នកបានអនុវត្តវិញ្ញាសា <span className="font-bold text-slate-700">«{historyRecord.quizTitle}»</span> លើមុខវិជ្ជា <span className="font-semibold text-teal-600">{historyRecord.subject}</span> កាលពី៖ {new Date(historyRecord.date).toLocaleString('kh-KH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}។
          </p>
        </div>

        {/* Stats Circles Grid */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 shrink-0">
          {/* Big Score visual */}
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-8 border-teal-500 bg-teal-50/20 flex flex-col items-center justify-center shadow-inner relative">
            <span className="text-2xl sm:text-3xl font-extrabold text-teal-700 font-mono tracking-tighter">
              {historyRecord.score}
            </span>
            <span className="text-[10px] text-teal-600 uppercase font-bold tracking-wider mt-0.5">
              /{historyRecord.totalQuestions} ចម្លើយ
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-[200px]">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">រយៈពេល</p>
                <p className="font-mono font-bold text-slate-700 text-xs sm:text-sm">
                  {Math.floor(historyRecord.timeTakenSeconds / 60)} នាទី {historyRecord.timeTakenSeconds % 60} វិនាទី
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">ត្រឹមត្រូវ</p>
                <p className="font-mono font-bold text-slate-700 text-xs sm:text-sm">
                  {historyRecord.score} សំណួរ
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-2.5">
              <XCircle className="w-4 h-4 text-rose-500" />
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">ខុស</p>
                <p className="font-mono font-bold text-slate-700 text-xs sm:text-sm">
                  {historyRecord.totalQuestions - historyRecord.score} សំណួរ
                </p>
              </div>
            </div>

            <button
               id="btn-retry-bottom-0"
               onClick={onRetry}
               className="bg-teal-600 hover:bg-teal-700 text-white rounded-2xl p-3 flex flex-col items-center justify-center gap-1 text-center transition-all cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-[10px] font-bold">អនុវត្តម្តងទៀត</span>
            </button>
          </div>
        </div>
      </div>

      {/* Detailed Question Review List */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-teal-600" />
          <h3 className="font-bold text-slate-800 text-base sm:text-lg">ពិនិត្យមើលការពន្យល់ និងចម្លើយលម្អិត</h3>
        </div>

        {quiz.questions.length === 0 ? (
          <div className="bg-amber-50 border border-amber-100 text-amber-700 rounded-2xl p-4 text-xs font-semibold">
             លទ្ធផលវិញ្ញាសាដែលជួយបង្កើតដោយ AI ខាងលើនេះត្រូវបានឆ្លងកាត់ការវាយតម្លៃជោគជ័យ ចំណែកសំណួរចម្បងៗអាចនឹងត្រូវបានលុបចេញពីប្រវត្តិបណ្ដោះអាសន្ន។
          </div>
        ) : (
          <div className="space-y-6">
            {quiz.questions.map((question, qIndex) => {
              const selectedIndex = historyRecord.answers[qIndex];
              const isCorrect = selectedIndex === question.correctOptionIndex;
              const hasAnswered = selectedIndex !== undefined;

              return (
                <div 
                  key={qIndex}
                  id={`review-question-${qIndex}`}
                  className={`bg-white border rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4 transition-all relative overflow-hidden ${
                    isCorrect 
                      ? "border-emerald-100" 
                      : hasAnswered 
                        ? "border-rose-100" 
                        : "border-slate-100"
                  }`}
                >
                  {/* Status strip */}
                  <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                    isCorrect 
                      ? "bg-emerald-500" 
                      : hasAnswered 
                        ? "bg-rose-500" 
                        : "bg-slate-200"
                  }`} />

                  <div className="pl-2 space-y-4">
                    {/* Header bar of question block */}
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase bg-slate-100 px-2 py-0.5 rounded">
                        សំណួរទី {(qIndex + 1).toString().padStart(2, "0")}
                      </span>
                      
                      <div className="flex items-center gap-1.5">
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                            <CheckCircle className="w-3.5 h-3.5" /> ត្រឹមត្រូវ
                          </span>
                        ) : hasAnswered ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">
                            <XCircle className="w-3.5 h-3.5" /> មិនត្រឹមត្រូវ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                            <AlertCircle className="w-3.5 h-3.5" /> មិនបានឆ្លើយ
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Question Statement */}
                    <h4 className="text-slate-800 font-bold text-sm sm:text-base leading-relaxed">
                      {question.questionText}
                    </h4>

                    {/* Options list in review */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {question.options.map((option, oIndex) => {
                        const optLabel = String.fromCharCode(65 + oIndex);
                        const isCorrectOption = oIndex === question.correctOptionIndex;
                        const isUserSelection = oIndex === selectedIndex;

                        let cardStyle = "border-slate-100 bg-slate-50/50 text-slate-600";
                        let labelStyle = "bg-slate-200 text-slate-500";

                        if (isCorrectOption) {
                          cardStyle = "border-emerald-200 bg-emerald-50/60 text-emerald-900 font-semibold";
                          labelStyle = "bg-emerald-600 text-white";
                        } else if (isUserSelection && !isCorrect) {
                          cardStyle = "border-rose-200 bg-rose-50/60 text-rose-900 font-semibold";
                          labelStyle = "bg-rose-500 text-white";
                        }

                        return (
                          <div
                            key={oIndex}
                            className={`border rounded-xl p-3 text-xs flex items-center gap-3 transition-colors ${cardStyle}`}
                          >
                            <span className={`w-6 h-6 rounded-md shrink-0 flex items-center justify-center font-bold text-[10px] ${labelStyle}`}>
                              {optLabel}
                            </span>
                            <span className="leading-normal">{option}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Highly detailed description block */}
                    <div className="bg-teal-50/40 border border-teal-50 rounded-xl p-4 text-xs space-y-2 mt-4">
                      <div className="flex items-center gap-1.5 text-teal-800 font-bold">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                        <span>ការពន្យល់លម្អិតរបស់គ្រូប្រឡង៖</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed pl-5 italic text-justify">
                        {question.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom control buttons */}
      <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          id="btn-back-bottom"
          onClick={onBackToDashboard}
          className="w-full sm:w-auto text-center py-2.5 px-6 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
        >
          ត្រឡប់ទៅកម្មវិធីដើម
        </button>

        <a
          href="https://www.w3profile.com"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto text-center py-2.5 px-6 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Share2 className="w-4 h-4" /> ចែករំលែកលទ្ធផលទៅកាន់សិស្ស (W3Profile)
        </a>

        <button
          id="btn-retry-bottom-1"
          onClick={onRetry}
          className="w-full sm:w-auto text-center py-2.5 px-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> អនុវត្តវិញ្ញាសានេះឡើងវិញ
        </button>
      </div>
    </div>
  );
}
