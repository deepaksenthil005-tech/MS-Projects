import React from "react";
import Link from "next/link";
import { Laptop, Check, FileText } from "lucide-react";
import { MetricStat } from "../types";
import Card from "@/components/ui/Card";
import AnimatedStatValue from "@/components/ui/AnimatedStatValue";

export interface MetricCardsProps {
  metrics: MetricStat[];
}

export const MetricCards: React.FC<MetricCardsProps> = ({ metrics }) => {
  const getIcon = (iconType: MetricStat["iconType"], colorClass: string) => {
    switch (iconType) {
      case "laptop":
        return <Laptop className={`w-5 h-5 ${colorClass}`} />;
      case "check":
        return <Check className={`w-5 h-5 stroke-[2.5] ${colorClass}`} />;
      case "file":
        return <FileText className={`w-5 h-5 ${colorClass}`} />;
    }
  };

  const getThemeStyles = (theme: MetricStat["themeColor"]) => {
    switch (theme) {
      case "indigo":
        return {
          iconBg: "bg-[#eef2ff]",
          iconColor: "text-[#4f46e5]",
        };
      case "emerald":
        return {
          iconBg: "bg-[#ecfdf5]",
          iconColor: "text-[#10b981]",
        };
      case "amber":
        return {
          iconBg: "bg-[#fffbeb]",
          iconColor: "text-[#f59e0b]",
        };
      case "rose":
        return {
          iconBg: "bg-[#fff1f2]",
          iconColor: "text-[#f43f5e]",
        };
    }
  };

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 sm:gap-5">
      {metrics.map((item, index) => {
        const theme = getThemeStyles(item.themeColor);
        const cardContent = (
          <Card
            hoverable
            className={`h-full p-4 sm:p-5 flex items-center gap-4 border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-200 ${
              item.href ? "group cursor-pointer hover:border-indigo-200" : ""
            }`}
          >
            {/* Rounded icon box matching pastel backgrounds */}
            <div
              className={`w-11 h-11 rounded-xl ${theme.iconBg} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
            >
              {getIcon(item.iconType, theme.iconColor)}
            </div>

            {/* Metric values & labels */}
            <div className="flex-1 min-w-0">
              <p
                className={`text-xs font-normal text-slate-500 leading-tight ${
                  item.href ? "group-hover:text-indigo-600 transition-colors" : ""
                }`}
              >
                {item.label}
              </p>
              <p className="text-2xl font-bold text-slate-800 tracking-tight leading-tight my-0.5">
                <AnimatedStatValue value={item.value} />
              </p>
              <p className="text-[11px] font-normal text-slate-400 truncate">
                {item.subtext}
              </p>
            </div>
          </Card>
        );

        return (
          <div
            key={item.id}
            className="opacity-0 animate-card-enter"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            {item.href ? (
              <Link href={item.href} className="block h-full">
                {cardContent}
              </Link>
            ) : (
              cardContent
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MetricCards;
