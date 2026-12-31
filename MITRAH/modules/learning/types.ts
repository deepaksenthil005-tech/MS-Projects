export type LearningStatus = "in_progress" | "completed";

export type LearningTab = "all" | "in_progress" | "completed";

/**
 * Enrolment approval status tabs for the My Learning page. The `/Enrolment/me`
 * endpoint doesn't support server-side status filtering, so these are applied
 * client-side over the loaded enrolments.
 */
export type EnrolmentTab =
  | "all"
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed";

// Re-export the backend enrolment DTO so the learning module is self-contained.
// Components and templates import `EnrolmentDto` from this file instead of
// reaching into the global `@/types/enrolment` module.
export type {
  EnrolmentDto,
  GetMyEnrolmentsParams,
  EnrolmentPagedResult,
} from "@/types/enrolment";

export type LearningSortOption =
  | "recent"
  | "oldest"
  | "title-asc"
  | "title-desc"
  | "progress"
  | "title"
  | "rating";

export interface LessonItem {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
  videoUrl?: string;
  notes?: string;
}

export interface CourseModule {
  moduleNumber: number;
  title: string;
  duration: string;
  lessons: LessonItem[];
}

export interface EnrolledCourse {
  id: string;
  title: string;
  category: "Design" | "Development" | "Data Science" | "Business" | "Cloud";
  instructor: string;
  instructorRole: string;
  instructorAvatar?: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  status: LearningStatus;
  lastAccessed: string;
  estimatedTimeLeft?: string;
  currentLesson: {
    id: string;
    title: string;
    duration: string;
    lessonNumber: number;
  };
  themeGradient: "purple" | "teal" | "blue" | "emerald" | "amber" | "indigo";
  thumbnailTag: string;
  thumbnailGraphic: string;
  rating: number;
  enrolledDate: string;
  completedAt?: string;
  certificateId?: string;
  skills: string[];
  syllabus: CourseModule[];
}

export interface WeeklyStreakDay {
  dayName: string; // "M", "T", "W", "T", "F", "S", "S"
  dayNumber: number;
  dateKey: string;
  completedStudy: boolean;
  isToday: boolean;
  studyDuration?: string;
}

export interface LearningStats {
  inProgressCount: number;
  completedCount: number;
  totalHoursLearned: number;
  weeklyGoalHours: number;
  currentWeekHours: number;
  streakDays: number;
  bestStreakDays: number;
  certificatesEarned: number;
  weeklyStreak: WeeklyStreakDay[];
}
