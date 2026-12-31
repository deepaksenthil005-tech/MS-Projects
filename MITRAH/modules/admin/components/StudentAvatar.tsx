"use client";

import React, { useState, useEffect } from "react";

export const AVATAR_COLORS = [
  "bg-indigo-500",
  "bg-teal-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-sky-500",
  "bg-emerald-500",
];

export const getInitials = (name?: string) => {
  if (!name) return "ST";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const getAvatarColor = (id?: string) => {
  if (!id) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

export interface StudentAvatarProps {
  userId?: string;
  fullName?: string;
  profileImage?: string | null;
  size?: "sm" | "md" | "lg" | "hero";
  className?: string;
  sizeClass?: string;
  textSizeClass?: string;
  variant?: "white" | "palette" | "gradient";
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  userId,
  fullName,
  profileImage,
  size = "md",
  className = "",
  sizeClass,
  textSizeClass,
  variant,
}) => {
  const [imageError, setImageError] = useState(false);
  const trimmedUrl = profileImage?.trim();
  const hasValidUrl = Boolean(
    trimmedUrl && trimmedUrl !== "null" && trimmedUrl !== "undefined",
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImageError(false);
  }, [trimmedUrl]);

  // Determine size classes
  const isHero = size === "hero";
  const defaultSizeClass = isHero
    ? "w-20 h-20 sm:w-24 sm:h-24 aspect-square"
    : size === "lg"
      ? "w-10 h-10 aspect-square"
      : size === "sm"
        ? "w-8 h-8 aspect-square"
        : "w-9 h-9 aspect-square";

  const defaultTextClass = isHero
    ? "text-2xl sm:text-3xl font-extrabold"
    : size === "sm"
      ? "text-[10px] font-bold"
      : "text-xs font-bold";

  const finalSizeClass = sizeClass || defaultSizeClass;
  const finalTextClass = textSizeClass || defaultTextClass;

  // Determine fallback variant for initials: hero defaults to gradient, others default to palette
  const effectiveVariant = variant || (isHero ? "gradient" : "palette");

  const fallbackBackground =
    effectiveVariant === "gradient"
      ? "bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white"
      : effectiveVariant === "palette"
        ? `${getAvatarColor(userId)} text-white`
        : "bg-white text-indigo-600";

  const borderRingClass = isHero
    ? "ring-4 ring-white/15 shadow-xl select-none"
    : "ring-1 ring-slate-200/80 shadow-2xs";

  if (hasValidUrl && !imageError) {
    return (
      <img
        src={trimmedUrl}
        alt={fullName || "Student avatar"}
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className={`${finalSizeClass} rounded-full object-cover shrink-0 bg-white ${borderRingClass} ${className}`}
      />
    );
  }

  return (
    <div
      className={`${finalSizeClass} rounded-full ${fallbackBackground} flex items-center justify-center ${finalTextClass} shrink-0 ${borderRingClass} ${className}`}
    >
      {getInitials(fullName)}
    </div>
  );
};

export default StudentAvatar;
