"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Loader2,
  AlertCircle,
  RotateCcw,
  Download,
  Maximize2,
  Minimize2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import { fetchFileBlobUrl } from "@/common/files/preview";
import type { DocViewKitViewerElement } from "@docviewkit/viewer";

export interface DocViewKitViewerProps {
  /** Raw Blob, ArrayBuffer, or string URL */
  file: Blob | ArrayBuffer | string;
  /** File display name (e.g. presentation.pptx, document.docx, guide.pdf) */
  fileName: string;
  /** Optional MIME content-type */
  contentType?: string;
  /** Viewer container height (defaults to 100%) */
  height?: string | number;
  /** Theme preference: light, dark, or auto */
  theme?: "light" | "dark" | "auto";
  /** Container CSS classes */
  className?: string;
  /** Whether to show the print button in toolbar (defaults to false) */
  showPrint?: boolean;
  /** Download callback for fallback card */
  onDownload?: () => void;
  /** Optional error callback */
  onError?: (errorMessage: string) => void;
}

function ensureFileExtension(name: string, contentType?: string): string {
  if (name.includes(".")) return name;
  const ct = (contentType || "").toLowerCase();
  if (ct.includes("pdf")) return `${name}.pdf`;
  if (ct.includes("wordprocessingml") || ct.includes("docx"))
    return `${name}.docx`;
  if (ct.includes("msword")) return `${name}.doc`;
  if (ct.includes("presentationml") || ct.includes("pptx"))
    return `${name}.pptx`;
  if (ct.includes("powerpoint") || ct.includes("ppt")) return `${name}.ppt`;
  if (ct.includes("spreadsheetml") || ct.includes("xlsx"))
    return `${name}.xlsx`;
  if (ct.includes("excel") || ct.includes("xls")) return `${name}.xls`;
  return `${name}.docx`;
}

const candidateMap: Record<string, string> = {
  "legacy-office": "/docviewkit/office-viewer-legacy-office.wasm",
  wps: "/docviewkit/office-viewer-legacy-office.wasm",
  pdf: "/docviewkit/office-viewer-pdf.wasm",
  iwork: "/docviewkit/office-viewer-pdf.wasm",
  odf: "/docviewkit/office-viewer-odf.wasm",
  xps: "/docviewkit/office-viewer-xps.wasm",
  ofd: "/docviewkit/office-viewer-ofd.wasm",
};

