import React, { useEffect, useState, useRef } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Award, Coffee, BookOpen, Volume2, VolumeX } from "lucide-react";
import { StudyBlock } from "../types";

interface FocusTimerProps {
  activeBlock: StudyBlock | null;
  onTimerComplete: (blockName: string, durationMinutes: number) => void;
  onResetBlockSelection: () => void;
}

export default function FocusTimer({
  activeBlock,
  onTimerComplete,
  onResetBlockSelection,
}: FocusTimerProps) {
  const [quickDuration, setQuickDuration] = useState(() => {
    try {
      const saved = localStorage.getItem("quick_focus_duration");
      return saved ? parseInt(saved, 10) : 25;
    } catch {
      return 25;
    }
  });

  const [alarmType, setAlarmType] = useState(() => {
    try {
      const saved = localStorage.getItem("focus_alarm_type");
      return saved || "chime";
    } catch {
      return "chime";
    }
  });

  const [isFlashing, setIsFlashing] = useState(false);

  const blockDuration = activeBlock ? activeBlock.duration : quickDuration;
  const blockName = activeBlock ? activeBlock.name : "Quick Focus Session";
  const blockColor = activeBlock ? activeBlock.color : "#ff3828";

  // State
  const [timeLeft, setTimeLeft] = useState(blockDuration * 60);
  const [isPaused, setIsPaused] = useState(true);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  // References
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Sync with alarm selection storage
  useEffect(() => {
    localStorage.setItem("focus_alarm_type", alarmType);
  }, [alarmType]);

  // Sync with quick duration storage
  useEffect(() => {
    localStorage.setItem("quick_focus_duration", quickDuration.toString());
  }, [quickDuration]);

  // Sync with selected block
  useEffect(() => {
    setTimeLeft(blockDuration * 60);
    setIsPaused(true);
    setIsCompleted(false);
  }, [activeBlock, blockDuration]);

  // Audio Beeper using Web Audio API (No files needed)
  const playBeep = (frequency = 600, type: OscillatorType = "sine", duration = 0.3) => {
    if (!isSoundOn) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.value = frequency;

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Web Audio API not supported or blocked", e);
    }
  };

  // Trigger high-alert alarm sequence (vibrate, sound, and visual flash)
  const triggerAlarm = () => {
    // Mobile Vibrate (PWA support)
    if ("vibrate" in navigator) {
      try {
        navigator.vibrate([300, 150, 300, 150, 400]);
      } catch (e) {
        console.warn("Vibration blocked or unsupported", e);
      }
    }

    // Visual Flash Loop
    setIsFlashing(true);
    let flashCount = 0;
    const flashInterval = setInterval(() => {
      setIsFlashing((prev) => !prev);
      flashCount++;
      if (flashCount >= 10) {
        clearInterval(flashInterval);
        setIsFlashing(false);
      }
    }, 300);

    // Skip audio if muted or set to silent
    if (!isSoundOn || alarmType === "silent") {
      return;
    }

    if (alarmType === "beep") {
      playBeep(880, "triangle", 0.5);
      setTimeout(() => playBeep(880, "triangle", 0.5), 300);
    } else if (alarmType === "chime") {
      playBeep(523.25, "sine", 0.3); // C5
      setTimeout(() => playBeep(659.25, "sine", 0.3), 150); // E5
      setTimeout(() => playBeep(783.99, "sine", 0.3), 300); // G5
      setTimeout(() => playBeep(1046.50, "sine", 0.6), 450); // C6
    } else if (alarmType === "alarm") {
      playBeep(987.77, "sawtooth", 0.1);
      setTimeout(() => playBeep(987.77, "sawtooth", 0.1), 150);
      setTimeout(() => playBeep(987.77, "sawtooth", 0.1), 400);
      setTimeout(() => playBeep(987.77, "sawtooth", 0.1), 550);
    } else if (alarmType === "zen") {
      playBeep(440, "sine", 1.8);
      setTimeout(() => playBeep(880, "sine", 1.2), 80);
    }
  };

  // Timer Core logic
  useEffect(() => {
    if (isPaused || timeLeft <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Timer finished!
          clearInterval(timerRef.current!);
          setIsPaused(true);
          setIsCompleted(true);
          triggerAlarm();

          // Trigger completion log
          onTimerComplete(blockName, blockDuration);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, timeLeft, blockName, blockDuration, alarmType, isSoundOn]);

  // Reset timer
  const handleReset = () => {
    setTimeLeft(blockDuration * 60);
    setIsPaused(true);
    setIsCompleted(false);
    playBeep(440, "sine", 0.1);
  };

  // Calculate percentage of progress
  const totalSeconds = blockDuration * 60;
  const progressRatio = totalSeconds > 0 ? (totalSeconds - timeLeft) / totalSeconds : 0;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progressRatio * circumference;

  // Format time digits
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className={`rounded-3xl border p-6 md:p-8 flex flex-col items-center justify-center relative overflow-hidden h-full min-h-[420px] transition-all duration-300 ${
      isFlashing 
        ? "bg-[#ff3828]/15 border-[#ff3828] shadow-[0_0_25px_rgba(255,56,40,0.2)]" 
        : "bg-[#f5f4f3] border-black/10"
    }`}>
      {/* Sound Controller & Reset Selection */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5">
        <button
          onClick={() => setIsSoundOn(!isSoundOn)}
          className="p-2.5 rounded-xl border border-black/10 bg-white text-black/60 hover:text-black hover:bg-zinc-50 transition-colors"
          title={isSoundOn ? "Mute alert sound" : "Unmute alert sound"}
        >
          {isSoundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        {activeBlock && (
          <button
            onClick={onResetBlockSelection}
            className="text-[9px] uppercase tracking-wider font-black px-3 py-2 bg-white border border-black/10 rounded-xl text-black/60 hover:text-black hover:bg-zinc-50 transition-colors"
            title="Deselect block"
          >
            Clear Block
          </button>
        )}
      </div>

      {/* Mini state header */}
      <div className="text-center mb-6 max-w-[280px]">
        <div className="flex items-center justify-center gap-1.5 text-black/40 text-[10px] uppercase tracking-[0.2em] font-black mb-1">
          {isCompleted ? (
            <Award className="h-4 w-4 text-[#ff3828]" />
          ) : isPaused ? (
            <Coffee className="h-4 w-4 text-black/40" />
          ) : (
            <BookOpen className="h-4 w-4 text-[#ff3828] animate-pulse" />
          )}
          <span>{isCompleted ? "Session Done!" : isPaused ? "Paused" : "Focusing"}</span>
        </div>
        <h4 className="text-xl font-black tracking-tighter uppercase text-black line-clamp-1">{blockName}</h4>
        
        {!activeBlock && isPaused && timeLeft === blockDuration * 60 && (
          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              onClick={() => {
                const newVal = Math.max(1, quickDuration - 5);
                setQuickDuration(newVal);
                setTimeLeft(newVal * 60);
              }}
              className="w-8 h-8 rounded-xl border border-black/10 hover:border-black/30 bg-white text-black text-xs font-black flex items-center justify-center transition-all active:scale-90"
              title="Decrease quick session time by 5 minutes"
            >
              -5
            </button>
            <div className="flex flex-col items-center">
              <span className="text-[8px] uppercase tracking-[0.1em] font-bold text-black/40">Adjust Duration</span>
              <span className="text-xs font-extrabold text-black">{quickDuration} MINS</span>
            </div>
            <button
              onClick={() => {
                const newVal = Math.min(180, quickDuration + 5);
                setQuickDuration(newVal);
                setTimeLeft(newVal * 60);
              }}
              className="w-8 h-8 rounded-xl border border-black/10 hover:border-black/30 bg-white text-black text-xs font-black flex items-center justify-center transition-all active:scale-90"
              title="Increase quick session time by 5 minutes"
            >
              +5
            </button>
          </div>
        )}
      </div>

      {/* Circular Timer Ring & Ticking Value */}
      <div className="relative w-56 h-56 flex items-center justify-center mb-4">
        {/* SVG Progress Circle */}
        <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 200 200">
          {/* Base trail circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="stroke-black/5 fill-none"
            strokeWidth="6"
          />
          {/* Active progress circle */}
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            className="fill-none"
            strokeWidth="8"
            strokeLinecap="round"
            stroke={blockColor}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            style={{
              strokeDasharray: circumference,
            }}
          />
        </svg>

        {/* Dynamic Number Ticking */}
        <div className="flex flex-col items-center justify-center z-10">
          <div className="font-bebas text-6xl md:text-7xl text-black leading-none tracking-tighter font-black flex items-center">
            <NumberFlow value={minutes} format={{ minimumIntegerDigits: 2 }} />
            <motion.span
              animate={{ opacity: isPaused ? 1 : [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="mx-0.5 select-none text-black"
            >
              :
            </motion.span>
            <NumberFlow value={seconds} format={{ minimumIntegerDigits: 2 }} />
          </div>
          <span className="text-[9px] uppercase tracking-[0.2em] font-black text-black/40 mt-1">
            {Math.round(progressRatio * 100)}% done
          </span>
        </div>
      </div>

      {/* Alarm Sound Profile Picker */}
      <div className="mb-6 flex flex-col items-center gap-1.5 w-full max-w-[270px]">
        <span className="text-[8px] uppercase tracking-[0.15em] font-black text-black/40 flex items-center gap-1">
          <span>Alert Style</span>
          <span className="h-0.5 w-0.5 rounded-full bg-black/20" />
          <span className="text-black/60 capitalize font-extrabold">{alarmType === "alarm" ? "Retro Alarm" : alarmType}</span>
        </span>
        <div className="grid grid-cols-5 gap-1 bg-black/5 p-1 rounded-2xl w-full border border-black/5">
          {(["chime", "beep", "alarm", "zen", "silent"] as const).map((type) => (
            <button
              key={type}
              onClick={() => {
                setAlarmType(type);
                // Preview sound if audible and unmuted
                if (type !== "silent" && isSoundOn) {
                  if (type === "beep") {
                    playBeep(880, "triangle", 0.2);
                  } else if (type === "chime") {
                    playBeep(523.25, "sine", 0.12);
                    setTimeout(() => playBeep(659.25, "sine", 0.12), 80);
                  } else if (type === "alarm") {
                    playBeep(987.77, "sawtooth", 0.08);
                    setTimeout(() => playBeep(987.77, "sawtooth", 0.08), 90);
                  } else if (type === "zen") {
                    playBeep(440, "sine", 0.35);
                  }
                } else if (type === "silent") {
                  // silent feedback: single vibration preview if supported
                  if ("vibrate" in navigator) {
                    try {
                      navigator.vibrate(40);
                    } catch {}
                  }
                }
              }}
              className={`py-1.5 px-0.5 rounded-xl text-[8px] uppercase tracking-wider font-extrabold transition-all truncate text-center ${
                alarmType === type
                  ? "bg-white text-black shadow-sm"
                  : "text-black/50 hover:text-black hover:bg-white/40"
              }`}
              title={`Switch alarm sound to ${type}`}
            >
              {type === "alarm" ? "retro" : type}
            </button>
          ))}
        </div>
      </div>

      {/* Control Buttons (Matches user's exact SVGs and trigger style) */}
      <div className="flex items-center gap-3">
        {/* Pause / Play button */}
        <motion.button
          aria-label={isPaused ? "Play timer" : "Pause timer"}
          onClick={() => {
            setIsPaused((p) => !p);
            playBeep(isPaused ? 600 : 500, "sine", 0.08);
          }}
          whileTap={{ scale: 0.92 }}
          className="flex h-14 w-14 items-center justify-center rounded-full transition-colors hover:opacity-90 active:scale-95 border border-black/10 shadow-sm"
          style={{ backgroundColor: blockColor }}
          id="play-pause-timer-btn"
        >
          <AnimatePresence initial={false} mode="wait">
            {isPaused ? (
              <motion.svg
                key="play"
                initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                transition={{ duration: 0.12 }}
                viewBox="0 0 12 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 fill-current text-white"
              >
                <path d="M0.9375 13.2422C1.25 13.2422 1.51562 13.1172 1.82812 12.9375L10.9375 7.67188C11.5859 7.28906 11.8125 7.03906 11.8125 6.625C11.8125 6.21094 11.5859 5.96094 10.9375 5.58594L1.82812 0.3125C1.51562 0.132812 1.25 0.015625 0.9375 0.015625C0.359375 0.015625 0 0.453125 0 1.13281V12.1172C0 12.7969 0.359375 13.2422 0.9375 13.2422Z" />
              </motion.svg>
            ) : (
              <motion.svg
                key="pause"
                initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                transition={{ duration: 0.12 }}
                viewBox="0 0 10 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 fill-current text-white"
              >
                <path d="M1.03906 12.7266H2.82031C3.5 12.7266 3.85938 12.3672 3.85938 11.6797V1.03906C3.85938 0.328125 3.5 0 2.82031 0H1.03906C0.359375 0 0 0.359375 0 1.03906V11.6797C0 12.3672 0.359375 12.7266 1.03906 12.7266ZM6.71875 12.7266H8.49219C9.17969 12.7266 9.53125 12.3672 9.53125 11.6797V1.03906C9.53125 0.328125 9.17969 0 8.49219 0H6.71875C6.03125 0 5.67188 0.359375 5.67188 1.03906V11.6797C5.67188 12.3672 6.03125 12.7266 6.71875 12.7266Z" />
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Reset button with rotate-45 Plus icon, styled exactly as the user's template */}
        <button
          aria-label="Reset timer"
          onClick={handleReset}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-white border border-black/10 text-[#ff3828] hover:bg-zinc-50 shadow-sm transition-colors active:scale-95"
          id="reset-timer-btn"
        >
          <Plus className="rotate-45 h-6 w-6" />
        </button>
      </div>

      {isCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 text-[10px] uppercase tracking-wider font-black text-black bg-white border border-black/10 rounded-full px-4 py-2 flex items-center gap-1"
        >
          🎉 Logged Successfully!
        </motion.div>
      )}
    </div>
  );
}
