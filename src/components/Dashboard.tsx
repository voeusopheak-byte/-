/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Quiz, QuizHistory } from "../types";
import { prebuiltQuizzes } from "../prebuiltQuizzes";
import { 
  Sparkles, 
  BookOpen, 
  Timer, 
  HelpCircle, 
  Trophy, 
  History, 
  Trash2, 
  ArrowRight, 
  AlertCircle,
  Award,
  Zap
} from "lucide-react";

interface DashboardProps {
  onStartQuiz: (quiz: Quiz) => void;
  history: QuizHistory[];
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
  onViewHistoryItem: (historyItem: QuizHistory, quiz: Quiz) => void;
  isAdmin?: boolean;
}

export default function Dashboard({
  onStartQuiz,
  history,
  onClearHistory,
  onDeleteHistoryItem,
  onViewHistoryItem,
  isAdmin = false,
}: DashboardProps) {
  // AI Generator state
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleGenerateAIQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setApiError("សូមញ្ចូលប្រធានបទដែលអ្នកចង់អនុវត្ត!");
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: topic.trim(),
          difficulty,
          numQuestions,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "ការតភ្ជាប់ទៅកាន់ម៉ាស៊ីនបម្រើមានបញ្ហា។");
      }

      // successfully generated, start the quiz!
      onStartQuiz(data);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "មានបញ្ហាមិនអាចបង្កើតវិញ្ញាសាបានទេ។ សូមព្យាយាមម្តងទៀត!");
    } finally {
      setLoading(false);
    }
  };

  // Helper to find matching quiz for history items
  const resolveQuizForHistory = (historyItem: QuizHistory): Quiz | null => {
    // If it's a prebuilt quiz
    const foundPrebuilt = prebuiltQuizzes.find(q => q.id === historyItem.quizId);
    if (foundPrebuilt) return foundPrebuilt;

    // Create a fallback minimal quiz shell so the review screen works seamlessly
    return {
      id: historyItem.quizId,
      title: historyItem.quizTitle,
      description: `វិញ្ញាសាបង្កើតដោយ AI លើប្រធានបទ៖ ${historyItem.subject}`,
      subject: historyItem.subject,
      durationMinutes: Math.ceil(historyItem.totalQuestions * 1.5),
      questions: [], // The history record will contain answers, we'll display scores
    };
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Hero Welcome Header */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:block">
          <BookOpen className="w-full h-full" />
        </div>
        
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/20 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
            <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" /> អនុវត្ត MCQ វៃឆ្លាត
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            កម្មវិធីអនុវត្តការប្រឡង MCQ
          </h1>
          <p className="text-teal-50 text-base sm:text-lg leading-relaxed">
            ពង្រឹងចំណេះដឹងរបស់អ្នកជាមួយនឹងវិញ្ញាសាគំរូ ឬបង្កើតវិញ្ញាសាថ្មីៗភ្លាមៗស្របតាមតម្រូវការទូទៅរបស់អ្នកដោយមានជំនួយពី Gemini AI ឥតដែនកំណត់។
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left/Middle Column (Presets & AI Generator) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Preset Quizzes Sector */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center text-teal-600">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">វិញ្ញាសាគំរូមានស្រាប់</h2>
              </div>
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                មាន {prebuiltQuizzes.length} វិញ្ញាសា
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prebuiltQuizzes.map((quiz) => (
                <div 
                  key={quiz.id}
                  id={`preset-quiz-${quiz.id}`}
                  className="bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-md">
                        {quiz.subject}
                      </span>
                      <div className="flex items-center gap-1 text-slate-500 text-xs font-mono">
                        <Timer className="w-3.5 h-3.5 text-slate-400" />
                        {quiz.durationMinutes} នាទី
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg group-hover:text-teal-600 transition-colors">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {quiz.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" />
                      {quiz.questions.length} សំណួរ
                    </span>
                    <button
                      id={`btn-start-${quiz.id}`}
                      onClick={() => onStartQuiz(quiz)}
                      className="inline-flex items-center gap-1.5 bg-teal-50 hover:bg-teal-600 hover:text-white text-teal-700 text-xs font-semibold py-2 px-3.5 rounded-lg transition-all"
                    >
                      ចាប់ផ្តើម
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Generator Column - Only visible to administrators as requested */}
          {isAdmin && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal-100 flex items-center justify-center text-teal-600 shadow-xs animate-pulse-subtle">
                  <Sparkles className="w-5 h-5 fill-teal-100" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-lg font-bold text-slate-800">បង្កើតវិញ្ញាសាថ្មីៗពី AI</h2>
                    <span className="text-[9px] font-bold text-teal-700 bg-teal-50 border border-teal-200 uppercase px-1.5 py-0.5 rounded-md">Admin Only</span>
                  </div>
                  <p className="text-xs text-slate-500">សរសេរប្រធានបទណាមួយដើម្បីឱ្យ AI (Gemini) បង្កើតវិញ្ញាសា MCQ ជូនអ្នកភ្លាមៗ</p>
                </div>
              </div>

              {apiError && (
                <div className="flex gap-2 bg-red-50 text-red-700 p-4 rounded-xl text-xs border border-red-100 leading-relaxed items-start">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-semibold">បញ្ហាក្នុងការបង្កើត៖</p>
                    <p className="mt-0.5">{apiError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleGenerateAIQuiz} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">ប្រធានបទ ឬចំណងជើងវិញ្ញាសា</label>
                  <input
                    id="ai-topic-input"
                    type="text"
                    placeholder="ឧ. ភូមិវិទ្យាថ្នាក់ទី១២, ច្បាប់ចរាចរណ៍កម្ពុជា, ឬ React Hooks..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl px-4 py-3 text-sm transition-all shadow-2xs"
                    disabled={loading}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">កម្រិតលំបាក</label>
                    <select
                      id="ai-difficulty-select"
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl px-3 py-2.5 text-sm bg-white transition-all shadow-2xs"
                      disabled={loading}
                    >
                      <option value="easy">ងាយស្រួល (Easy)</option>
                      <option value="medium">មធ្យម (Medium)</option>
                      <option value="hard">ពិបាកគិត (Hard)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">ចំនួនសំណួរ</label>
                    <div className="flex gap-2">
                      {[5, 10, 15].map((num) => (
                        <button
                          key={num}
                          type="button"
                          id={`btn-num-${num}`}
                          onClick={() => setNumQuestions(num)}
                          className={`flex-1 text-center py-2 rounded-xl text-xs font-semibold border transition-all ${
                            numQuestions === num
                              ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                          disabled={loading}
                        >
                          {num} សំណួរ
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-generate-ai-quiz"
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>កំពុងបង្កើតវិញ្ញាសាតាមរយៈ Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 fill-white" />
                      <span>បង្កើតវិញ្ញាសាឥឡូវនេះ</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

        </div>

        {/* Right Column (History sidebar) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-800">
                <History className="w-4 h-4 text-teal-600" />
                <h2 className="font-bold text-sm">ប្រវត្តិការអនុវត្ត</h2>
              </div>
              {history.length > 0 && (
                <button
                  id="btn-clear-history"
                  onClick={onClearHistory}
                  className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1 font-medium bg-red-50 hover:bg-red-100 px-2 py-1 rounded-md transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> លុបទាំងអស់
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="text-center py-12 px-4 space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mx-auto">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-600">មិនទាន់មានប្រវត្តិទេ</p>
                  <p className="text-[10px] text-slate-400">សូមសាកល្បងជ្រើសរើសវិញ្ញាសាណាមួយដើម្បីពង្រឹងចំណេះដឹង។</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {history.map((record) => {
                  const matchingQuiz = resolveQuizForHistory(record);
                  const isPrebuilt = prebuiltQuizzes.some(q => q.id === record.quizId);
                  const percentage = Math.round((record.score / record.totalQuestions) * 100);
                  
                  return (
                    <div 
                      key={record.id}
                      id={`history-item-${record.id}`}
                      className="border border-slate-100 hover:border-teal-100 rounded-xl p-3.5 bg-slate-50/50 hover:bg-white text-xs space-y-3 transition-all shadow-2xs group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                              isPrebuilt 
                                ? "bg-indigo-50 text-indigo-600 border border-indigo-100" 
                                : "bg-teal-50 text-teal-600 border border-teal-100"
                            }`}>
                              {isPrebuilt ? "វិញ្ញាសាគំរូ" : "AI"}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(record.date).toLocaleString('kh-KH', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-700 leading-snug line-clamp-1">
                            {record.quizTitle}
                          </h4>
                        </div>
                        
                        <div className="text-right">
                          <span className={`text-sm font-bold ${
                            percentage >= 80 ? "text-emerald-600" : percentage >= 50 ? "text-amber-500" : "text-rose-500"
                          }`}>
                            {record.score}/{record.totalQuestions}
                          </span>
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">ពិន្ទុ</p>
                        </div>
                      </div>

                      {/* Score gauge mini-bar */}
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            percentage >= 80 ? "bg-emerald-500" : percentage >= 50 ? "bg-amber-400" : "bg-rose-500"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>ម៉ោង៖ {Math.floor(record.timeTakenSeconds / 60)} នាទី {record.timeTakenSeconds % 60} វិនាទី</span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {matchingQuiz && (
                            <button
                              id={`btn-view-hist-${record.id}`}
                              onClick={() => onViewHistoryItem(record, matchingQuiz)}
                              className="text-teal-600 hover:text-teal-700 font-semibold"
                            >
                              មើលលម្អិត
                            </button>
                          )}
                          <button
                            id={`btn-del-hist-${record.id}`}
                            onClick={() => onDeleteHistoryItem(record.id)}
                            className="text-red-500 hover:text-red-600"
                          >
                            លុប
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
