import { ExamSettings, StudyBlock, SyllabusTopic, StudyLog } from "../types";

// The user requested exactly 18 days from now (July 16, 2026 PDT) to the exam starting at 7:00 AM Nigeria Time (WAT / UTC+1).
// July 16, 2026 + 18 Days = August 3, 2026.
// August 3, 2026, 07:00:00 UTC+1 is exactly "2026-08-03T07:00:00+01:00".
export const DEFAULT_EXAM_SETTINGS: ExamSettings = {
  name: "FUTA Examinations",
  date: "2026-08-03T07:00:00+01:00",
  targetGrade: "First Class (4.50+ GP)",
};

export const DEFAULT_STUDY_BLOCKS: StudyBlock[] = [];

export const DEFAULT_SYLLABUS_TOPICS: SyllabusTopic[] = [];

export const DEFAULT_STUDY_LOGS: StudyLog[] = [];


