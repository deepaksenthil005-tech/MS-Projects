import React from "react";
import { InProgressCourse } from "../types";
import Card from "@/components/ui/Card";
import DescriptionText from "@/components/ui/DescriptionText";
import Tooltip from "@/components/ui/Tooltip";
export interface CourseProgressCardProps {
  course: InProgressCourse;
  onPlayClick?: (courseId: string) => void;
  onCourseClick?: (courseId: string) => void;
}

export const CourseProgressCard: React.FC<CourseProgressCardProps> = ({
  course,
  onPlayClick,
  onCourseClick,
}) => {
  const handleClick = () => {
    if (onPlayClick) {
      onPlayClick(course.id);
    } else if (onCourseClick) {
      onCourseClick(course.id);
    }
  };

  const getThumbnailGradient = (
    gradient: InProgressCourse["themeGradient"],
  ) => {
    switch (gradient) {
      case "purple":
        return "from-[#4f46e5] via-[#5438dc] to-[#6366f1]";
      case "teal":
        return "from-[#0d9488] via-[#0f766e] to-[#14b8a6]";
      case "blue":
        return "from-[#1e40af] via-[#2563eb] to-[#3b82f6]";
    }
  };

  return (
    <Card
      hoverable
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className="p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5 border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] group transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 h-full"
    >
      {/* Left Thumbnail Graphic */}
      <div
        className={`w-full sm:w-40 md:w-44 h-28 sm:h-30 rounded-xl relative overflow-hidden bg-gradient-to-br ${getThumbnailGradient(
          course.themeGradient,
        )} shrink-0 p-3 sm:p-3.5 flex items-center justify-center shadow-2xs`}
      >
        {/* Subtle curved rings matching design */}
        <div className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full border-[7px] border-white/15" />
        <div className="pointer-events-none absolute -right-12 -bottom-12 w-40 h-40 rounded-full border-[9px] border-white/10" />

        {/* Center Typography Graphic */}
        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-none">
          {course.thumbnailGraphic}
        </div>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-600 block mb-0.5">
              {course.category}
            </span>
            <Tooltip content={course.title}>
              <h3 className="text-[15px] sm:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer truncate">
                {course.title}
              </h3>
            </Tooltip>
            <DescriptionText
              description={course.description}
              maxLines={1}
              className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed cursor-help"
            />
            {/* <p className="text-xs text-slate-500 font-normal mt-0.5">
              {course.totalLessons} lectures
            </p> */}
          </div>

          {/* Polished Lavender Play Button */}
          {/* <button
            type="button"
            onClick={() => onPlayClick && onPlayClick(course.id)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#eef2ff] hover:bg-[#e0e7ff] text-[#4f46e5] flex items-center justify-center shrink-0 shadow-2xs transition-all duration-200 hover:scale-105 active:scale-95 group/btn"
            aria-label={`Resume ${course.title}`}
          >
            <Play size={15} />
          </button> */}
        </div>

        {/* Progress Bar Section */}
        {/* <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 text-xs">
              {course.progressPercentage}% complete
            </span>
            <span className="text-slate-400 font-normal text-xs">
              {course.completedLessons} of {course.totalLessons} lectures
            </span>
          </div>
          <ProgressBar
            value={course.progressPercentage}
            height="h-2"
            gradient={getProgressBarGradient(course.themeGradient)}
          />
        </div> */}
      </div>
    </Card>
  );
};

export default CourseProgressCard;
