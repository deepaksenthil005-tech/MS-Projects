"use client";

import React, { useState } from "react";

export interface AvatarProps {
  initials?: string;
  src?: string;
  alt?: string;
  size?: "sm" | "md" | "lg";
  bgColor?: string;
  textColor?: string;
  className?: string;
  hasNotification?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  initials = "AJ",
  src,
  alt = "User avatar",
  size = "md",
  bgColor = "bg-indigo-600",
  textColor = "text-white",
  className = "",
  hasNotification = false,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  const sizeMap = {
    sm: "w-8 h-8 text-xs",
    md: "w-9 h-9 text-xs",
    lg: "w-11 h-11 text-sm",
  };

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {showImage && src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className={`${sizeMap[size]} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${sizeMap[size]} ${bgColor} ${textColor} font-bold rounded-full flex items-center justify-center select-none`}
        >
          {initials?.trim() || "MA"}
        </div>
      )}
      {hasNotification && (
        <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-rose-500" />
      )}
    </div>
  );
};

export default Avatar;
