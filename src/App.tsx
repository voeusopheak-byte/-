/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import ActiveQuiz from "./components/ActiveQuiz";
import ReviewQuiz from "./components/ReviewQuiz";
import { Quiz, QuizHistory } from "./types";
import { 
  GraduationCap, 
  Trophy, 
  HelpCircle, 
  GraduationCap as LogoIcon,
  ShieldCheck,
  Lock,
  LogOut,
  Users,
  Settings,
  X,
  AlertCircle,
  Share2,
  ExternalLink
} from "lucide-react";

export default function App() {
  const [quizState, setQuizState] = useState<"dashboard" | "active" | "review">("dashboard");
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [activeHistoryRecord, setActiveHistoryRecord] = useState<QuizHistory | null>(null);
  
  // Administrator view state
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      const savedAdmin = localStorage.getItem("mcq_exam_is_admin");
      return savedAdmin === "true";
    } catch {
      return false;
    }
  });

  // Modal authentication States
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  // Sharing states
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  // Load initial history from localStorage
  const [history, setHistory] = useState<QuizHistory[]>(() => {
    try {
      const saved = localStorage.getItem("mcq_exam_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Keep localStorage synchronized with history state changes
  useEffect(() => {
    try {
      localStorage.setItem("mcq_exam_history", JSON.stringify(history));
    } catch (e) {
      console.error("Failed to write history status to localStorage", e);
    }
  }, [history]);

  // Keep localStorage synchronized with isAdmin state
  useEffect(() => {
    try {
      localStorage.setItem("mcq_exam_is_admin", String(isAdmin));
    } catch (e) {
      console.error("Failed to write admin status to localStorage", e);
    }
  }, [isAdmin]);

  const handleStartQuiz = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    setQuizState("active");
  };

  const handleQuizSubmit = (answers: Record<number, number>, timeTakenSeconds: number) => {
    if (!currentQuiz) return;

    // Calculate accuracy score
    let score = 0;
    currentQuiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctOptionIndex) {
        score++;
      }
    });

    const newRecord: QuizHistory = {
      id: "record-" + Date.now(),
      quizId: currentQuiz.id,
      quizTitle: currentQuiz.title,
      subject: currentQuiz.subject,
      score,
      totalQuestions: currentQuiz.questions.length,
      timeTakenSeconds,
      date: new Date().toISOString(),
      answers,
    };

    setHistory((prev) => [newRecord, ...prev]);
    setActiveHistoryRecord(newRecord);
    setQuizState("review");
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    if (confirm("តើអ្នកពិតជាចង់លុបប្រវត្តិនៃការអនុវត្តទាំងអស់មែនទេ?")) {
      setHistory([]);
    }
  };

  const handleViewHistoryItem = (historyItem: QuizHistory, quiz: Quiz) => {
    // If the review item is missing questions (e.g. dynamic AI), we can reconstruct them from history
    const quizToReview = { ...quiz };
    
    // In case we want to view a dynamic AI generated history where the active quiz content isn't in prebuilt list
    if (!quiz.questions || quiz.questions.length === 0) {
      // Create safe placeholders so the feedback page renders smoothly
      const reconstructedQuestions = Array.from({ length: historyItem.totalQuestions }).map((_, i) => ({
        questionText: `សំណួរទី ${i + 1} (ប្រធានបទ៖ ${historyItem.subject})`,
        options: ["ជម្រើសទី A", "ជម្រើសទី B", "ជម្រើសទី C", "ជម្រើសទី D"],
        correctOptionIndex: historyItem.answers[i] ?? 0,
        explanation: "វិញ្ញាសាដែលបានបង្កើតដោយ AI នេះរក្សាទុកតែពិន្ទុប៉ុណ្ណោះ។ សុំទោសចំពោះការមិនអាចបង្ហាញសំណួរដើមពេញលេញឡើងវិញបាន។"
      }));
      quizToReview.questions = reconstructedQuestions;
    }

    setCurrentQuiz(quizToReview);
    setActiveHistoryRecord(historyItem);
    setQuizState("review");
  };

  const handleRetryQuiz = () => {
    if (currentQuiz) {
      // Re-trigger the active quiz phase
      setQuizState("active");
    }
  };

  const handleBackToDashboard = () => {
    setQuizState("dashboard");
    setCurrentQuiz(null);
    setActiveHistoryRecord(null);
  };

  // Auth Handler
  const handleAdminVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const pin = adminPin.trim().toLowerCase();
    if (pin === "sopheak" || pin === "1234") {
      setIsAdmin(true);
      setShowAdminModal(false);
      setAdminPin("");
      setPinError(null);
    } else {
      setPinError("លេខកូដសម្ងាត់អ្នកគ្រប់គ្រងមិនត្រឹមត្រូវទេ! (គន្លឹះ៖ sopheak)");
    }
  };

  const handleAdminLogout = () => {
    if (confirm("តើអ្នកចង់ចាកចេញពីគណនីអ្នកគ្រប់គ្រង (Admin Mode) មែនទេ?")) {
      setIsAdmin(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between">
      {/* Top Professional Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-3xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <div 
            onClick={handleBackToDashboard}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm shadow-teal-600/30 group-hover:scale-105 transition-transform">
              <LogoIcon className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="font-bold text-slate-800 tracking-tight text-sm sm:text-base block">
                MCQ Exam Practice
              </span>
              <span className="text-[10px] text-teal-600 font-semibold uppercase tracking-wider block -mt-1">
                ប្រព័ន្ធវាស់ស្ទង់សមត្ថភាព
              </span>
            </div>
          </div>

          {/* Right Action Menu Area */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            
            {/* W3Profile Sharing Button */}
            <button
              id="btn-w3profile-share"
              onClick={() => {
                setShowShareModal(true);
              }}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-50 to-teal-50 hover:from-sky-100 hover:to-teal-100 text-sky-700 hover:text-sky-800 text-xs font-semibold py-1.5 px-3 sm:px-3.5 rounded-xl border border-sky-100 transition-all cursor-pointer shadow-3xs"
              title="ចែករំលែកលទ្ធផលទៅកាន់សិស្សតាម W3Profile"
            >
              <Share2 className="w-3.5 h-3.5 text-sky-500" />
              <span>ចែករំលែកទៅសិស្ស</span>
            </button>

            {/* Admin control buttons */}
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 py-1.5 px-3 rounded-full text-[10px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin Mode
                </span>
                <button
                  id="btn-admin-logout"
                  onClick={handleAdminLogout}
                  className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold py-1.5 px-3 rounded-xl border border-rose-200 transition-all cursor-pointer"
                  title="ចាកចេញពី Admin"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">ចាកចេញ</span>
                </button>
              </div>
            ) : (
              <button
                id="btn-admin-trigger"
                onClick={() => {
                  setPinError(null);
                  setAdminPin("");
                  setShowAdminModal(true);
                }}
                className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold py-1.5 px-3 sm:px-3.5 rounded-xl border border-slate-200 transition-all cursor-pointer shadow-3xs"
              >
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>គ្រប់គ្រងប្រព័ន្ធ (Admin)</span>
              </button>
            )}

            <div className="h-6 w-px bg-slate-200" />

            {/* User profile avatar badge */}
            <div className="flex items-center gap-2.5">
              <div className="text-right hidden sm:block">
                <span className="text-xs font-semibold text-slate-700 block">vouesopheak@gmail.com</span>
                <span className="text-[9px] font-bold text-teal-600 uppercase">
                  {isAdmin ? "អ្នកគ្រប់គ្រង" : "គណនីសិក្សា"}
                </span>
              </div>
              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold font-mono shadow-3xs">
                {isAdmin ? "AD" : "VS"}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Admin Mode Warning Banner across dashboard */}
      {isAdmin && quizState === "dashboard" && (
        <div className="bg-gradient-to-r from-teal-800 to-emerald-800 text-white text-xs py-2.5 px-4 text-center font-medium shadow-inner flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-300" />
          <span>លោកអ្នកកំពុងស្ថិតក្នុងគណនី <b>អ្នកគ្រប់គ្រងប្រព័ន្ធ (Admin Mode)</b>។ លោកអ្នកមានសិទ្ធិប្រើប្រាស់មុខងារបង្កើតវិញ្ញាសាថ្មីៗពី AI បាន។</span>
        </div>
      )}

      {/* Main Content Router */}
      <main className="flex-1 py-8">
        {quizState === "dashboard" && (
          <Dashboard
            onStartQuiz={handleStartQuiz}
            history={history}
            onClearHistory={handleClearHistory}
            onDeleteHistoryItem={handleDeleteHistoryItem}
            onViewHistoryItem={handleViewHistoryItem}
            isAdmin={isAdmin}
          />
        )}

        {quizState === "active" && currentQuiz && (
          <ActiveQuiz
            quiz={currentQuiz}
            onCancel={handleBackToDashboard}
            onSubmit={handleQuizSubmit}
          />
        )}

        {quizState === "review" && currentQuiz && activeHistoryRecord && (
          <ReviewQuiz
            quiz={currentQuiz}
            historyRecord={activeHistoryRecord}
            onRetry={handleRetryQuiz}
            onBackToDashboard={handleBackToDashboard}
          />
        )}
      </main>

      {/* Admin Verification Modal Pop-up */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-6 relative overflow-hidden">
            <button
              id="btn-close-admin-modal"
              onClick={() => setShowAdminModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 p-1.5 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 mt-2">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 mx-auto border border-teal-100 shadow-3xs">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">ផ្ទៀងផ្ទាត់សិទ្ធិជាវាគ្មិន</h3>
              <p className="text-xs text-slate-400">សូមបញ្ចូលលេខកូដសម្ងាត់អ្នកគ្រប់គ្រងដើម្បីបន្តគ្រប់គ្រងប្រព័ន្ធ</p>
            </div>

            {pinError && (
              <div className="flex gap-2 bg-red-50 text-red-700 p-3.5 rounded-2xl text-[11px] border border-red-100 leading-relaxed items-center">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-500" />
                <span>{pinError}</span>
              </div>
            )}

            <form onSubmit={handleAdminVerify} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">លេខកូដសម្ងាត់ (PIN)</label>
                <input
                  id="admin-pin-input"
                  type="password"
                  placeholder="Password/PIN..."
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  className="w-full border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-2xl px-4 py-3 text-sm text-center font-mono tracking-widest shadow-2xs"
                  autoFocus
                />
                <span className="text-[10px] text-slate-400 block text-center">គន្លឹះដើម្បីសាកល្បង៖ <b>sopheak</b></span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  id="btn-admin-cancel"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 text-center py-2.5 border border-slate-100 text-slate-500 hover:bg-slate-50 rounded-2xl text-xs font-bold cursor-pointer transition-colors"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  id="btn-admin-submit"
                  className="flex-1 text-center py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl text-xs font-bold shadow-md cursor-pointer transition-colors"
                >
                  ផ្ទៀងផ្ទាត់
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Share & W3Profile Portal Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 space-y-6 relative overflow-hidden">
            <button
              id="btn-close-share-modal"
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 p-1.5 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 mt-2">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 mx-auto border border-sky-100 shadow-3xs">
                <Share2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">ចែករំលែកវិញ្ញាសាទៅកាន់សិស្ស</h3>
              <p className="text-xs text-slate-500">ភ្ជាប់ជាមួយ W3Profile ដើម្បីផ្សព្វផ្សាយ និងផ្ដល់ភាពងាយស្រួលដល់សិស្សានុសិស្សក្នុងការប្រឡង</p>
            </div>

            {/* Sharing Steps Guides */}
            <div className="bg-slate-50/50 p-4 sm:p-5 rounded-2xl border border-slate-100 space-y-3.5 text-xs text-slate-600">
              <p className="font-bold text-slate-700 text-center uppercase tracking-wider text-[10px]">របៀបចែករំលែកសាមញ្ញចំនួន ៣ ជំហាន៖</p>
              
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">១</span>
                <p><b>ចម្លងតំណភ្ជាប់ប្រព័ន្ធ MCQ របស់លោកគ្រូ អ្នកគ្រូ៖</b> ដោយចុចលើប៊ូតុងចម្លងខាងក្រោម។</p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">២</span>
                <p><b>បើកដំណើរការលើ W3Profile៖</b> បញ្ចូលតំណភ្ជាប់ MCQ នេះទៅក្នុងគណនី W3Profile (ជាប៊ូតុង ឬតំណភ្ជាប់ផ្ទាល់ខ្លួន) ដើម្បីឱ្យសិស្សមើលលម្អិត។</p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">៣</span>
                <p><b>សិស្សចូលរួម៖</b> ចុច Link ពី W3Profile របស់លោកគ្រូអ្នកគ្រូ ដើម្បីចាប់ផ្ដើមធ្វើតេស្តវាស់ស្ទង់សមត្ថភាពភ្លាមៗ!</p>
              </div>
            </div>

            {/* Link Copy Widget Area */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">តំណភ្ជាប់វិញ្ញាសា (Exam Link)</label>
              <div className="flex gap-2">
                <input
                  id="share-url-input"
                  type="text"
                  readOnly
                  value="https://ais-pre-fekygdu4fkzetdd3jhucsc-252349555062.asia-east1.run.app"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-500 overflow-ellipsis"
                />
                <button
                  id="btn-copy-link"
                  onClick={() => {
                    navigator.clipboard.writeText("https://ais-pre-fekygdu4fkzetdd3jhucsc-252349555062.asia-east1.run.app");
                    setShareToast(true);
                    setTimeout(() => setShareToast(false), 2000);
                  }}
                  className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-3xs"
                >
                  {shareToast ? "បានចម្លង!" : "ចម្លង Link"}
                </button>
              </div>
            </div>

            {/* Actions Area */}
            <div className="pt-2 flex flex-col gap-3">
              <a
                href="https://www.w3profile.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white text-center text-xs font-bold py-3.5 px-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>បើកទៅកាន់ W3Profile រួចចែករំលែក</span>
              </a>
              
              <button
                type="button"
                id="btn-close-share"
                onClick={() => setShowShareModal(false)}
                className="w-full text-center py-2.5 text-slate-400 hover:text-slate-600 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                បិទផ្ទាំងនេះវិញ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Humble Footer area */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        <p>© ២០២៦ កម្មវិធីគំរូនៃប្រព័ន្ធ MCQ Exam Practice។ រៀបចំដើម្បីគាំទ្រដល់ការប្រឡងសញ្ញាបត្រ និងការវាស់ស្ទង់ជំនាញទូទៅ។</p>
      </footer>
    </div>
  );
}

