import React, { useState } from "react";
import { StudyBlock } from "../types";
import { Plus, Trash2, Play, CheckCircle2, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface StudyBlocksProps {
  blocks: StudyBlock[];
  onAddBlock: (name: string, duration: number, color: string) => void;
  onDeleteBlock: (id: string) => void;
  onToggleBlockComplete: (id: string) => void;
  onSelectBlockForTimer: (block: StudyBlock) => void;
  activeTimerBlockId?: string;
}

const COLOR_OPTIONS = [
  { name: "Accent Red", hex: "#ff3828" },
  { name: "Deep Charcoal", hex: "#18181b" },
  { name: "Royal Indigo", hex: "#4f46e5" },
  { name: "Forest Green", hex: "#16a34a" },
  { name: "Warm Amber", hex: "#d97706" },
  { name: "Vibrant Purple", hex: "#9333ea" },
];

export default function StudyBlocks({
  blocks,
  onAddBlock,
  onDeleteBlock,
  onToggleBlockComplete,
  onSelectBlockForTimer,
  activeTimerBlockId,
}: StudyBlocksProps) {
  const [newBlockName, setNewBlockName] = useState("");
  const [newDuration, setNewDuration] = useState<number>(30);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].hex);
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockName.trim() || newDuration < 1) return;
    onAddBlock(newBlockName.trim(), newDuration, selectedColor);
    setNewBlockName("");
    setNewDuration(30);
    setIsAdding(false);
  };

  return (
    <div className="bg-[#f5f4f3] rounded-3xl border border-black/10 p-6 shadow-sm flex flex-col gap-5 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/5 pb-4">
        <div>
          <h3 className="text-xl font-black tracking-tighter uppercase text-black">Study Blocks</h3>
          <p className="text-xs text-black/50">Plan out tasks and load them into the focus timer.</p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className={`p-3 rounded-2xl flex items-center justify-center transition-all active:scale-95 border ${
            isAdding
              ? "bg-white text-black border-black/10"
              : "bg-[#ff3828] text-white border-transparent hover:bg-opacity-95 shadow-sm"
          }`}
          id="toggle-add-block-btn"
        >
          <Plus className={`h-5 w-5 transition-transform duration-200 ${isAdding ? "rotate-45" : ""}`} />
        </button>
      </div>

      {/* Add New Block Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-black/10 pb-5 flex flex-col gap-4"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-black/40">Block Name</label>
              <input
                type="text"
                value={newBlockName}
                onChange={(e) => setNewBlockName(e.target.value)}
                placeholder="e.g., Chapter 4 Review questions"
                className="w-full px-4 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-white text-sm font-semibold transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-black/40">Duration (Minutes)</label>
                <div className="flex items-center">
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full px-4 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:border-black bg-white text-sm font-bold transition-colors text-center"
                    required
                  />
                </div>
              </div>

              {/* Quick duration selectors */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-black/40">Quick Select</label>
                <div className="grid grid-cols-3 gap-1">
                  {[25, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setNewDuration(mins)}
                      className={`py-2 rounded-xl text-[10px] uppercase tracking-wider font-black border transition-all active:scale-95 ${
                        newDuration === mins
                          ? "bg-black border-black text-white"
                          : "bg-white border-black/10 text-black/60 hover:bg-zinc-50"
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Color Tag Picker */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-black/40">Session Color Tag</label>
              <div className="flex items-center gap-2">
                {COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.hex}
                    type="button"
                    onClick={() => setSelectedColor(opt.hex)}
                    className="relative rounded-full h-8 w-8 flex items-center justify-center transition-transform active:scale-90"
                    style={{ backgroundColor: opt.hex }}
                    title={opt.name}
                  >
                    {selectedColor === opt.hex && (
                      <span className="absolute h-2 w-2 rounded-full bg-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 bg-black text-white font-black uppercase tracking-wider text-xs py-3.5 rounded-xl hover:bg-black/90 transition-colors flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Add Study Block
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Study Blocks List */}
      <div className="flex-1 overflow-y-auto max-h-[380px] pr-1 flex flex-col gap-2 scrollbar-thin">
        {blocks.length === 0 ? (
          <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-black/10 rounded-2xl bg-white/40">
            <p className="text-black/60 text-xs font-black uppercase tracking-wider">No study blocks created yet</p>
            <p className="text-xs text-black/40 mt-1">
              Click the plus button in the top right to create your first block!
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {blocks.map((block) => {
              const isActive = activeTimerBlockId === block.id;

              return (
                <motion.div
                  key={block.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  layoutId={`block-${block.id}`}
                  className={`relative flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    isActive
                      ? "border-black bg-white shadow-sm ring-1 ring-black"
                      : block.isCompleted
                      ? "border-black/5 bg-white/30 opacity-70"
                      : "border-black/10 bg-white hover:border-black/25"
                  }`}
                >
                  {/* Color Left Accent Indicator */}
                  <div
                    className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl"
                    style={{ backgroundColor: block.color }}
                  />

                  {/* Left block information */}
                  <div className="flex items-center gap-3 pl-1.5">
                    <button
                      onClick={() => onToggleBlockComplete(block.id)}
                      className="p-1 text-black/40 hover:text-black transition-colors"
                      title={block.isCompleted ? "Mark Incomplete" : "Mark Complete"}
                    >
                      <CheckCircle2
                        className={`h-5 w-5 ${
                          block.isCompleted ? "fill-black text-white" : "text-black/20"
                        }`}
                      />
                    </button>

                    <div className="flex flex-col">
                      <span
                        className={`text-sm font-bold tracking-tight text-black ${
                          block.isCompleted ? "line-through text-black/40" : ""
                        }`}
                      >
                        {block.name}
                      </span>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-black/40 flex items-center gap-1.5 mt-0.5">
                        <span>{block.duration} mins</span>
                        {isActive && (
                          <>
                            <span className="h-1.5 w-1.5 rounded-full bg-[#ff3828]" />
                            <span className="text-[#ff3828] font-black text-[9px] uppercase tracking-wider">Active</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5">
                    {/* Select Block for Focus Timer */}
                    {!block.isCompleted && (
                      <button
                        onClick={() => onSelectBlockForTimer(block)}
                        className={`h-9 px-3 rounded-xl text-[10px] uppercase tracking-wider font-black transition-all flex items-center gap-1 active:scale-95 ${
                          isActive
                            ? "bg-[#ff3828] text-white border border-[#ff3828]"
                            : "bg-white hover:bg-zinc-50 text-black border border-black/10"
                        }`}
                        title="Load into timer"
                      >
                        <Play className={`h-3 w-3 ${isActive ? "fill-white" : "fill-black text-black"}`} />
                        <span>{isActive ? "Active" : "Focus"}</span>
                      </button>
                    )}

                    {block.isCompleted && (
                      <button
                        onClick={() => onToggleBlockComplete(block.id)}
                        className="p-2 text-black/40 hover:text-black transition-colors hover:bg-zinc-50 border border-black/5 rounded-xl bg-white"
                        title="Reset completion"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {/* Delete Block */}
                    <button
                      onClick={() => onDeleteBlock(block.id)}
                      className="p-2 text-black/40 hover:text-[#ff3828] hover:bg-red-50 rounded-xl transition-colors active:scale-95"
                      title="Delete block"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
