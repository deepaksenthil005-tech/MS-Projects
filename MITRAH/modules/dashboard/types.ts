export interface MetricStat {
  id: string;
  label: string;
  value: string;
  subtext: string;
  iconType: "laptop" | "check" | "file" | "clock";
  themeColor: "indigo" | "emerald" | "amber" | "rose";
  href?: string;
}

export interface InProgressCourse {
  id: string;
  title: string;
  category: string;
  instructor: string;
  description?: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  thumbnailTag: string; // "DESIGN", "PYTHON"
  thumbnailGraphic: string; // "Aa", "Py"
  themeGradient: "purple" | "teal" | "blue";
}

export interface RecommendedCourse {
  id: string;
  title: string;
  description?: string;
  category: string;
  instructor: string;
  lessonsCount: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  rating: number;
  thumbnailTag: string; // "WEB", "DATA"
  thumbnailGraphic: "{ }" | "↗";
  themeGradient: "indigo" | "emerald";
}

export interface ScheduleDay {
  dayName: string; // "M", "T", "W"
  dayNumber: number;
  dateKey: string;
  hasActivity: boolean;
  isSelected?: boolean;
}

export interface ScheduleTask {
  id: string;
  day: number;
  month: string;
  title: string;
  courseName: string;
  themeColor: "indigo" | "emerald" | "amber";
}

export interface RecentMaterial {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  fileType: "pdf" | "zip" | "doc" | "video";
  themeColor: "rose" | "blue" | "amber";
  downloadUrl?: string;
}

export interface MotivationQuote {
  quote: string;
  author: string;
}
