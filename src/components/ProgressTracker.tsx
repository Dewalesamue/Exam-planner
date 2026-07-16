import React, { useState, useEffect } from "react";
import NumberFlow from "@number-flow/react";
import { useSpring, motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { SyllabusTopic, StudyLog } from "../types";
import { CheckSquare2, Square, Plus, Trash2, Trophy, Clock, Flame, Calendar, Trash } from "lucide-react";

interface ProgressTrackerProps {
  topics: SyllabusTopic[];
  onAddTopic: (name: string) => void;
  onToggleTopic: (id: string) => void;
  onDeleteTopic: (id: string) => void;
  studyLogs: StudyLog[];
  onClearLogs: () => void;
  onDeleteLog?: (id: string) => void;
  onEditLog?: (id: string, name: string, minutes: number) => void;
}

// 1. Scroll-Animated Total Study Minutes (Inspired by AnimatedNumber_002)
const AnimatedMinutesStat = ({ totalMinutes }: { totalMinutes: number }) => {
  const [displayMinutes, setDisplayMinutes] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: false, threshold: 0.1 });

  const springMinutes = useSpring(0, {
    bounce: 0,
    duration: 1200,
  });

  useEffect(() => {
    // Listen to changes
    const unsubscribe = springMinutes.on("change", (value) => {
      setDisplayMinutes(Math.round(value));
    });
    return () => unsubscribe();
  }, [springMinutes]);

  useEffect(() => {
    if (inView) {
      springMinutes.set(totalMinutes);
    } else {
      springMinutes.set(0);
    }
  }, [inView, totalMinutes, springMinutes]);

  return (
    <div
      ref={ref}
      className="flex flex-col items-center justify-center p-5 bg-white border border-black/10 rounded-2xl text-center flex-1 min-w-[140px]"
    >
      <Clock className="h-5 w-5 text-[#ff3828] mb-2" />
      <span className="font-bebas text-5xl text-black tracking-tighter leading-none font-black">
        <NumberFlow value={displayMinutes} suffix=" Min" />
      </span>
      <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-1.5">
        Time Focused
      </span>
    </div>
  );
};

// 2. Scroll-Animated Readiness Percentage (Inspired by AnimatedNumber_004)
const AnimatedReadinessStat = ({ percentage }: { percentage: number }) => {
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: false });

  const springPercentage = useSpring(0, {
    bounce: 0,
    duration: 1000,
  });

  useEffect(() => {
    const unsubscribe = springPercentage.on("change", (value) => {
      setDisplayPercentage(Math.round(value));
    });
    return () => unsubscribe();
  }, [springPercentage]);

  useEffect(() => {
    if (inView) {
      springPercentage.set(percentage);
    } else {
      springPercentage.set(0);
    }
  }, [inView, percentage, springPercentage]);

  return (
    <div
      ref={ref}
      className="flex flex-col items-center justify-center p-5 bg-white border border-black/10 rounded-2xl text-center flex-1 min-w-[140px]"
    >
      <Trophy className="h-5 w-5 text-amber-500 mb-2" />
      <span className="font-bebas text-5xl text-black tracking-tighter leading-none font-black">
        <NumberFlow value={displayPercentage} suffix="%" />
      </span>
      <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-1.5">
        Readiness Score
      </span>
    </div>
  );
};

