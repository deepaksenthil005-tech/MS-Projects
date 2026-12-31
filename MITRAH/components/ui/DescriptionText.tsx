import React from "react";
import Tooltip from "./Tooltip";

export interface DescriptionTextProps {
  description?: string | null;
  maxLines?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  showTooltip?: boolean;
}

const lineClampClasses: Record<number, string> = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
};

const DescriptionText: React.FC<DescriptionTextProps> = ({
  description,
  maxLines = 2,
  className = "",
  showTooltip = true,
}) => {
  if (!description?.trim()) return null;

  return (
    <Tooltip content={showTooltip ? description : undefined}>
      <p
        className={`overflow-hidden [overflow-wrap:anywhere] ${
          lineClampClasses[maxLines] ?? "line-clamp-2"
        } ${className}`}
      >
        {description}
      </p>
    </Tooltip>
  );
};

export default DescriptionText;
