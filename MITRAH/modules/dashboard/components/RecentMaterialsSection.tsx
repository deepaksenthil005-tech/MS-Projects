import React from "react";
import { FileText, Eye, Loader2, Video } from "lucide-react";
import { RecentMaterial } from "../types";
import Card from "@/components/ui/Card";
import Tooltip from "@/components/ui/Tooltip";

export interface RecentMaterialsSectionProps {
  materials: RecentMaterial[];
  onPreview?: (materialId: string) => void;
  /** ID of the material currently being fetched for preview */
  previewLoadingId?: string | null;
  className?: string;
}

export const RecentMaterialsSection: React.FC<RecentMaterialsSectionProps> = ({
  materials,
  onPreview,
  previewLoadingId,
  className = "",
}) => {
  const getFileIcon = (
    type: RecentMaterial["fileType"],
    color: RecentMaterial["themeColor"],
  ) => {
    const colorClasses = {
      rose: "text-[#f43f5e] bg-[#fff1f2]",
      blue: "text-[#3b82f6] bg-[#eff6ff]",
      amber: "text-[#f59e0b] bg-[#fffbeb]",
    }[color];

    return (
      <div
        className={`w-10 h-10 rounded-xl ${colorClasses} flex items-center justify-center shrink-0`}
      >
        {type === "video" ? (
          <Video className="w-4 h-4 stroke-[2]" />
        ) : (
          <FileText className="w-4 h-4 stroke-[2]" />
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Card
        hoverable
        className="p-2.5 sm:p-3.5 space-y-1 border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
      >
        {materials.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              {getFileIcon(item.fileType, item.themeColor)}

              <div className="min-w-0">
                <h4 className="text-xs sm:text-[13px] font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                  {item.fileName}
                </h4>

                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  {item.fileSize} · {item.uploadedAt}
                </p>
              </div>
            </div>

            <Tooltip content="Preview material">
              <button
                type="button"
                onClick={() => onPreview?.(item.id)}
                disabled={previewLoadingId === item.id}
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors ml-2 shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                aria-label={`Preview ${item.fileName}`}
              >
                {previewLoadingId === item.id ? (
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                ) : (
                  <Eye className="w-4 h-4 stroke-[2]" />
                )}
              </button>
            </Tooltip>
          </div>
        ))}
      </Card>
    </div>
  );
};

export default RecentMaterialsSection;
