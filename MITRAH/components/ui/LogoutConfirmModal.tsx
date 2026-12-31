"use client";
import React, { useEffect, useCallback } from "react";
import { LogOut, X } from "lucide-react";
import Button from "./Button";
import Avatar from "./Avatar";
import { createPortal } from "react-dom";

export interface LogoutConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
  user?: {
    name?: string;
    email?: string;
    initials?: string;
    avatarUrl?: string;
    role?: string;
  };
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  user,
}) => {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    },
    [onClose, isLoading],
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const displayName = user?.name?.trim() || "";
  const displayEmail = user?.email?.trim() || "";
  const displayInitials =
    user?.initials?.trim() ||
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ||
    "MA";

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      aria-describedby="logout-modal-description"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm animate-modal-backdrop"
        onClick={() => !isLoading && onClose()}
        aria-hidden="true"
      />

      {/* Compact Horizontal Popup */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-900/15 border border-slate-100 p-5 sm:p-6 animate-modal-content">
        <button
          type="button"
          disabled={isLoading}
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5 pr-8">
          {user ? (
            <div className="relative shrink-0">
              <Avatar
                src={user.avatarUrl}
                initials={displayInitials}
                alt={displayName || "User avatar"}
                size="lg"
                className="ring-2 ring-slate-100 rounded-full"
              />
              <span
                className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-rose-500 text-white ring-2 ring-white flex items-center justify-center shadow-sm"
                aria-hidden="true"
              >
                <LogOut className="w-2.5 h-2.5" />
              </span>
            </div>
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3
              id="logout-modal-title"
              className="text-base font-bold text-slate-900 leading-snug"
            >
              Confirm Sign Out
            </h3>
            <p
              id="logout-modal-description"
              className="mt-1 text-sm text-slate-500 leading-snug"
            >
              Are you sure you want to sign out?
            </p>
            {(displayName || displayEmail) && (
              <p className="mt-2 inline-block rounded-lg bg-slate-50 border border-slate-200/70 px-2.5 py-1 text-xs text-slate-600 break-words">
                {displayName && (
                  <span className="font-semibold text-slate-800">
                    {displayName}
                  </span>
                )}
                {displayName && displayEmail && (
                  <span className="mx-1.5 text-slate-400">-</span>
                )}
                {displayEmail && (
                  <span className="text-slate-500">{displayEmail}</span>
                )}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={isLoading}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
  return createPortal(modalContent, document.body);
};

export default LogoutConfirmModal;
