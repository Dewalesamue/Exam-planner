export interface ExamSettings {
  name: string;
  date: string; // ISO date string
  targetGrade: string;
}

export interface StudyBlock {
  id: string;
  name: string;
  duration: number; // in minutes
  color: string; // Tailwind color class or hex
  isCompleted: boolean;
}

export interface SyllabusTopic {
  id: string;
  name: string;
  completed: boolean;
}

export interface StudyLog {
  id: string;
  blockName: string;
  durationMinutes: number;
  timestamp: string; // ISO string
  blockId?: string; // Associated Study Block if manually checked or run
}
