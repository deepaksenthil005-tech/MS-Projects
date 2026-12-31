import React, { useRef, useState } from "react";
import { Camera, Mail, MapPin, Sparkles, Loader2 } from "lucide-react";
import { showToast } from "@/utils/toast";
import Tooltip from "@/components/ui/Tooltip";

interface ProfileHeaderProps {
  fullName: string;
  initials: string;
  role: string;
  email: string;
  location?: string | null;
  studentId?: string;
  profileImage?: string | null;
  onImageSelect?: (file: File) => void;
  isUploadingImage?: boolean;
}

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  fullName,
  initials,
  role,
  email,
  location,
  studentId,
  profileImage,
  onImageSelect,
  isUploadingImage = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleValidateAndSelect = (file: File) => {
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const isValidType =
      ALLOWED_TYPES.includes(file.type.toLowerCase()) ||
      ALLOWED_EXTENSIONS.includes(ext);

    if (!isValidType) {
      showToast.error(
        `Please select a valid image file (${ALLOWED_EXTENSIONS.join(", ")}).`
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast.error("Image file size must be less than 5 MB.");
      return;
    }

    onImageSelect?.(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleValidateAndSelect(file);
    }
    // Reset value so re-selecting same file triggers change
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUploadingImage) {
      setIsDraggingOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (isUploadingImage) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleValidateAndSelect(file);
    }
  };

  const triggerFileInput = () => {
    if (!isUploadingImage) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-[#1d2d45] via-[#162235] to-[#0f172a] text-white p-6 sm:p-8 overflow-hidden shadow-xl shadow-slate-900/10">
      <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl" />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
        disabled={isUploadingImage}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Perfectly Circular Avatar with Interactive Hover & Drag/Drop */}
          <Tooltip content="Click or drag an image to change profile photo">
            <div
              className={`relative shrink-0 group cursor-pointer transition-transform ${isDraggingOver ? "scale-105" : ""
                }`}
              onClick={triggerFileInput}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full aspect-square object-cover shadow-xl select-none transition-all ${isDraggingOver
                      ? "ring-4 ring-indigo-400 ring-offset-2 ring-offset-[#1d2d45]"
                      : "ring-4 ring-white/15 group-hover:ring-white/30"
                    }`}
                />
              ) : (
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full aspect-square bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-xl select-none transition-all ${isDraggingOver
                      ? "ring-4 ring-indigo-400 ring-offset-2 ring-offset-[#1d2d45]"
                      : "ring-4 ring-white/15 group-hover:ring-white/30"
                    }`}
                >
                  {initials}
                </div>
              )}

              {/* Subtle Hover Overlay */}
              <div className="absolute inset-0 rounded-full bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-semibold gap-1 backdrop-blur-2xs">
                <Camera className="w-5 h-5 text-indigo-200" />
                <span className="text-[10px] tracking-wide">Change</span>
              </div>

              {/* Loading Overlay */}
              {isUploadingImage && (
                <div className="absolute inset-0 rounded-full bg-slate-900/70 backdrop-blur-xs flex items-center justify-center">
                  <Loader2 className="w-6 h-6 sm:w-7 sm:h-7 animate-spin text-white" />
                </div>
              )}

              {/* Camera Action Button */}
              <Tooltip content="Change profile picture">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerFileInput();
                  }}
                  disabled={isUploadingImage}
                  className="absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-600 text-white border-2 border-[#1d2d45] flex items-center justify-center hover:bg-indigo-500 transition-colors shadow-md cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed group-hover:scale-110"
                  aria-label="Upload photo"
                >
                  {isUploadingImage ? (
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  )}
                </button>
              </Tooltip>
            </div>
          </Tooltip>

          {/* Title & info */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {fullName}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/20 border border-indigo-400/30 text-indigo-200">
                <Sparkles className="w-3 h-3 text-indigo-300" />
                Active Learner
              </span>
            </div>
            <p className="text-sm text-indigo-200/90 font-medium">
              {role || "Learner"}
            </p>
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-indigo-300" />
                {email}
              </span>
              {location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-300" />
                  {location}
                </span>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfileHeader;
