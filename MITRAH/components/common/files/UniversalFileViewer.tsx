"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import {
  FileText,
  Presentation,
  Image as ImageIcon,
  Video,
  Loader2,
  AlertCircle,
  Download,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import {
  fetchFileBlobUrl,
  isDocumentFile,
  isImageFile,
  isPdfFile,
  isPresentationFile,
  isVideoFile,
} from "@/common/files/preview";
import { downloadFileFromUrl } from "@/common/files/download";
import { DocViewKitViewer } from "./DocViewKitViewer";
import { VideoPlayer } from "./VideoPlayer";

export interface UniversalFileViewerProps {
  url?: string | null;
  fileName: string;
  contentType?: string;
  height?: string | number;
  className?: string;
  onDownload?: () => void;
  /** Whether to show a download button inside the dark toolbar (defaults to false) */
  showDownloadButton?: boolean;
  /** Whether to show print button in viewer toolbar (defaults to false) */
  showPrint?: boolean;
}

type ViewerType = "document" | "image" | "video" | "fallback";

export const UniversalFileViewer: React.FC<UniversalFileViewerProps> = ({
  url,
  fileName,
  contentType,
  height = "600px",
  className = "",
  onDownload,
  showDownloadButton = false,
  showPrint = false,
}) => {
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(url && url.trim()),
  );
  const [error, setError] = useState<string | null>(() =>
    !url || !url.trim() ? "No file URL provided for preview." : null,
  );
  const [retryKey, setRetryKey] = useState<number>(0);

  // Loaded data representations
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [rawBlob, setRawBlob] = useState<Blob | null>(null);

  // Image zoom & fullscreen state
  const [imageZoom, setImageZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);
  const viewerContainerRef = useRef<HTMLDivElement | null>(null);
  const isFullscreenRef = useRef<boolean>(false);

  // Determine viewer mode from filename and contentType
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  let viewerType: ViewerType = "fallback";

  if (
    isPdfFile(fileName, contentType) ||
    ext === "docx" ||
    ext === "doc" ||
    isDocumentFile(fileName, contentType) ||
    isPresentationFile(fileName, contentType) ||
    ext === "pptx" ||
    ext === "ppt" ||
    ext === "xlsx" ||
    ext === "xls"
  ) {
    viewerType = "document";
  } else if (isImageFile(fileName, contentType)) {
    viewerType = "image";
  } else if (isVideoFile(fileName, contentType)) {
    viewerType = "video";
  }

  const handleDownload = async () => {
    if (onDownload) {
      onDownload();
      return;
    }
    if (url) {
      await downloadFileFromUrl(url, { preferredFileName: fileName });
    }
  };

  useEffect(() => {
    if (!url || !url.trim()) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const cleanupPreviousBlob = () => {
      if (
        activeBlobUrlRef.current &&
        activeBlobUrlRef.current.startsWith("blob:")
      ) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };

    cleanupPreviousBlob();

    const loadContent = async () => {
      try {
        setError(null);
        const cleanUrl = url.trim();
        const isDirectVideoUrl =
          viewerType === "video" &&
          (cleanUrl.startsWith("blob:") ||
            cleanUrl.toLowerCase().includes("/uploads/"));

        if (isDirectVideoUrl) {
          setBlobUrl(cleanUrl);
          setRawBlob(null);
          setLoading(false);
        } else if (
          viewerType === "document" ||
          viewerType === "image" ||
          viewerType === "video"
        ) {
          const { blobUrl: objectUrl, blob } = await fetchFileBlobUrl(
            cleanUrl,
            abortController.signal,
          );
          activeBlobUrlRef.current = objectUrl;
          setBlobUrl(objectUrl);
          setRawBlob(blob);
          setLoading(false);
        } else {
          // Fallback: directly ready with interactive download card
          setLoading(false);
        }
      } catch (err: unknown) {
        if (abortController.signal.aborted) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load file preview.";
        setError(msg);
        setLoading(false);
      }
    };

    loadContent();

    return () => {
      abortController.abort();
      cleanupPreviousBlob();
    };
  }, [url, viewerType, retryKey]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setRetryKey((prev) => prev + 1);
  };

  const toggleFullscreen = useCallback(async () => {
    const container = viewerContainerRef.current;
    if (!container) return;

    const isCurrentlyFs =
      Boolean(document.fullscreenElement) || isFullscreenRef.current;

    if (isCurrentlyFs) {
      if (document.fullscreenElement) {
        try {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if (
            (
              document as unknown as {
                webkitExitFullscreen?: () => Promise<void>;
              }
            ).webkitExitFullscreen
          ) {
            await (
              document as unknown as {
                webkitExitFullscreen: () => Promise<void>;
              }
            ).webkitExitFullscreen();
          }
        } catch (e) {
          console.warn("Failed to exit native fullscreen:", e);
        }
      }
      isFullscreenRef.current = false;
      setIsFullscreen(false);
      return;
    }

    const elWithFs = container as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
      mozRequestFullScreen?: () => Promise<void>;
      msRequestFullscreen?: () => Promise<void>;
    };

    const requestFs =
      elWithFs.requestFullscreen ||
      elWithFs.webkitRequestFullscreen ||
      elWithFs.mozRequestFullScreen ||
      elWithFs.msRequestFullscreen;

    if (typeof requestFs === "function") {
      try {
        await requestFs.call(elWithFs);
        isFullscreenRef.current = true;
        setIsFullscreen(true);
        return;
      } catch (err) {
        console.warn(
          "Native fullscreen failed or rejected, falling back to CSS fullscreen:",
          err,
        );
      }
    }

    isFullscreenRef.current = true;
    setIsFullscreen(true);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      const isNative = Boolean(
        document.fullscreenElement &&
        (document.fullscreenElement === viewerContainerRef.current ||
          viewerContainerRef.current?.contains(document.fullscreenElement)),
      );

      if (isNative) {
        isFullscreenRef.current = true;
        setIsFullscreen(true);
      } else if (!isNative && isFullscreenRef.current) {
        isFullscreenRef.current = false;
        setIsFullscreen(false);
      }
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        onFullscreenChange,
      );
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreenRef.current) {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleFullscreen]);

  useEffect(() => {
    if (isFullscreen) {
      document.body.classList.add("dvk-fullscreen-active");
    } else {
      document.body.classList.remove("dvk-fullscreen-active");
    }
    return () => {
      document.body.classList.remove("dvk-fullscreen-active");
    };
  }, [isFullscreen]);

  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  const isPdf = isPdfFile(fileName, contentType);
  const isPpt =
    isPresentationFile(fileName, contentType) ||
    ext === "pptx" ||
    ext === "ppt";
  const isSpreadsheet = ext === "xlsx" || ext === "xls";

  return (
    <div
      ref={viewerContainerRef}
      className={`relative w-full rounded-2xl shadow-sm flex flex-col overflow-hidden ${isSpreadsheet ? "bg-white border border-slate-200 text-slate-800" : "bg-slate-900 border border-slate-800 text-slate-100"} ${
        isFullscreen
          ? "!fixed !inset-0 !z-[9999] !w-screen !h-screen !max-w-none !max-h-none !m-0 !rounded-none !border-0"
          : ""
      } ${className}`}
      style={{ height: isFullscreen ? "100vh" : resolvedHeight }}
    >
      {/* ── Toolbar Header ── */}
      <div
        className={`px-4 py-2.5 border-b flex items-center justify-between gap-3 text-xs shrink-0 ${isSpreadsheet ? "bg-slate-50 border-slate-200" : "bg-slate-800/90 border-slate-700/80"}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isPdf && <FileText className="w-4 h-4 text-rose-400 shrink-0" />}
          {isPpt && (
            <Presentation className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          {!isPdf && !isPpt && viewerType === "document" && (
            <FileText className="w-4 h-4 text-blue-400 shrink-0" />
          )}
          {viewerType === "image" && (
            <ImageIcon className="w-4 h-4 text-cyan-400 shrink-0" />
          )}
          {viewerType === "video" && (
            <Video className="w-4 h-4 text-violet-400 shrink-0" />
          )}
          {viewerType === "fallback" && (
            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
          )}

          <span
            className={`font-semibold truncate ${isSpreadsheet ? "text-slate-700" : "text-slate-200"}`}
          >
            {fileName}
          </span>
          <span
            className={`uppercase text-[10px] font-bold px-1.5 py-0.5 rounded ${isSpreadsheet ? "bg-slate-200 text-slate-600" : "bg-slate-700 text-slate-300"}`}
          >
            {ext || "FILE"}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {viewerType === "image" && (
            <div className="flex items-center gap-1 bg-slate-700/60 rounded-lg p-0.5">
              <Tooltip content="Zoom Out">
                <button
                  type="button"
                  onClick={() =>
                    setImageZoom((prev) => Math.max(0.5, prev - 0.25))
                  }
                  className="p-1 hover:bg-slate-600 rounded text-slate-300 cursor-pointer"
                  aria-label="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
              <span className="text-[10px] font-mono px-1">
                {Math.round(imageZoom * 100)}%
              </span>
              <Tooltip content="Zoom In">
                <button
                  type="button"
                  onClick={() =>
                    setImageZoom((prev) => Math.min(3, prev + 0.25))
                  }
                  className="p-1 hover:bg-slate-600 rounded text-slate-300 cursor-pointer"
                  aria-label="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
              <Tooltip content="Reset Zoom">
                <button
                  type="button"
                  onClick={() => setImageZoom(1)}
                  className="px-1.5 py-0.5 text-[10px] hover:bg-slate-600 rounded text-slate-300 cursor-pointer"
                  aria-label="Reset"
                >
                  100%
                </button>
              </Tooltip>
              <div className="w-px h-3.5 bg-slate-600 mx-0.5" />
              <Tooltip
                content={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-1 hover:bg-slate-600 rounded text-slate-300 cursor-pointer"
                  aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </Tooltip>
            </div>
          )}

          {showDownloadButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              leftIcon={<Download className="w-3.5 h-3.5" />}
              className="py-1 px-2.5 text-xs bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
            >
              Download
            </Button>
          )}
        </div>
      </div>

      {/* ── Content View Area ── */}
      <div
        className={`relative flex-1 min-h-0 w-full overflow-hidden flex flex-col items-center justify-center ${isSpreadsheet ? "bg-white" : "bg-slate-950"}`}
      >
        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
            <p className="text-xs font-semibold text-slate-300">
              Loading {fileName}...
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center p-8 text-center max-w-md">
            <AlertCircle className="w-10 h-10 text-rose-400 mb-3" />
            <h4 className="text-sm font-bold text-white">
              Preview unavailable
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">{error}</p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                className="bg-slate-800 border-slate-700 text-white"
              >
                Retry
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownload}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                Download File
              </Button>
            </div>
          </div>
        )}

        {/* 1. DocViewKit Unified Engine (PDF, DOCX, DOC, PPTX, PPT, XLSX) */}
        {!loading &&
          !error &&
          viewerType === "document" &&
          (rawBlob || blobUrl) && (
            <div
              className={`w-full h-full min-h-0 ${
                isSpreadsheet
                  ? "overflow-hidden bg-white"
                  : "overflow-auto overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              }`}
            >
              <DocViewKitViewer
                file={rawBlob || blobUrl!}
                fileName={fileName}
                contentType={contentType}
                height="100%"
                theme="dark"
                showPrint={showPrint}
                onDownload={handleDownload}
              />
            </div>
          )}

        {/* 2. Image Viewer */}
        {!loading && !error && viewerType === "image" && blobUrl && (
          <div className="w-full h-full min-h-0 overflow-hidden flex items-center justify-center p-4 bg-slate-950/80">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blobUrl}
              alt={fileName}
              style={{
                transform: `scale(${imageZoom})`,
                transformOrigin: "center center",
                transition: "transform 0.15s ease",
              }}
              className="max-w-full max-h-full object-contain rounded-lg shadow-xl"
            />
          </div>
        )}

        {/* 3. Video Player (YouTube-style timeline thumbnail preview & skip controls) */}
        {!loading && !error && viewerType === "video" && blobUrl && (
          <VideoPlayer
            key={blobUrl}
            src={blobUrl}
            title={fileName}
            allowDownload={Boolean(showDownloadButton || onDownload)}
            onError={() =>
              setError("Unable to play this video. Try downloading the file.")
            }
          />
        )}

        {/* 4. Fallback */}
        {!loading && !error && viewerType === "fallback" && (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-900/90">
            <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center mb-4 text-indigo-400 shadow-inner">
              <FileText className="w-8 h-8 text-cyan-400" />
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white mb-1">
              {fileName}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
              {showDownloadButton
                ? "This file is stored in your learning resources and ready for direct access."
                : "This file format cannot be previewed directly in the browser."}
            </p>

            {showDownloadButton && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleDownload}
                  leftIcon={<Download className="w-4 h-4" />}
                  className="shadow-lg shadow-indigo-600/30"
                >
                  Download {fileName}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UniversalFileViewer;