const injectToolbarScrollStyles = (viewer: HTMLElement) => {
  const shadow = viewer.shadowRoot;
  if (!shadow) return;

  const styleId = "docviewkit-toolbar-scroll-style";
  if (!shadow.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      /* Ensure toolbar can smoothly scroll horizontally on narrow screens without cutting off buttons */
      .toolbar {
        overflow-x: auto !important;
        scrollbar-width: none !important;
        -webkit-overflow-scrolling: touch;
      }
      .toolbar::-webkit-scrollbar {
        display: none !important;
      }
    `;
    shadow.appendChild(style);
  }
};

export const DocViewKitViewer: React.FC<DocViewKitViewerProps> = ({
  file,
  fileName,
  contentType,
  height = "100%",
  theme = "light",
  className = "",
  showPrint = false,
  onDownload,
  onError,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingStage, setLoadingStage] = useState<string>(
    "Initializing DocViewKit engine...",
  );
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const viewerRef = useRef<DocViewKitViewerElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isFullscreenRef = useRef<boolean>(false);

  const resolvedFileName = ensureFileExtension(fileName, contentType);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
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

    // Try native fullscreen first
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

    // CSS fullscreen fallback (for iOS Safari, sandboxed iframes, etc.)
    isFullscreenRef.current = true;
    setIsFullscreen(true);
  }, []);

  // Listen to native fullscreen changes (e.g. Esc key or browser UI)
  useEffect(() => {
    const onFullscreenChange = () => {
      const isNative = Boolean(
        document.fullscreenElement &&
        (document.fullscreenElement === containerRef.current ||
          document.fullscreenElement === viewerRef.current ||
          containerRef.current?.contains(document.fullscreenElement)),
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

  // Exit CSS fullscreen on Esc key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreenRef.current) {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleFullscreen]);

  // Manage body class for modal escape when in fullscreen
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

  // Periodic/mount injection to guarantee toolbar scroll styles are in place
  useEffect(() => {
    const setupViewer = () => {
      const viewer = viewerRef.current;
      if (!viewer) return;
      injectToolbarScrollStyles(viewer);
    };

    setupViewer();
    const t1 = setTimeout(setupViewer, 100);
    const t2 = setTimeout(setupViewer, 400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [retryKey]);

  useEffect(() => {
    let isCancelled = false;
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    const currentViewer = viewerRef.current;
    let createdBlobUrl: string | null = null;

    const initAndRender = async () => {
      try {
        setLoading(true);
        setError(null);
        setLoadingStage("Loading DocViewKit components...");

        // Ensure custom element registration in browser
        await import("@docviewkit/viewer");
        if (customElements.get("docviewkit-viewer") === undefined) {
          await customElements.whenDefined("docviewkit-viewer");
        }

        if (isCancelled || abortController.signal.aborted) return;

        const currentEl = viewerRef.current;
        if (currentEl) {
          injectToolbarScrollStyles(currentEl);
        }

        // Resolve file into File / Blob object
        setLoadingStage("Preparing document data...");
        let sourceFile: File | Blob;

        if (file instanceof Blob) {
          sourceFile = new File([file], resolvedFileName, {
            type: file.type || contentType || "application/octet-stream",
          });
        } else if (file instanceof ArrayBuffer) {
          sourceFile = new File([file], resolvedFileName, {
            type: contentType || "application/octet-stream",
          });
        } else if (typeof file === "string") {
          // Use fetchFileBlobUrl to ensure API baseURL and authorization tokens are attached
          const {
            blob,
            blobUrl,
            contentType: fetchedCt,
          } = await fetchFileBlobUrl(file, abortController.signal);
          createdBlobUrl = blobUrl;
          sourceFile = new File([blob], resolvedFileName, {
            type:
              blob.type ||
              fetchedCt ||
              contentType ||
              "application/octet-stream",
          });
        } else {
          throw new Error("Invalid file source provided to DocViewKit.");
        }

        if (isCancelled || abortController.signal.aborted) return;

        setLoadingStage("Rendering document...");

        const viewer = viewerRef.current;
        if (!viewer) {
          throw new Error("DocViewKit viewer element not available.");
        }

        // Configure engine with statically-hosted local Wasm files and format pack
        viewer.config = {
          theme,
          engine: {
            execution: "inline",
            wasm: "/docviewkit/office-viewer-core.wasm",
            calculationWasm: "/docviewkit/office-viewer-calc.wasm",
            formatPack: async () => ({
              async load(candidate: string) {
                const wasmPath = candidateMap[candidate];
                if (wasmPath) {
                  return wasmPath;
                }
                throw new Error(
                  `Unsupported format pack candidate: ${candidate}`,
                );
              },
            }),
          },
          features: {
            search: true,
            navigation: true,
            zoom: true,
            print: showPrint,
            fullscreen: false, // Handled via React toolbar-end slot
            pageMode: true,
            hyperlinks: true,
          },
        };

        // Open the document
        await viewer.open(sourceFile);

        if (!isCancelled) {
          setLoading(false);
        }
      } catch (err: unknown) {
        if (isCancelled || abortController.signal.aborted) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to render document with DocViewKit.";
        console.error("[DocViewKitViewer Error]:", err);
        setError(msg);
        setLoading(false);
        onError?.(msg);
      }
    };

    const handleDocError = (e: Event) => {
      const custom = e as CustomEvent;
      console.error("[docviewkit-error event]:", custom?.detail);
      const detailMsg =
        custom?.detail?.cause?.message || "Document rendering failed.";
      setError(detailMsg);
      setLoading(false);
    };

    const handleDocReady = () => {
      setLoading(false);
      const currentEl = viewerRef.current;
      if (currentEl) {
        injectToolbarScrollStyles(currentEl);
      }
    };

    if (currentViewer) {
      currentViewer.addEventListener("docviewkit-error", handleDocError);
      currentViewer.addEventListener("docviewkit-ready", handleDocReady);
    }

    initAndRender();

    return () => {
      isCancelled = true;
      abortController.abort();
      if (createdBlobUrl && createdBlobUrl.startsWith("blob:")) {
        URL.revokeObjectURL(createdBlobUrl);
      }
      if (currentViewer) {
        currentViewer.removeEventListener("docviewkit-error", handleDocError);
        currentViewer.removeEventListener("docviewkit-ready", handleDocReady);
        try {
          currentViewer.close().catch(() => {});
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [
    file,
    resolvedFileName,
    contentType,
    theme,
    showPrint,
    retryKey,
    onError,
    toggleFullscreen,
  ]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setRetryKey((prev) => prev + 1);
  };

  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex flex-col overflow-hidden bg-slate-900 ${
        isFullscreen
          ? "!fixed !inset-0 !z-[9999] !w-screen !h-screen !max-w-none !max-h-none !m-0 !rounded-none"
          : ""
      } ${className}`}
      style={{
        height: isFullscreen ? "100vh" : resolvedHeight,
        minHeight: isFullscreen ? "100vh" : "320px",
      }}
    >
      {/* Loading Overlay */}
      {loading && !error && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-slate-900/90 backdrop-blur-xs text-slate-300">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
          <div className="text-center space-y-1">
            <p className="text-xs font-semibold text-slate-200">
              {loadingStage}
            </p>
            <p className="text-[11px] text-slate-400 font-mono truncate max-w-sm px-4">
              {resolvedFileName}
            </p>
          </div>
        </div>
      )}

      {/* Error View */}
      {error && !loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-8 text-center bg-slate-900 text-slate-100">
          <AlertCircle className="w-10 h-10 text-rose-400 mb-3" />
          <h4 className="text-sm font-bold text-white">
            DocViewKit Preview Failed
          </h4>
          <p className="text-xs text-slate-400 mt-1 mb-5 max-w-md">{error}</p>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
            >
              Retry
            </Button>
            {onDownload && (
              <Button
                variant="primary"
                size="sm"
                onClick={onDownload}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                Download File
              </Button>
            )}
          </div>
        </div>
      )}

      {/* DocViewKit Web Component Custom Element */}
      <docviewkit-viewer
        ref={viewerRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          flex: 1,
        }}
      >
        <button
          slot="toolbar-end"
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4 text-indigo-400" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      </docviewkit-viewer>
    </div>
  );
};

export default DocViewKitViewer;
