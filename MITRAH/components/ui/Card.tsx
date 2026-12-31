import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
  bordered?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  bordered = true,
  className = "",
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-2xl ${
        bordered ? "border border-slate-100/90" : ""
      } shadow-[0_2px_12px_rgba(0,0,0,0.03)] ${
        hoverable
          ? "transition-all duration-300 ease-out hover:scale-[1.015] hover:-translate-y-1 hover:shadow-xl hover:z-10 hover:border-slate-200 will-change-transform"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
