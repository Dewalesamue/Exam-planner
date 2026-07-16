import React, { useState, useEffect } from "react";
import { ExamSettings, StudyBlock, SyllabusTopic, StudyLog } from "./types";
import {
  DEFAULT_EXAM_SETTINGS,
  DEFAULT_STUDY_BLOCKS,
  DEFAULT_SYLLABUS_TOPICS,
  DEFAULT_STUDY_LOGS,
} from "./data/defaultData";
import MainCountdown from "./components/MainCountdown";
import StudyBlocks from "./components/StudyBlocks";
import FocusTimer from "./components/FocusTimer";
import ProgressTracker from "./components/ProgressTracker";
import { Sparkles, AlertCircle, BookOpen, Clock, Activity, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  // State Initialization with local storage retrieval and automatic FUTA migration
  const [examSettings, setExamSettings] = useState<ExamSettings>(() => {
    try {
      const migrated = localStorage.getItem("futa_clean_v3");
      if (!migrated) {
        localStorage.setItem("futa_clean_v3", "true");
        localStorage.setItem("exam_settings", JSON.stringify(DEFAULT_EXAM_SETTINGS));
        localStorage.setItem("study_blocks", JSON.stringify(DEFAULT_STUDY_BLOCKS));
        localStorage.setItem("syllabus_topics", JSON.stringify(DEFAULT_SYLLABUS_TOPICS));
        localStorage.setItem("study_logs", JSON.stringify(DEFAULT_STUDY_LOGS));
        return DEFAULT_EXAM_SETTINGS;
      }
      const saved = localStorage.getItem("exam_settings");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name === "FUTA First Semester Examinations") {
          parsed.name = "FUTA Examinations";
          localStorage.setItem("exam_settings", JSON.stringify(parsed));
        }
        return parsed;
      }
      return DEFAULT_EXAM_SETTINGS;
    } catch (e) {
      return DEFAULT_EXAM_SETTINGS;
    }
  });

  const [studyBlocks, setStudyBlocks] = useState<StudyBlock[]>(() => {
    try {
      const migrated = localStorage.getItem("futa_clean_v3");
      if (!migrated) {
        return DEFAULT_STUDY_BLOCKS;
      }
      const saved = localStorage.getItem("study_blocks");
      return saved ? JSON.parse(saved) : DEFAULT_STUDY_BLOCKS;
    } catch (e) {
      return DEFAULT_STUDY_BLOCKS;
    }
  });

  const [syllabusTopics, setSyllabusTopics] = useState<SyllabusTopic[]>(() => {
    try {
      const migrated = localStorage.getItem("futa_clean_v3");
      if (!migrated) {
        return DEFAULT_SYLLABUS_TOPICS;
      }
      const saved = localStorage.getItem("syllabus_topics");
      return saved ? JSON.parse(saved) : DEFAULT_SYLLABUS_TOPICS;
    } catch (e) {
      return DEFAULT_SYLLABUS_TOPICS;
    }
  });

  const [studyLogs, setStudyLogs] = useState<StudyLog[]>(() => {
    try {
      const migrated = localStorage.getItem("futa_clean_v3");
      if (!migrated) {
        return DEFAULT_STUDY_LOGS;
      }
      const saved = localStorage.getItem("study_logs");
      return saved ? JSON.parse(saved) : DEFAULT_STUDY_LOGS;
    } catch (e) {
      return DEFAULT_STUDY_LOGS;
    }
  });

  const [activeTimerBlock, setActiveTimerBlock] = useState<StudyBlock | null>(null);

  const [dailyGoal, setDailyGoal] = useState(() => {
    try {
      const saved = localStorage.getItem("daily_study_goal");
      return saved ? Number(saved) : 60;
    } catch {
      return 60;
    }
  });

  const [hasSaidAmen, setHasSaidAmen] = useState(() => {
    try {
      return sessionStorage.getItem("futa_said_amen") === "true";
    } catch {
      return false;
    }
  });

  const handleSayAmen = () => {
    try {
      sessionStorage.setItem("futa_said_amen", "true");
    } catch {}
    setHasSaidAmen(true);
  };

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem("exam_settings", JSON.stringify(examSettings));
  }, [examSettings]);

  useEffect(() => {
    localStorage.setItem("daily_study_goal", dailyGoal.toString());
  }, [dailyGoal]);

  useEffect(() => {
    localStorage.setItem("study_blocks", JSON.stringify(studyBlocks));
  }, [studyBlocks]);

  useEffect(() => {
    localStorage.setItem("syllabus_topics", JSON.stringify(syllabusTopics));
  }, [syllabusTopics]);

  useEffect(() => {
    localStorage.setItem("study_logs", JSON.stringify(studyLogs));
  }, [studyLogs]);

  // Handlers for Exam Settings
  const handleUpdateExamSettings = (newSettings: ExamSettings) => {
    setExamSettings(newSettings);
  };

  // Handlers for Study Blocks
  const handleAddStudyBlock = (name: string, duration: number, color: string) => {
    const newBlock: StudyBlock = {
      id: `block-${Date.now()}`,
      name,
      duration,
      color,
      isCompleted: false,
    };
    setStudyBlocks((prev) => [...prev, newBlock]);
  };

  const handleDeleteStudyBlock = (id: string) => {
    setStudyBlocks((prev) => prev.filter((b) => b.id !== id));
    if (activeTimerBlock?.id === id) {
      setActiveTimerBlock(null);
    }
  };

  const handleToggleBlockComplete = (id: string) => {
    let blockToLog: StudyBlock | undefined;
    let becameIncomplete = false;

    setStudyBlocks((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const nextCompleted = !b.isCompleted;
          if (nextCompleted) {
            blockToLog = b;
          } else {
            becameIncomplete = true;
          }
          return { ...b, isCompleted: nextCompleted };
        }
        return b;
      })
    );

    if (blockToLog) {
      // Append Log Entry for manually completed study block
      const newLog: StudyLog = {
        id: `log-${Date.now()}`,
        blockName: `Study Block: ${blockToLog.name}`,
        durationMinutes: blockToLog.duration,
        timestamp: new Date().toISOString(),
        blockId: id,
      };
      setStudyLogs((prev) => [...prev, newLog]);
    } else if (becameIncomplete) {
      // Remove any log corresponding to this block
      setStudyLogs((prev) => prev.filter((log) => log.blockId !== id));
    }

    if (activeTimerBlock?.id === id) {
      setActiveTimerBlock(null);
    }
  };

  const handleSelectBlockForTimer = (block: StudyBlock) => {
    setActiveTimerBlock(block);
  };

  const handleResetBlockSelection = () => {
    setActiveTimerBlock(null);
  };

  // Handlers for Focus Timer
  const handleTimerComplete = (blockName: string, durationMinutes: number) => {
    // 1. Append Log Entry
    const newLog: StudyLog = {
      id: `log-${Date.now()}`,
      blockName: activeTimerBlock ? `Study Block: ${activeTimerBlock.name}` : blockName,
      durationMinutes,
      timestamp: new Date().toISOString(),
      blockId: activeTimerBlock?.id,
    };
    setStudyLogs((prev) => [...prev, newLog]);

    // 2. Auto Complete block
    if (activeTimerBlock) {
      setStudyBlocks((prev) =>
        prev.map((b) => (b.id === activeTimerBlock.id ? { ...b, isCompleted: true } : b))
      );
      setActiveTimerBlock(null);
    }
  };

  // Handlers for Syllabus Topics
  const handleAddSyllabusTopic = (name: string) => {
    const newTopic: SyllabusTopic = {
      id: `topic-${Date.now()}`,
      name,
      completed: false,
    };
    setSyllabusTopics((prev) => [...prev, newTopic]);
  };

  const handleToggleSyllabusTopic = (id: string) => {
    setSyllabusTopics((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteSyllabusTopic = (id: string) => {
    setSyllabusTopics((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear your entire study focus history? This will reset all focused minutes.")) {
      setStudyLogs([]);
    }
  };

  const handleDeleteStudyLog = (id: string) => {
    setStudyLogs((prev) => prev.filter((log) => log.id !== id));
  };

  const handleEditStudyLog = (id: string, updatedName: string, updatedMinutes: number) => {
    setStudyLogs((prev) =>
      prev.map((log) =>
        log.id === id
          ? { ...log, blockName: updatedName, durationMinutes: updatedMinutes }
          : log
      )
    );
  };

  const todayFocusedMinutes = studyLogs
    .filter((log) => {
      try {
        const logDate = new Date(log.timestamp);
        const today = new Date();
        return (
          logDate.getDate() === today.getDate() &&
          logDate.getMonth() === today.getMonth() &&
          logDate.getFullYear() === today.getFullYear()
        );
      } catch {
        return false;
      }
    })
    .reduce((acc, l) => acc + l.durationMinutes, 0);

  return (
    <>
      <AnimatePresence>
        {!hasSaidAmen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="bg-white border-2 border-black rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-[0_15px_60px_rgba(0,0,0,0.45)] relative overflow-hidden"
            >
              {/* Decorative top accent line */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-[#ff3828]" />
              
              <div className="text-center flex flex-col items-center">
                <span className="text-[9px] uppercase tracking-[0.25em] font-black text-[#ff3828] mt-2">
                  Divine Guidance & Academic Success
                </span>
                <h2 className="text-xl font-black tracking-tight text-black mt-1.5 mb-4 uppercase">
                  FUTA Exam Prayer
                </h2>
                
                <div className="border-t border-b border-black/10 py-5 my-1 text-zinc-700 text-xs md:text-sm font-semibold leading-relaxed italic text-center max-h-[320px] overflow-y-auto pr-1">
                  "Heavenly Father, Giver of wisdom, understanding, and an excellent mind. As I prepare for the upcoming FUTA Examinations, I lay my studies before You.
                  <br /><br />
                  Grant me clarity of thought, exceptional retentive memory, and absolute focus during my study hours. Calm all anxiety or fear, and replace it with Your peace that passes all understanding.
                  <br /><br />
                  Let Your Grace make up for all my limitations. Help me to manage my time wisely, study diligently, and answer every question with deep accuracy and excellence on exam day.
                  <br /><br />
                  I declare that failure is not my portion, but excellent grades, a clean conscience, and breakthrough performance. For in You I put my trust. Amen."
                </div>

                <p className="text-[9px] uppercase tracking-wider font-bold text-black/40 mt-3.5 mb-5">
                  May God crown your study efforts with outstanding success!
                </p>

                <button
                  onClick={handleSayAmen}
                  className="w-full py-3.5 bg-black text-white hover:bg-[#ff3828] hover:text-white transition-all duration-300 font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl shadow-md active:scale-95 cursor-pointer"
                >
                  Amen 🙏
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#f5f4f3] text-black font-sans pb-16 antialiased selection:bg-[#ff3828] selection:text-white">
        {/* Visual Workspace Utility Bar */}
      <header className="border-b border-black/10 bg-[#f5f4f3]/85 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] uppercase tracking-[0.2em] font-black text-[#ff3828]">
                  FUTA Prep Engine
                </span>
                <span className="h-1 w-1 rounded-full bg-black/30" />
                <span className="text-[9px] uppercase tracking-[0.15em] font-bold text-black/50">F.U.T. Akure</span>
              </div>
              <h1 className="text-xl font-black tracking-tighter uppercase text-black leading-none mt-0.5">
                FUTA Countdown & Planner
              </h1>
            </div>
          </div>

          {/* Quick Stats Summary badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setHasSaidAmen(false)}
              className="bg-white hover:bg-black/5 text-black border border-black/10 px-3 py-2 rounded-xl flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-black shadow-xs transition-all active:scale-95 cursor-pointer"
              title="Read the FUTA Exam Prayer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ff3828] animate-pulse" />
              <span>Exam Prayer</span>
            </button>

            <div className="bg-white px-4 py-2 rounded-xl border border-black/10 flex items-center gap-2 text-[10px] uppercase tracking-wider font-black text-black shadow-xs">
              <BookOpen className="h-3.5 w-3.5 text-black/40" />
              <span>Syllabus:</span>
              <span className="text-[#ff3828]">
                {syllabusTopics.filter((t) => t.completed).length}/{syllabusTopics.length} done
              </span>
            </div>

            <div 
              className={`border border-black/10 px-3.5 py-1.5 rounded-xl flex items-center gap-2.5 text-[10px] uppercase tracking-wider font-black shadow-xs transition-all duration-300 ${
                todayFocusedMinutes >= dailyGoal 
                  ? "bg-[#10b981] text-white animate-bounce-subtle" 
                  : "bg-[#ff3828] text-white"
              }`}
              title={`Today's focus: ${todayFocusedMinutes}m / Goal: ${dailyGoal}m (Total: ${studyLogs.reduce((acc, l) => acc + l.durationMinutes, 0)} mins)`}
            >
              <Clock className="h-3.5 w-3.5 animate-pulse text-white/80" />
              <div className="flex flex-col items-start leading-tight">
                <span className="text-[7.5px] opacity-75">Today's Focus:</span>
                <span>{todayFocusedMinutes}/{dailyGoal}m</span>
              </div>
              <div className="flex items-center border-l border-white/20 pl-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const newGoal = prompt("Set Daily Study Goal (minutes):", dailyGoal.toString());
                    if (newGoal && !isNaN(Number(newGoal)) && Number(newGoal) > 0) {
                      setDailyGoal(Number(newGoal));
                    }
                  }}
                  className="hover:bg-white/25 px-1 py-0.5 rounded text-[7.5px] font-black cursor-pointer text-white/90 uppercase tracking-widest"
                  title="Click to edit daily goal"
                >
                  Goal
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="max-w-6xl mx-auto px-4 mt-6 md:mt-8 flex flex-col gap-6 md:gap-8">
        
        {/* Step 1: Active Exam Target Countdown */}
        <section id="exam-countdown-section">
          <MainCountdown
            settings={examSettings}
            onUpdateSettings={handleUpdateExamSettings}
          />
        </section>

        {/* Step 2: Study Scheduler & Interactive Focus Session Timer */}
        <section id="study-focus-section" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Customizable Blocks Scheduler */}
          <div className="h-full">
            <StudyBlocks
              blocks={studyBlocks}
              onAddBlock={handleAddStudyBlock}
              onDeleteBlock={handleDeleteStudyBlock}
              onToggleBlockComplete={handleToggleBlockComplete}
              onSelectBlockForTimer={handleSelectBlockForTimer}
              activeTimerBlockId={activeTimerBlock?.id}
            />
          </div>

          {/* Live Focus Timer Area */}
          <div className="h-full">
            <FocusTimer
              activeBlock={activeTimerBlock}
              onTimerComplete={handleTimerComplete}
              onResetBlockSelection={handleResetBlockSelection}
            />
          </div>
        </section>

        {/* Step 3: Progress Analytics & Course Syllabus checklist */}
        <section id="progress-tracking-section" className="w-full">
          <ProgressTracker
            topics={syllabusTopics}
            onAddTopic={handleAddSyllabusTopic}
            onToggleTopic={handleToggleSyllabusTopic}
            onDeleteTopic={handleDeleteSyllabusTopic}
            studyLogs={studyLogs}
            onClearLogs={handleClearLogs}
            onDeleteLog={handleDeleteStudyLog}
            onEditLog={handleEditStudyLog}
          />
        </section>

      </main>

      {/* Aesthetic Workspace Footer */}
      <footer className="max-w-6xl mx-auto px-4 mt-16 pt-8 border-t border-black/10 text-center flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[10px] uppercase tracking-[0.15em] font-black text-black/40">
        <div className="flex items-center justify-center sm:justify-start gap-1">
          <span>Active Target:</span>
          <span className="text-[#ff3828]">{examSettings.name}</span>
        </div>
        <div className="flex items-center justify-center gap-1">
          <span>Built for premium study execution with Number Flow</span>
        </div>
      </footer>
    </div>
    </>
  );
}
