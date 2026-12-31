"use client";

import React, { useState } from "react";
import { AlertTriangle, Ban, Loader2, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Tooltip from "@/components/ui/Tooltip";

export interface CancelConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
  title?: string;
  subtitle?: string;
  details?: React.ReactNode;
  warningMessage?: React.ReactNode;
  reasonLabel?: string;
  reasonOptional?: boolean;
  reasonPlaceholder?: string;
  initialReason?: string;
  cancelText?: string;
  confirmText?: string;
  isLoading?: boolean;
}

export const CancelConfirmModal: React.FC<CancelConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Cancellation",
  subtitle,
  details,
  warningMessage,
  reasonLabel = "Cancellation Reason",
  reasonOptional = true,
  reasonPlaceholder = "Provide an optional reason for cancellation…",
  initialReason = "",
  cancelText = "Keep",
  confirmText = "Confirm Cancellation",
  isLoading = false,
}) => {
  const [reason, setReason] = useState(initialReason);

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="lg"
      showCloseButton={false}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-50 via-slate-50 to-white px-6 py-5 border-b border-amber-100/70 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
            <Ban className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        <Tooltip content="Close modal">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </Tooltip>
      </div>

      <div className="p-6 space-y-5">
        {details}

        {warningMessage && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/60 text-amber-800 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{warningMessage}</span>
          </div>
        )}

        {/* Cancellation Reason Textarea */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="cancellationReasonInput"
              className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
            >
              <span>{reasonLabel}</span>
              {reasonOptional && (
                <span className="text-slate-400 font-normal lowercase">
                  (optional)
                </span>
              )}
            </label>
          </div>
          <textarea
            id="cancellationReasonInput"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            placeholder={reasonPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-y min-h-[85px] leading-relaxed transition-all"
          />
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason)}
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-amber-600/25 active:scale-95 cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CancelConfirmModal;
