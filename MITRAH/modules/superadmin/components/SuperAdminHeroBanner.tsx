"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Crown, Plus } from "lucide-react";
import { GRADIENTS } from "@/lib/constants/colors";

interface SuperAdminHeroBannerProps {
  adminDisplayName: string;
  administratorsBasePath: string;
  onAddAdministrator: () => void;
}

export const SuperAdminHeroBanner: React.FC<SuperAdminHeroBannerProps> = ({
  adminDisplayName,
  administratorsBasePath,
  onAddAdministrator,
}) => (
  <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl text-white p-5 sm:p-7 border border-amber-400/20 shadow-xl shadow-slate-900/20">
    <div
      className="pointer-events-none absolute inset-0 z-0 flow-gradient-layer"
      style={{ backgroundImage: GRADIENTS.goldBannerFlow }}
    />
    <div
      className="pointer-events-none absolute -inset-[40%] z-0 opacity-35 blur-3xl aurora-wave-layer"
      style={{ backgroundImage: GRADIENTS.goldAuroraRadial }}
    />
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-amber-300/[0.16] to-transparent shimmer-sweep-layer" />
    </div>
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      <svg
        className="absolute -right-20 -bottom-24 w-[520px] h-[360px] text-white/[0.09]"
        viewBox="0 0 500 400"
        fill="none"
      >
        <circle
          cx="280"
          cy="240"
          r="210"
          stroke="currentColor"
          strokeWidth="50"
        />
        <circle
          cx="280"
          cy="240"
          r="290"
          stroke="currentColor"
          strokeWidth="35"
        />
      </svg>
    </div>

    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-12 h-12 rounded-2xl bg-amber-400/15 backdrop-blur-md border border-amber-300/30 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/10">
          <Crown className="w-6 h-6 text-amber-300" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white leading-tight truncate">
            Welcome back, {adminDisplayName}!
          </h1>
          <p className="text-xs sm:text-sm font-normal mt-0.5 leading-relaxed text-slate-300">
            Manage your entire platform and tenant administrators from here.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link
          href={administratorsBasePath}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-md text-xs sm:text-sm font-semibold transition-all"
        >
          <span>Platform Overview</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <button
          type="button"
          onClick={onAddAdministrator}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:from-amber-300 hover:to-yellow-200 text-xs sm:text-sm font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Administrator</span>
        </button>
      </div>
    </div>
  </div>
);
