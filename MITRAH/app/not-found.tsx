"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import LottieAnimation from "@/components/common/LottieAnimation";
import notFoundAnimation from "../../public/animations/404.json";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 sm:px-6 py-12">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-dashed border-indigo-100 shadow-sm p-8 sm:p-12 text-center flex flex-col items-center justify-center">
        <div className="flex items-center justify-center -mt-4 mb-2">
          <LottieAnimation
            animationData={notFoundAnimation}
            width={260}
            height={260}
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
          Page Not Found
        </h1>

        <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed mb-6 font-normal">
          The page you are looking for might have been removed, had its name
          changed, or is temporarily unavailable.
        </p>

        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#4f46e5] text-white text-xs sm:text-sm font-semibold hover:bg-[#4338ca] transition shadow-xs cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go Back</span>
        </button>
      </div>
    </div>
  );
}
