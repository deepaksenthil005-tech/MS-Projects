"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Loader2,
  Rewind,
  FastForward,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface VideoPlayerProps {
  src: string;
  title?: string;
  allowDownload?: boolean;
  onError?: () => void;
  className?: string;
}

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
// const PREVIEW_THUMB_WIDTH = 160;
const PREVIEW_TIME_HALF_WIDTH = 24;

/**
 * Formats seconds into `m:ss` or `h:mm:ss`.
 */
function formatVideoTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  title,
  allowDownload = false,
  onError,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Seek throttling & UI timers
  // const isPreviewSeekingRef = useRef(false);
  // const pendingPreviewTimeRef = useRef<number | null>(null);
  const controlsHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const seekFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSeekTimeRef = useRef<number | null>(null);
  const inFlightSeekTargetRef = useRef<number | null>(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isSpeedMenuOpen, setIsSpeedMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  // Timeline hover / scrub preview state
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    time: number;
    ratio: number;
    leftPx: number;
  } | null>(null);
  // const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  // YouTube-style forward/backward seek overlay badge
  const [seekFeedback, setSeekFeedback] = useState<{
    direction: "forward" | "backward";
    seconds: number;
    seq: number;
  } | null>(null);

  const scheduleHideControls = useCallback(() => {
    if (controlsHideTimerRef.current) {
      clearTimeout(controlsHideTimerRef.current);
    }
    setControlsVisible(true);
    controlsHideTimerRef.current = setTimeout(() => {
      const video = videoRef.current;
      if (video && !video.paused && !video.ended) {
        setControlsVisible(false);
        setIsSpeedMenuOpen(false);
      }
    }, 2400);
  }, []);

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const getSeekUpperBound = useCallback((video: HTMLVideoElement): number => {
    if (Number.isFinite(duration) && duration > 0) return duration;
    if (Number.isFinite(video.duration) && video.duration > 0) {
      return video.duration;
    }
    if (video.seekable && video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) return end;
    }
    return Infinity;
  }, [duration]);

  const applyVideoTime = useCallback(
    (video: HTMLVideoElement, targetTime: number) => {
      const upper = getSeekUpperBound(video);
      const clamped = Number.isFinite(upper)
        ? Math.max(0, Math.min(upper, targetTime))
        : Math.max(0, targetTime);

      inFlightSeekTargetRef.current = clamped;
      setCurrentTime(clamped);

      if (video.readyState === 0) {
        pendingSeekTimeRef.current = clamped;
        return clamped;
      }

      video.currentTime = clamped;
      return clamped;
    },
    [getSeekUpperBound],
  );

  const seekTo = useCallback(
    (targetTime: number) => {
      const video = videoRef.current;
      if (!video) return;
      applyVideoTime(video, targetTime);
    },
    [applyVideoTime],
  );

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      const baseTime =
        inFlightSeekTargetRef.current !== null
          ? inFlightSeekTargetRef.current
          : video.currentTime;

      applyVideoTime(video, baseTime + deltaSeconds);
      scheduleHideControls();

      const direction: "forward" | "backward" =
        deltaSeconds >= 0 ? "forward" : "backward";
      const absDelta = Math.abs(deltaSeconds);

      setSeekFeedback((prev) => ({
        direction,
        seconds:
          prev && prev.direction === direction
            ? prev.seconds + absDelta
            : absDelta,
        seq: (prev?.seq ?? 0) + 1,
      }));

      if (seekFeedbackTimerRef.current) {
        clearTimeout(seekFeedbackTimerRef.current);
      }
      seekFeedbackTimerRef.current = setTimeout(() => {
        setSeekFeedback(null);
      }, 750);
    },
    [applyVideoTime, scheduleHideControls],
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 0.5;
      setVolume(0.5);
    }
  }, []);

  const handleVolumeChange = (nextVolume: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(1, nextVolume));
    video.volume = clamped;
    video.muted = clamped === 0;
    setVolume(clamped);
    setIsMuted(clamped === 0);
  };

  const handleRateChange = (rate: number) => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = rate;
    }
    setPlaybackRate(rate);
    setIsSpeedMenuOpen(false);
  };

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;

    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection if blocked by browser policy
    }
  }, []);

  // Video frame preview thumbnail temporarily commented out (timestamp tooltip kept active)
  // const seekPreviewVideo = useCallback((targetTime: number) => {
  //   const previewVideo = previewVideoRef.current;
  //   if (!previewVideo || previewVideo.readyState < 1) return;
  //
  //   if (Math.abs(previewVideo.currentTime - targetTime) < 0.2) {
  //     return;
  //   }
  //
  //   if (isPreviewSeekingRef.current) {
  //     pendingPreviewTimeRef.current = targetTime;
  //     return;
  //   }
  //
  //   isPreviewSeekingRef.current = true;
  //   setIsPreviewLoading(true);
  //   previewVideo.currentTime = targetTime;
  // }, []);
  //
  // const handlePreviewSeeked = useCallback(() => {
  //   isPreviewSeekingRef.current = false;
  //   setIsPreviewLoading(false);
  //
  //   if (pendingPreviewTimeRef.current !== null) {
  //     const nextTime = pendingPreviewTimeRef.current;
  //     pendingPreviewTimeRef.current = null;
  //     seekPreviewVideo(nextTime);
  //   }
  // }, [seekPreviewVideo]);

  const computeTimelinePosition = useCallback(
    (clientX: number) => {
      const bar = progressBarRef.current;
      if (!bar || !duration) return null;
      const rect = bar.getBoundingClientRect();
      if (rect.width <= 0) return null;

      const rawX = clientX - rect.left;
      const clampedX = Math.max(0, Math.min(rect.width, rawX));
      const ratio = clampedX / rect.width;
      const time = ratio * duration;

      const leftPx = Math.max(
        PREVIEW_TIME_HALF_WIDTH,
        Math.min(rect.width - PREVIEW_TIME_HALF_WIDTH, clampedX),
      );

      return { time, ratio, leftPx };
    },
    [duration],
  );

  const handleTimelinePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pos = computeTimelinePosition(e.clientX);
    if (!pos) return;
    setHoverInfo(pos);
    // seekPreviewVideo(pos.time);
  };

  const handleTimelinePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pos = computeTimelinePosition(e.clientX);
    if (!pos) return;
    setIsScrubbing(true);
    setHoverInfo(pos);
    seekTo(pos.time);
    // seekPreviewVideo(pos.time);
  };

  // Global drag listeners while scrubbing the timeline
  useEffect(() => {
    if (!isScrubbing) return;

    const onPointerMove = (e: PointerEvent) => {
      const pos = computeTimelinePosition(e.clientX);
      if (!pos) return;
      setHoverInfo(pos);
      seekTo(pos.time);
      // seekPreviewVideo(pos.time);
    };

    const onPointerUp = () => {
      setIsScrubbing(false);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isScrubbing, computeTimelinePosition, seekTo]);

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (controlsHideTimerRef.current) {
        clearTimeout(controlsHideTimerRef.current);
      }
      if (seekFeedbackTimerRef.current) {
        clearTimeout(seekFeedbackTimerRef.current);
      }
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  // Handle single-click (play/pause) vs double-click (left: -10s, right: +10s, center: fullscreen)
  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.detail >= 2) return;
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = setTimeout(() => {
      togglePlayPause();
    }, 200);
  };

  const handleSurfaceDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const relativeX = (e.clientX - rect.left) / Math.max(1, rect.width);

    if (relativeX < 0.35) {
      seekBy(-10);
    } else if (relativeX > 0.65) {
      seekBy(10);
    } else {
      void toggleFullscreen();
    }
  };

  const handleWindowKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
        if (tag === "INPUT") {
          const inputType = (target as HTMLInputElement).type;
          // Allow video shortcuts unless user is typing in a text-like input
          if (inputType !== "range" && inputType !== "button") {
            return;
          }
          // Let range slider handle Left/Right only when user is actively focused on it?
          // Better: keep Left/Right working for video seeking unless modifier keys are pressed.
        }
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlayPause();
          break;
        case "arrowleft":
          e.preventDefault();
          seekBy(-10);
          break;
        case "j":
          e.preventDefault();
          seekBy(-10);
          break;
        case "arrowright":
          e.preventDefault();
          seekBy(10);
          break;
        case "l":
          e.preventDefault();
          seekBy(10);
          break;
        case "m":
          e.preventDefault();
          toggleMute();
          break;
        case "f":
          e.preventDefault();
          void toggleFullscreen();
          break;
        default:
          break;
      }
    },
    [togglePlayPause, seekBy, toggleMute, toggleFullscreen],
  );

  // Global keyboard listener so shortcuts work reliably without requiring container focus
  useEffect(() => {
    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [handleWindowKeyDown]);

  const playedPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onMouseMove={scheduleHideControls}
      onPointerDown={scheduleHideControls}
      onMouseLeave={() => {
        if (isPlaying && !isScrubbing) {
          setControlsVisible(false);
          setIsSpeedMenuOpen(false);
        }
      }}
      className={`relative w-full h-full bg-black select-none outline-none flex items-center justify-center overflow-hidden group ${className}`}
      aria-label={title ? `Video player: ${title}` : "Video player"}
    >
      {/* Main Video Element */}
      <video
        ref={videoRef}
        src={src}
        preload="metadata"
        playsInline
        controlsList={!allowDownload ? "nodownload" : undefined}
        onContextMenu={!allowDownload ? (e) => e.preventDefault() : undefined}
        onLoadedMetadata={(e) => {
          const vid = e.currentTarget;
          if (Number.isFinite(vid.duration) && vid.duration > 0) {
            setDuration(vid.duration);
          }
          if (pendingSeekTimeRef.current !== null) {
            const target = pendingSeekTimeRef.current;
            pendingSeekTimeRef.current = null;
            applyVideoTime(vid, target);
          }
        }}
        onDurationChange={(e) => {
          const vid = e.currentTarget;
          if (Number.isFinite(vid.duration) && vid.duration > 0) {
            setDuration(vid.duration);
          }
        }}
        onSeeked={(e) => {
          inFlightSeekTargetRef.current = null;
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onTimeUpdate={(e) => {
          const vid = e.currentTarget;
          if (inFlightSeekTargetRef.current === null) {
            setCurrentTime(vid.currentTime);
          }
          if (vid.buffered.length > 0 && vid.duration > 0) {
            const bufferedEnd = vid.buffered.end(vid.buffered.length - 1);
            setBufferedPercent(
              Math.min(100, Math.max(0, (bufferedEnd / vid.duration) * 100)),
            );
          }
        }}
        onProgress={(e) => {
          const vid = e.currentTarget;
          if (vid.buffered.length > 0 && vid.duration > 0) {
            const bufferedEnd = vid.buffered.end(vid.buffered.length - 1);
            setBufferedPercent(
              Math.min(100, Math.max(0, (bufferedEnd / vid.duration) * 100)),
            );
          }
        }}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
          scheduleHideControls();
        }}
        onPause={() => {
          setIsPlaying(false);
          setControlsVisible(true);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setControlsVisible(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onError={() => onError?.()}
        className="w-full h-full max-h-full object-contain"
      />

      {/* Interactive Click / Double-Click Overlay */}
      <div
        onClick={handleSurfaceClick}
        onDoubleClick={handleSurfaceDoubleClick}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      {/* Buffering Indicator */}
      {isBuffering && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-white animate-spin" />
          </div>
        </div>
      )}

      {/* Center Play Overlay when Paused */}
      {!isPlaying && !isBuffering && !seekFeedback && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            togglePlayPause();
          }}
          aria-label="Play video"
          className="absolute z-20 w-16 h-16 rounded-full bg-indigo-600/90 hover:bg-indigo-500 text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Play className="w-7 h-7 fill-current ml-0.5" />
        </button>
      )}

      {/* YouTube-Style Left/Right Seek Feedback Pill */}
      {seekFeedback && (
        <div
          key={seekFeedback.seq}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 z-20 flex flex-col items-center justify-center gap-1 w-24 h-24 rounded-full bg-black/65 backdrop-blur-md text-white animate-in fade-in zoom-in-90 duration-150 ${
            seekFeedback.direction === "backward"
              ? "left-[14%] sm:left-[18%]"
              : "right-[14%] sm:right-[18%]"
          }`}
        >
          {seekFeedback.direction === "backward" ? (
            <Rewind className="w-6 h-6 fill-current" />
          ) : (
            <FastForward className="w-6 h-6 fill-current" />
          )}
          <span className="text-xs font-bold tracking-wide">
            {seekFeedback.direction === "backward" ? "-" : "+"}
            {seekFeedback.seconds}s
          </span>
        </div>
      )}

      {/* Bottom Controls Overlay */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-10 pb-2.5 px-3 sm:px-4 transition-opacity duration-200 ${
          controlsVisible || !isPlaying || isScrubbing
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Timeline Scrubber with Hover Thumbnail Preview */}
        <div
          ref={progressBarRef}
          onPointerMove={handleTimelinePointerMove}
          onPointerLeave={() => {
            if (!isScrubbing) setHoverInfo(null);
          }}
          onPointerDown={handleTimelinePointerDown}
          role="slider"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          className="relative h-5 flex items-center cursor-pointer group/bar touch-none"
        >
          {/* Floating Timeline Timestamp Tooltip (thumbnail preview commented out) */}
          <div
            style={{
              left: hoverInfo ? `${hoverInfo.leftPx}px` : "0px",
            }}
            className={`pointer-events-none absolute bottom-7 -translate-x-1/2 flex flex-col items-center transition-opacity duration-100 ${
              hoverInfo && duration > 0 ? "opacity-100" : "opacity-0 invisible"
            }`}
          >
            {/* <div className="w-40 aspect-video rounded-lg overflow-hidden border-2 border-white/80 bg-slate-950 shadow-2xl relative">
              <video
                ref={previewVideoRef}
                src={src}
                muted
                playsInline
                preload="metadata"
                onSeeked={handlePreviewSeeked}
                className="w-full h-full object-cover"
              />
              {isPreviewLoading && (
                <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                </div>
              )}
            </div> */}
            <span className="px-2 py-0.5 rounded bg-black/85 text-white text-[11px] font-bold tabular-nums shadow">
              {hoverInfo ? formatVideoTime(hoverInfo.time) : "0:00"}
            </span>
          </div>

          {/* Track */}
          <div className="relative w-full h-1 group-hover/bar:h-1.5 bg-white/25 rounded-full transition-all overflow-visible">
            {/* Buffered */}
            <div
              className="absolute inset-y-0 left-0 bg-white/40 rounded-full"
              style={{ width: `${bufferedPercent}%` }}
            />
            {/* Hover indicator */}
            {hoverInfo && (
              <div
                className="absolute inset-y-0 left-0 bg-white/30 rounded-full"
                style={{ width: `${hoverInfo.ratio * 100}%` }}
              />
            )}
            {/* Played */}
            <div
              className="absolute inset-y-0 left-0 bg-indigo-500 rounded-full"
              style={{ width: `${playedPercent}%` }}
            />
            {/* Scrubber Handle */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-indigo-400 border-2 border-white shadow scale-0 group-hover/bar:scale-100 transition-transform"
              style={{ left: `${playedPercent}%` }}
            />
          </div>
        </div>

        {/* Control Buttons Row */}
        <div className="flex items-center justify-between gap-2 pt-1 text-white">
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Play / Pause */}
            <Tooltip content={isPlaying ? "Pause (K)" : "Play (K)"}>
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
              </button>
            </Tooltip>

            {/* Rewind 10s */}
            <Tooltip content="Backward 10s (← / J)">
              <button
                type="button"
                onClick={() => seekBy(-10)}
                aria-label="Backward 10 seconds"
                className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg hover:bg-white/15 text-[11px] font-bold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>10s</span>
              </button>
            </Tooltip>

            {/* Forward 10s */}
            <Tooltip content="Forward 10s (→ / L)">
              <button
                type="button"
                onClick={() => seekBy(10)}
                aria-label="Forward 10 seconds"
                className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg hover:bg-white/15 text-[11px] font-bold transition cursor-pointer"
              >
                <span>10s</span>
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </Tooltip>

            {/* Volume */}
            <div className="flex items-center gap-1 group/vol">
              <Tooltip content={isMuted ? "Unmute (M)" : "Mute (M)"}>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </Tooltip>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                onPointerUp={(e) => e.currentTarget.blur()}
                aria-label="Volume"
                className="hidden sm:block w-16 accent-indigo-500 cursor-pointer h-1"
              />
            </div>

            {/* Timestamp */}
            <span className="text-[11px] sm:text-xs font-medium text-slate-200 tabular-nums ml-1">
              {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 relative">
            {/* Playback Speed */}
            <div className="relative">
              <Tooltip content="Playback speed">
                <button
                  type="button"
                  onClick={() => setIsSpeedMenuOpen((o) => !o)}
                  aria-label="Playback speed"
                  className="px-2 py-1 rounded-lg hover:bg-white/15 text-xs font-bold tabular-nums transition cursor-pointer"
                >
                  {playbackRate}x
                </button>
              </Tooltip>

              {isSpeedMenuOpen && (
                <div className="absolute right-0 bottom-9 bg-slate-900/95 border border-white/15 rounded-xl py-1 shadow-xl min-w-[76px] backdrop-blur-md">
                  {PLAYBACK_RATES.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => handleRateChange(rate)}
                      className={`w-full px-3 py-1.5 text-left text-xs font-semibold transition cursor-pointer ${
                        playbackRate === rate
                          ? "bg-indigo-600 text-white"
                          : "text-slate-200 hover:bg-white/10"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <Tooltip
              content={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
            >
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={
                  isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                }
                className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
