import React, { useState, useEffect } from "react";
import NumberFlow from "@number-flow/react";
import { Edit2, Calendar, Target, Check, X, Clock } from "lucide-react";
import { ExamSettings } from "../types";
import { motion, AnimatePresence } from "framer-motion";

interface MainCountdownProps {
  settings: ExamSettings;
  onUpdateSettings: (settings: ExamSettings) => void;
}

export default function MainCountdown({ settings, onUpdateSettings }: MainCountdownProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(settings.name);
  const [editDate, setEditDate] = useState(settings.date.split("T")[0]);
  const [editTime, setEditTime] = useState(
    settings.date.includes("T") ? settings.date.split("T")[1].substring(0, 5) : "09:00"
  );
  const [editGrade, setEditGrade] = useState(settings.targetGrade);

  // For countdown values
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOver: false,
  });

  // Calculate time remaining
  useEffect(() => {
    const calculateTime = () => {
      const examTime = new Date(settings.date).getTime();
      const now = new Date().getTime();
      const difference = examTime - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isOver: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, [settings.date]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;

    // Combine date and time to ISO string
    const combinedDate = new Date(`${editDate}T${editTime}:00`);
    onUpdateSettings({
      name: editName,
      date: combinedDate.toISOString(),
      targetGrade: editGrade || "A",
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditName(settings.name);
    setEditDate(settings.date.split("T")[0]);
    setEditTime(settings.date.includes("T") ? settings.date.split("T")[1].substring(0, 5) : "09:00");
    setEditGrade(settings.targetGrade);
    setIsEditing(false);
  };

  // Human-readable date-time
  const formattedExamDate = new Date(settings.date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="w-full bg-[#f5f4f3] rounded-3xl border border-black/10 p-6 md:p-8">
      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.div
            key="display"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            {/* Header: Title and Target Grade */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-black/10 pb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff3828] animate-ping" />
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-black/40">
                    Active Countdown
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tighter uppercase text-black leading-tight">
                  {settings.name}
                </h2>
                <div className="flex items-center gap-2 mt-2 text-[10px] uppercase tracking-[0.1em] font-bold text-black/50">
                  <Calendar className="h-3.5 w-3.5 text-black/30" />
                  <span>{formattedExamDate}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 self-start md:self-auto">
                <div className="bg-white/60 border border-black/5 rounded-2xl px-5 py-2.5 flex items-center gap-3">
                  <Target className="h-4.5 w-4.5 text-[#ff3828]" />
                  <div>
                    <div className="text-[9px] uppercase tracking-wider font-black text-black/40 leading-none">Goal Target</div>
                    <div className="font-black text-black text-base mt-0.5">{settings.targetGrade}</div>
                  </div>
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="p-3 rounded-2xl border border-black/10 bg-white hover:bg-zinc-50 text-black transition-all active:scale-95"
                  title="Edit Exam details"
                  id="edit-exam-btn"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Countdown Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2">
              {/* Days */}
              <div className="flex flex-col items-center justify-center p-6 bg-white/40 border border-black/5 rounded-2xl text-center">
                <span className="font-bebas text-6xl md:text-7xl text-black leading-none tracking-tighter font-black">
                  <NumberFlow value={timeLeft.days} format={{ minimumIntegerDigits: 2 }} />
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-2">Days</span>
              </div>

              {/* Hours */}
              <div className="flex flex-col items-center justify-center p-6 bg-white/40 border border-black/5 rounded-2xl text-center">
                <span className="font-bebas text-6xl md:text-7xl text-black leading-none tracking-tighter font-black">
                  <NumberFlow value={timeLeft.hours} format={{ minimumIntegerDigits: 2 }} />
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-2">Hours</span>
              </div>

              {/* Minutes */}
              <div className="flex flex-col items-center justify-center p-6 bg-white/40 border border-black/5 rounded-2xl text-center">
                <span className="font-bebas text-6xl md:text-7xl text-black leading-none tracking-tighter font-black">
                  <NumberFlow value={timeLeft.minutes} format={{ minimumIntegerDigits: 2 }} />
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-2">Minutes</span>
              </div>

              {/* Seconds */}
              <div className="flex flex-col items-center justify-center p-6 bg-[#ff3828] border border-black/5 rounded-2xl text-center text-white">
                <span className="font-bebas text-6xl md:text-7xl leading-none tracking-tighter font-black text-white">
                  <NumberFlow value={timeLeft.seconds} format={{ minimumIntegerDigits: 2 }} />
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] font-black text-white/80 mt-2">Seconds</span>
              </div>
            </div>

            {timeLeft.isOver && (
              <div className="bg-red-55 bg-[#ff3828] text-white rounded-2xl p-4 text-center text-xs font-bold uppercase tracking-wider border border-black/10">
                🎉 The exam date has arrived! Good luck with your exam!
              </div>
            )}
          </motion.div>
        ) : (
          <motion.form
            key="edit"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onSubmit={handleSave}
            className="flex flex-col gap-5 bg-white border border-black/10 p-6 rounded-2xl"
          >
            <div>
              <span className="text-[9px] uppercase tracking-widest font-black text-[#ff3828] mb-1 block">Customize Target</span>
              <h3 className="text-xl font-black tracking-tighter uppercase text-black">
                Edit Exam Parameters
              </h3>
              <p className="text-xs text-black/50">
                Update details about your upcoming exam to align your countdown.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Exam Name */}
              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-[10px] uppercase tracking-wider font-bold text-black/60">Exam Subject / Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-zinc-50 text-sm font-semibold transition-colors"
                  placeholder="e.g., AP Calculus BC Exam"
                  required
                />
              </div>

              {/* Exam Date */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider font-bold text-black/60">Exam Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-zinc-50 text-sm font-semibold transition-colors"
                    required
                  />
                  <Calendar className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40 pointer-events-none" />
                </div>
              </div>

              {/* Exam Time */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider font-bold text-black/60">Exam Time</label>
                <div className="relative">
                  <input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-zinc-50 text-sm font-semibold transition-colors"
                    required
                  />
                  <Clock className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40 pointer-events-none" />
                </div>
              </div>

              {/* Target Grade */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider font-bold text-black/60">Target Grade / Score</label>
                <input
                  type="text"
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-zinc-50 text-sm font-semibold transition-colors"
                  placeholder="e.g., A+, 5/5, 95%"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2.5 rounded-xl border border-black/10 hover:bg-zinc-50 text-black/60 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 active:scale-95"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white hover:bg-black/90 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 active:scale-95"
              >
                <Check className="h-3.5 w-3.5" />
                Save Target
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
