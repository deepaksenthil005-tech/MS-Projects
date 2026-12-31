"use client";

import { Lottie } from "lottie-react";

interface LottieAnimationProps {
  animationData: object;
  width?: number | string;
  height?: number | string;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
}

export default function LottieAnimation({
  animationData,
  width = 300,
  height = 300,
  loop = true,
  autoplay = true,
  className,
}: LottieAnimationProps) {
  return (
    <div
      className={className}
      style={{
        width,
        height,
        maxWidth: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Lottie
        src={animationData}
        loop={loop}
        autoplay={autoplay}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