export default function ProgressTracker({
  topics,
  onAddTopic,
  onToggleTopic,
  onDeleteTopic,
  studyLogs,
  onClearLogs,
  onDeleteLog,
  onEditLog,
}: ProgressTrackerProps) {
  const [newTopicName, setNewTopicName] = useState("");
  const [isAddingTopic, setIsAddingTopic] = useState(false);

  // Editing state for logged activity items
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editLogName, setEditLogName] = useState("");
  const [editLogMinutes, setEditLogMinutes] = useState(0);

  // Calculations
  const completedTopicsCount = topics.filter((t) => t.completed).length;
  const totalTopicsCount = topics.length;
  const readinessPercentage =
    totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0;

  const totalStudyMinutes = studyLogs.reduce((acc, log) => acc + log.durationMinutes, 0);
  const completedSessionsCount = studyLogs.length;

  // Streak Calculation (Sessions completed on consecutive calendar days)
  const calculateStreak = () => {
    if (studyLogs.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();

    // Map all unique calendar dates (as midnight timestamps in local time)
    const sortedMidnights = studyLogs
      .map((log) => {
        const d = new Date(log.timestamp);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      })
      .filter((val, idx, self) => self.indexOf(val) === idx)
      .sort((a, b) => b - a); // descending: newest first

    if (sortedMidnights.length === 0) return 0;

    const newestStudyTime = sortedMidnights[0];
    const daysSinceLastStudy = Math.round((todayTime - newestStudyTime) / (24 * 60 * 60 * 1000));

    // If the last study was more than 1 day ago (i.e. neither today nor yesterday), streak is 0
    if (daysSinceLastStudy > 1) return 0;

    let streak = 1;
    for (let i = 0; i < sortedMidnights.length - 1; i++) {
      const currentDay = sortedMidnights[i];
      const prevDay = sortedMidnights[i + 1];
      const diffDays = Math.round((currentDay - prevDay) / (24 * 60 * 60 * 1000));

      if (diffDays === 1) {
        streak++;
      } else if (diffDays > 1) {
        break; // gap found, streak breaks
      }
    }
    return streak;
  };

  const currentStreak = calculateStreak();

  const handleAddTopicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    onAddTopic(newTopicName.trim());
    setNewTopicName("");
    setIsAddingTopic(false);
  };

  const startEditLog = (log: StudyLog) => {
    setEditingLogId(log.id);
    setEditLogName(log.blockName);
    setEditLogMinutes(log.durationMinutes);
  };

  const handleSaveEditLog = (id: string) => {
    if (!editLogName.trim() || editLogMinutes < 1) return;
    if (onEditLog) {
      onEditLog(id, editLogName.trim(), editLogMinutes);
    }
    setEditingLogId(null);
  };

  // Human readable relative timestamp
  const getRelativeTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
      {/* Topics Checklist Section (LHS) */}
      <div className="bg-[#f5f4f3] rounded-3xl border border-black/10 p-6 shadow-sm flex flex-col gap-5 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-black/5 pb-4">
          <div>
            <h3 className="text-xl font-black tracking-tighter uppercase text-black">Syllabus Topics</h3>
            <p className="text-xs text-black/50">
              Check off subjects to dynamically update your readiness percentage.
            </p>
          </div>

          <button
            onClick={() => setIsAddingTopic(!isAddingTopic)}
            className={`text-[10px] uppercase tracking-wider font-black px-4 py-2 border rounded-xl flex items-center gap-1.5 transition-all active:scale-95 ${
              isAddingTopic
                ? "bg-white border-black/10 text-black/80"
                : "bg-black text-white hover:bg-black/90 border-transparent"
            }`}
            id="toggle-add-topic-btn"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Topic</span>
          </button>
        </div>

        {/* Add topic form */}
        <AnimatePresence>
          {isAddingTopic && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAddTopicSubmit}
              className="overflow-hidden flex gap-2 border-b border-black/10 pb-4"
            >
              <input
                type="text"
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                placeholder="e.g., Chapter 5: Sorting algorithms"
                className="flex-1 px-4 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-white text-sm font-semibold transition-colors"
                required
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#ff3828] text-white hover:bg-opacity-95 text-xs font-black uppercase tracking-wider rounded-xl transition-colors active:scale-95"
              >
                Add
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* List of syllabus topics */}
        <div className="flex-1 overflow-y-auto max-h-[380px] pr-1 flex flex-col gap-2 scrollbar-thin">
          {topics.length === 0 ? (
            <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-black/10 rounded-2xl bg-white/40">
              <p className="text-black/60 text-xs font-black uppercase tracking-wider">No topics added yet</p>
              <p className="text-xs text-black/40 mt-1">Add subjects from your course syllabus to begin.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {topics.map((topic) => (
                <motion.div
                  key={topic.id}
                  layout
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    topic.completed
                      ? "bg-white/45 border-black/5 text-black/40"
                      : "bg-white border-black/10 hover:border-black/25 text-black"
                  }`}
                >
                  <button
                    onClick={() => onToggleTopic(topic.id)}
                    className="flex items-center gap-3 flex-1 text-left select-none"
                  >
                    {topic.completed ? (
                      <CheckSquare2 className="h-5 w-5 text-black shrink-0" />
                    ) : (
                      <Square className="h-5 w-5 text-black/20 shrink-0 hover:text-black/40 transition-colors" />
                    )}
                    <span className={`text-sm font-bold leading-tight ${topic.completed ? "line-through" : ""}`}>
                      {topic.name}
                    </span>
                  </button>

                  <button
                    onClick={() => onDeleteTopic(topic.id)}
                    className="p-1.5 text-black/40 hover:text-[#ff3828] hover:bg-red-50 rounded-lg transition-colors active:scale-95 ml-2"
                    title="Delete topic"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Metrics, Streak & Logs Section (RHS) */}
      <div className="flex flex-col gap-6 lg:col-span-5 h-full justify-between">
        {/* Animated Metrics Dashboard */}
        <div className="bg-[#f5f4f3] rounded-3xl border border-black/10 p-6 shadow-sm flex flex-col gap-4">
          <div className="border-b border-black/5 pb-2">
            <h3 className="text-xl font-black tracking-tighter uppercase text-black">Your Stats</h3>
            <p className="text-[11px] text-black/40">View performance metrics (uses dynamic entry scrolls).</p>
          </div>

          {/* Stat Row 1 */}
          <div className="grid grid-cols-2 gap-3">
            {/* Scroll Animated Minutes studied */}
            <AnimatedMinutesStat totalMinutes={totalStudyMinutes} />

            {/* Scroll Animated Readiness score */}
            <AnimatedReadinessStat percentage={readinessPercentage} />
          </div>

          {/* Stat Row 2 */}
          <div className="grid grid-cols-2 gap-3">
            {/* Completed sessions count */}
            <div className="flex flex-col items-center justify-center p-5 bg-white border border-black/10 rounded-2xl text-center">
              <CheckSquare2 className="h-5 w-5 text-black/45 mb-2" />
              <span className="font-bebas text-5xl text-black tracking-tighter leading-none font-black">
                <NumberFlow value={completedSessionsCount} suffix=" Sessions" />
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-1.5">
                Completed Blocks
              </span>
            </div>

            {/* Streak count */}
            <div className="flex flex-col items-center justify-center p-5 bg-white border border-black/10 rounded-2xl text-center">
              <Flame className={`h-5 w-5 mb-2 ${currentStreak > 0 ? "text-[#ff3828] animate-bounce" : "text-black/25"}`} />
              <span className="font-bebas text-5xl text-black tracking-tighter leading-none font-black">
                <NumberFlow value={currentStreak} suffix={currentStreak === 1 ? " Day" : " Days"} />
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-1.5">
                Study Streak
              </span>
            </div>
          </div>
        </div>

        {/* History Log Panel */}
        <div className="bg-[#f5f4f3] rounded-3xl border border-black/10 p-6 shadow-sm flex flex-col gap-4 flex-1">
          <div className="flex items-center justify-between border-b border-black/5 pb-2">
            <div>
              <h3 className="text-xl font-black tracking-tighter uppercase text-black">Activity</h3>
              <p className="text-[11px] text-black/40">Historical log of study milestones.</p>
            </div>

            {studyLogs.length > 0 && (
              <button
                onClick={onClearLogs}
                className="text-[9px] uppercase tracking-wider font-black text-black/40 hover:text-red-600 flex items-center gap-1 hover:bg-red-55 hover:text-white hover:bg-[#ff3828] px-2.5 py-1 rounded-lg transition-colors border border-black/10 bg-white"
                title="Clear all history"
                id="clear-logs-btn"
              >
                <Trash className="h-3 w-3" />
                Clear Logs
              </button>
            )}
          </div>

          <div className="overflow-y-auto max-h-[170px] pr-1 flex flex-col gap-2 scrollbar-thin flex-1">
            {studyLogs.length === 0 ? (
              <div className="h-full min-h-[100px] flex flex-col items-center justify-center text-center p-4 border border-black/10 rounded-2xl bg-white/40 text-black/40">
                <span className="text-xs font-medium">No activity logged yet. Complete a study block!</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <AnimatePresence initial={false}>
                  {studyLogs
                    .slice()
                    .reverse()
                    .map((log) => {
                      const isEditing = editingLogId === log.id;

                      if (isEditing) {
                        return (
                          <motion.div
                            key={log.id}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex flex-col gap-2 p-3 bg-white rounded-xl border border-black overflow-hidden"
                          >
                            <div className="flex flex-col gap-1">
                              <label className="text-[8px] uppercase tracking-wider font-bold text-black/40">Activity Name</label>
                              <input
                                type="text"
                                value={editLogName}
                                onChange={(e) => setEditLogName(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-black/10 rounded-lg text-xs font-semibold focus:outline-none focus:border-black"
                              />
                            </div>
                            <div className="flex gap-2">
                              <div className="flex-1 flex flex-col gap-1">
                                <label className="text-[8px] uppercase tracking-wider font-bold text-black/40">Minutes</label>
                                <input
                                  type="number"
                                  min="1"
                                  value={editLogMinutes}
                                  onChange={(e) => setEditLogMinutes(Math.max(1, parseInt(e.target.value) || 0))}
                                  className="w-full px-2.5 py-1.5 border border-black/10 rounded-lg text-xs font-bold text-center focus:outline-none focus:border-black"
                                />
                              </div>
                              <div className="flex items-end gap-1">
                                <button
                                  onClick={() => handleSaveEditLog(log.id)}
                                  className="px-3 py-1.5 bg-black text-white hover:bg-black/90 text-[10px] uppercase tracking-wider font-black rounded-lg active:scale-95 transition-all"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingLogId(null)}
                                  className="px-2 py-1.5 border border-black/10 hover:bg-zinc-50 text-[10px] uppercase tracking-wider font-black rounded-lg text-black/60 active:scale-95 transition-all"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      }

                      return (
                        <motion.div
                          key={log.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className="group relative flex items-center justify-between p-3.5 bg-white rounded-xl border border-black/10 hover:border-black/20 transition-all"
                        >
                          <div className="flex flex-col gap-0.5 max-w-[60%]">
                            <span className="text-xs font-black tracking-tight text-black line-clamp-1">
                              {log.blockName}
                            </span>
                            <span className="text-[9px] uppercase tracking-wider font-bold text-black/40 flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-black/30" />
                              <span>{getRelativeTime(log.timestamp)}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase tracking-wider font-black text-black bg-black/5 border border-black/5 rounded-full px-2.5 py-1 text-right shrink-0">
                              +{log.durationMinutes} min
                            </span>
                            
                            {/* Hover Action Buttons for edit & delete */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                              <button
                                onClick={() => startEditLog(log)}
                                className="p-1.5 text-black/40 hover:text-black hover:bg-zinc-100 rounded-lg transition-all active:scale-90"
                                title="Edit logged entry"
                              >
                                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 20h9"></path>
                                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                </svg>
                              </button>
                              <button
                                onClick={() => onDeleteLog && onDeleteLog(log.id)}
                                className="p-1.5 text-black/40 hover:text-[#ff3828] hover:bg-red-50 rounded-lg transition-all active:scale-90"
                                title="Delete logged entry"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
