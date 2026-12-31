"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

export interface CourseCarouselProps<T> {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T, handleSelect: () => void) => React.ReactNode;
  onItemClick?: (item: T) => void;
  title: string;
  showTitle?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
  ariaLabel: string;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
  className?: string;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  viewportPaddingClass?: string;
}

export function CourseCarousel<T>({
  items,
  getKey,
  renderItem,
  onItemClick,
  title,
  showTitle = true,
  viewAllHref,
  viewAllLabel = "View all",
  ariaLabel,
  prevAriaLabel = "Previous slide",
  nextAriaLabel = "Next slide",
  className = "",
  autoPlay = false,
  autoPlayInterval = 6000,
  viewportPaddingClass = "py-2 -my-2",
}: CourseCarouselProps<T>) {
  const [itemsPerView, setItemsPerView] = useState(2);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const currentXRef = useRef(0);
  const hasMovedRef = useRef(false);

  // Responsive itemsPerView (1 on mobile/tablet, 2 on lg screens)
  useEffect(() => {
    const handleResize = () => {
      setItemsPerView(window.innerWidth < 1024 ? 1 : 2);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Compute slide starting indices
  const pageIndices = useMemo(() => {
    if (items.length <= itemsPerView) return [0];
    const max = Math.max(0, items.length - itemsPerView);
    const indices: number[] = [];
    for (let i = 0; i <= max; i += itemsPerView) {
      indices.push(i);
    }
    if (indices[indices.length - 1] !== max) {
      indices.push(max);
    }
    return indices;
  }, [items.length, itemsPerView]);

  const maxIndex = Math.max(0, items.length - itemsPerView);
  const safeCurrentIndex = Math.min(currentIndex, maxIndex);

  const activePageIndex = useMemo(() => {
    let closest = 0;
    let minDiff = Infinity;
    pageIndices.forEach((idx, page) => {
      const diff = Math.abs(idx - safeCurrentIndex);
      if (diff < minDiff) {
        minDiff = diff;
        closest = page;
      }
    });
    return closest;
  }, [pageIndices, safeCurrentIndex]);

  const canPrev = activePageIndex > 0;
  const canNext = activePageIndex < pageIndices.length - 1;
  const hasMultiplePages = pageIndices.length > 1;

  const handlePrev = useCallback(() => {
    if (activePageIndex > 0) {
      setCurrentIndex(pageIndices[activePageIndex - 1]);
    }
  }, [activePageIndex, pageIndices]);

  const handleNext = useCallback(() => {
    if (activePageIndex < pageIndices.length - 1) {
      setCurrentIndex(pageIndices[activePageIndex + 1]);
    }
  }, [activePageIndex, pageIndices]);

  const handleDotClick = (pageIdx: number) => {
    if (pageIdx >= 0 && pageIdx < pageIndices.length) {
      setCurrentIndex(pageIndices[pageIdx]);
    }
  };

  // Optional autoplay
  useEffect(() => {
    if (!autoPlay || !hasMultiplePages || isHovered || isDragging) return;

    const timer = setInterval(() => {
      if (activePageIndex < pageIndices.length - 1) {
        handleNext();
      } else {
        setCurrentIndex(pageIndices[0]);
      }
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [
    autoPlay,
    autoPlayInterval,
    hasMultiplePages,
    activePageIndex,
    pageIndices,
    isHovered,
    isDragging,
    handleNext,
  ]);

  // Shared drag helpers
  const startDrag = (clientX: number) => {
    if (!hasMultiplePages) return;
    startXRef.current = clientX;
    currentXRef.current = clientX;
    isDraggingRef.current = true;
    setIsDragging(true);
    hasMovedRef.current = false;
  };

  const moveDrag = (clientX: number) => {
    if (!isDraggingRef.current || !hasMultiplePages) return;
    currentXRef.current = clientX;
    const diff = clientX - startXRef.current;

    if (Math.abs(diff) > 5) {
      hasMovedRef.current = true;
    }

    if ((!canPrev && diff > 0) || (!canNext && diff < 0)) {
      setDragOffset(diff * 0.25);
    } else {
      setDragOffset(diff);
    }
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    const diff = currentXRef.current - startXRef.current;
    const threshold = 40;

    if (diff < -threshold && canNext) {
      handleNext();
    } else if (diff > threshold && canPrev) {
      handlePrev();
    }

    setDragOffset(0);
    setTimeout(() => {
      hasMovedRef.current = false;
    }, 80);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  return (
    <section
      className={`space-y-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/25 rounded-2xl ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        endDrag();
      }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      {/* Header with Title, View All & Carousel Navigation Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {showTitle && (
            <h2 className="text-xl font-bold text-slate-900 tracking-tight leading-tight truncate">
              {title}
            </h2>
          )}
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50/90 hover:bg-indigo-100 text-xs font-semibold leading-none text-indigo-600 hover:text-indigo-700 border border-indigo-100/80 transition-all duration-200 shrink-0 group/link self-center"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="w-3 h-3 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </Link>
          )}
        </div>

        {/* Navigation Controls Pill */}
        {hasMultiplePages && (
          <div className="inline-flex items-center gap-1 bg-slate-100/80 p-1 rounded-full border border-slate-200/70 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!canPrev}
              aria-label={prevAriaLabel}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                canPrev
                  ? "bg-white text-slate-700 hover:text-indigo-600 shadow-xs hover:shadow-sm active:scale-95 cursor-pointer"
                  : "text-slate-300 cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-semibold tabular-nums text-slate-500 px-1.5 hidden sm:inline select-none">
              {activePageIndex + 1} / {pageIndices.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canNext}
              aria-label={nextAriaLabel}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                canNext
                  ? "bg-white text-slate-700 hover:text-indigo-600 shadow-xs hover:shadow-sm active:scale-95 cursor-pointer"
                  : "text-slate-300 cursor-not-allowed"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Carousel Track Viewport */}
      <div
        className={`relative overflow-hidden ${viewportPaddingClass} px-1 -mx-1 touch-pan-y ${
          isDragging ? "select-none" : ""
        }`}
        onTouchStart={(e) => startDrag(e.touches[0].clientX)}
        onTouchMove={(e) => moveDrag(e.touches[0].clientX)}
        onTouchEnd={endDrag}
        onMouseDown={(e) => {
          if (e.button === 0) startDrag(e.clientX);
        }}
        onMouseMove={(e) => moveDrag(e.clientX)}
        onMouseUp={endDrag}
        style={{
          cursor: hasMultiplePages
            ? isDragging
              ? "grabbing"
              : "grab"
            : "default",
        }}
      >
        <div
          className="flex items-stretch will-change-transform"
          style={{
            gap: itemsPerView === 1 ? "16px" : "20px",
            transform: `translateX(calc(-${safeCurrentIndex} * (${
              itemsPerView === 1 ? "100% + 16px" : "50% + 10px"
            }) + ${dragOffset}px))`,
            transition:
              isDragging || prefersReducedMotion
                ? "none"
                : "transform 500ms cubic-bezier(0.25, 1, 0.5, 1)",
          }}
        >
          {items.map((item) => (
            <div
              key={getKey(item)}
              className="shrink-0 flex flex-col"
              style={{
                width: itemsPerView === 1 ? "100%" : "calc(50% - 10px)",
              }}
            >
              {renderItem(item, () => {
                if (!hasMovedRef.current) {
                  onItemClick?.(item);
                }
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Indicator Dots */}
      {hasMultiplePages && (
        <div className="flex items-center justify-center pt-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100/80 border border-slate-200/60">
            {pageIndices.map((_, idx) => {
              const isActive = idx === activePageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleDotClick(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-6 bg-gradient-to-r from-indigo-600 to-violet-600 shadow-2xs"
                      : "w-2 bg-slate-300/80 hover:bg-slate-400"
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default CourseCarousel;
