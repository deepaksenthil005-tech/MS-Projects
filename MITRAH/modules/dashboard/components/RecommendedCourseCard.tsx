import React from "react";
import { RecommendedCourse } from "../types";
import Card from "@/components/ui/Card";
import Tooltip from "@/components/ui/Tooltip";
import DescriptionText from "@/components/ui/DescriptionText";

export interface RecommendedCourseCardProps {
  course: RecommendedCourse;
  onClick?: (courseId: string) => void;
}

export const RecommendedCourseCard: React.FC<RecommendedCourseCardProps> = ({
  course,
  onClick,
}) => {
  const isClickable = Boolean(onClick);

  const getBannerGradient = (gradient: RecommendedCourse["themeGradient"]) => {
    switch (gradient) {
      case "indigo":
        return "from-[#1e1b4b] via-[#28256e] to-[#3730a3]";
      case "emerald":
        return "from-[#0d9488] via-[#0f766e] to-[#14b8a6]";
    }
  };

  return (
    <Card
      hoverable={false}
      className={`group h-full overflow-hidden flex flex-col justify-between border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-300 ease-out ${
        isClickable
          ? "cursor-pointer hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(30,27,75,0.08)] hover:border-indigo-100 active:scale-[0.99]"
          : "cursor-default"
      }`}
      onClick={isClickable ? () => onClick?.(course.id) : undefined}
    >
      {/* Top Banner Graphic */}
      <div
        className={`h-36 sm:h-38 relative bg-gradient-to-br ${getBannerGradient(
          course.themeGradient,
        )} p-4 flex flex-col justify-between overflow-hidden shrink-0`}
      >
        {/* Decorative Curved Rings */}
        <div className="pointer-events-none absolute -right-8 -bottom-8 w-36 h-36 rounded-full border-[8px] border-white/10 group-hover:scale-110 transition-transform duration-500 ease-out" />
        <div className="pointer-events-none absolute -right-16 -bottom-16 w-52 h-52 rounded-full border-[10px] border-white/10 group-hover:scale-105 transition-transform duration-500 ease-out" />

        {/* Thumbnail Tag */}
        <div className="self-start">
          <span className="inline-block bg-black/30 backdrop-blur-xs text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wider">
            {course.thumbnailTag}
          </span>
        </div>

        {/* Thumbnail Graphic */}
        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight group-hover:scale-105 transition-transform duration-300 origin-left">
          {course.thumbnailGraphic}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-600 block mb-0.5">
            {course.category}
          </span>

          <Tooltip content={course.title}>
            <h3 className="text-[15px] sm:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors duration-200 leading-snug truncate">
              {course.title}
            </h3>
          </Tooltip>

          {/* Course Description with Tooltip */}
          <DescriptionText
            description={course.description}
            maxLines={2}
            className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed cursor-help"
          />
        </div>
      </div>
    </Card>
  );
};

export default RecommendedCourseCard;
