"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  checkShopExists,
  getBackupCopied,
  getShopId,
  isValidShopUuid,
  markBackupCopied,
  setShopId,
} from "@/lib/api";
import { exportRoznamchaCsv } from "@/lib/format";
import { useToast } from "@/components/Toasts";
import type { LedgerFeedTransaction } from "@/lib/types";

interface DukaanBackupCardProps {
  transactions: LedgerFeedTransaction[];
}

function maskShopCode(code: string): string {
  const s = code.trim();
  if (s.length <= 10) return "••••••••";
  return `${s.slice(0, 4)}••••-••••-${s.slice(-4)}`;
}

export default function DukaanBackupCard({ transactions }: DukaanBackupCardProps) {
  const [shopId, setLocalShopId] = useState<string>("");
  const [revealCode, setRevealCode] = useState(false);
  const [backupCopied, setBackupCopied] = useState(true);
  const [copySuccessMsg, setCopySuccessMsg] = useState<string | null>(null);

  const [expanded, setExpanded] = useState(false);
  const [restoreInput, setRestoreInput] = useState("");
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const cancelRestoreRef = useRef<HTMLButtonElement | null>(null);
  const toast = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalShopId(getShopId());
      setBackupCopied(getBackupCopied());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!confirmOpen) return;
    const timer = setTimeout(() => {
      cancelRestoreRef.current?.focus();
    }, 10);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !restoring) {
        e.preventDefault();
        setConfirmOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [confirmOpen, restoring]);

  const handleCopyCode = async () => {
    const fullCode = shopId || getShopId();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullCode);
      } else {
        const ta = document.createElement("textarea");
        ta.value = fullCode;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    } catch {
      // fallback: still mark copied if user interacted
    }
    markBackupCopied();
    setBackupCopied(true);
    toast.success("Backup code copy ho gaya — kisi safe jagah likh lein");
    setCopySuccessMsg(
      "Copy ho gaya — code kisi safe jagah likh lein / WhatsApp pe khud ko bhej lein"
    );
  };

  const handleRequestRestore = () => {
    setRestoreError(null);
    const trimmed = restoreInput.trim();
    if (!isValidShopUuid(trimmed)) {
      setRestoreError("Ye code sahi nahi lag raha — poora code paste karein");
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmRestore = async () => {
    const candidate = restoreInput.trim();
    if (!isValidShopUuid(candidate)) {
      setConfirmOpen(false);
      setRestoreError("Ye code sahi nahi lag raha — poora code paste karein");
      return;
    }
    setRestoring(true);
    setRestoreError(null);
    try {
      const check = await checkShopExists(candidate);
      if (!check.exists) {
        setConfirmOpen(false);
        setRestoreError(
          "Ye code kisi dukaan se match nahi karta — code dobara check karein"
        );
        toast.error("Restore nahi hua — ye code kisi dukaan se match nahi karta");
        return;
      }
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("khata_restored_notice", "1");
      }
      setShopId(candidate);
      window.location.reload();
    } catch (err) {
      setConfirmOpen(false);
      const restoreMsg =
        err instanceof Error
          ? `Dukaan check nahi ho saki: ${err.message}`
          : "Network masla — aapki mojooda dukaan mehfooz hai.";
      setRestoreError(restoreMsg);
      toast.error(`Restore nahi hua — ${restoreMsg}`);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <section
      data-testid="dukaan-backup-card"
      className="khata-card-shadow rounded-2xl border border-[#E6E3DC] bg-white"
    >
      {/* Compact header — expands to the full backup/restore tools */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0A513B] ring-1 ring-emerald-100">
          <KeyRound className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold tracking-tight text-[#1C1917]">
            Dukaan Backup
            {!backupCopied && (
              <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200 align-middle">
                Backup nahi liya
              </span>
            )}
          </span>
          <span className="block truncate text-xs font-medium text-[#78716C]">
            Dukaan code sambhal ke rakhein — phone/browser badle to khata wapas milega
          </span>
        </span>
        <code className="hidden sm:block shrink-0 rounded-lg bg-[#F7F7F5] px-2 py-1 font-mono text-[11px] font-bold text-[#78716C]">
          {shopId ? maskShopCode(shopId) : "••••-••••"}
        </code>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#57534E] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded && (
      <div className="khata-fade-up space-y-4 border-t border-[#F1EFE9] px-4 pb-4 pt-3.5">
      <p className="text-xs leading-relaxed text-[#78716C]">
        Ye code aapki dukaan ki chabi hai. Browser ya phone badla to ye code daal ke dukaan wapas milegi. Code kisi ko mat dein — jiske paas code hai, uske paas aapka khata hai.
      </p>

      {/* Gentle non-blocking reminder if never copied */}
      {!backupCopied && (
        <div
          data-testid="backup-amber-reminder"
          className="flex items-center gap-2 rounded-xl border border-amber-300/70 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
          <span>Backup abhi tak nahi liya — Code Copy Karein</span>
        </div>
      )}

      {/* Shop Code Display + Actions */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6E3DC] bg-[#F7F7F5] px-3 py-2.5">
          <code
            data-testid="shop-code-display"
            className="min-w-0 truncate font-mono text-xs font-bold text-[#1C1917] select-all"
          >
            {shopId ? (revealCode ? shopId : maskShopCode(shopId)) : "••••••••-••••-••••"}
          </code>
          <button
            type="button"
            onClick={() => setRevealCode((v) => !v)}
            data-testid="toggle-reveal-code"
            aria-label={revealCode ? "Dukaan code chhupayein" : "Poora dukaan code dekhein"}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E6E3DC] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#44403C] transition hover:bg-[#F1EFE9]"
          >
            {revealCode ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Chhupayein
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Poora dekhein
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="copy-shop-code-btn"
            onClick={handleCopyCode}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F6B4E] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#0A513B] active:scale-95 transition"
          >
            <Copy className="h-4 w-4 shrink-0" />
            Code Copy Karein
          </button>

          <button
            type="button"
            data-testid="backup-csv-btn"
            onClick={() => { exportRoznamchaCsv(transactions); toast.success("Backup CSV download ho gaya"); }}
            disabled={transactions.length === 0}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8D4CB] bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1C1917] shadow-sm hover:bg-[#F7F7F5] active:scale-95 transition disabled:opacity-50"
          >
            <Download className="h-4 w-4 shrink-0" />
            Backup Download Karein (CSV)
          </button>
        </div>

        {copySuccessMsg && (
          <div
            data-testid="copy-code-success"
            className="flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-950"
          >
            <Check className="h-4 w-4 shrink-0 text-[#15803D] mt-0.5" />
            <span>{copySuccessMsg}</span>
          </div>
        )}
      </div>

      {/* Restore Section */}
      <div className="border-t border-[#F1EFE9] pt-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#78716C]">
          <RotateCcw className="h-3.5 w-3.5 text-[#0F6B4E]" />
          Dukaan Wapas Lao
        </div>
        <label
          htmlFor="restore-shop-code-input"
          className="block text-xs font-semibold text-[#78716C]"
        >
          Dukaan Code yahan paste karein
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="restore-shop-code-input"
            data-testid="restore-shop-input"
            type="text"
            value={restoreInput}
            onChange={(e) => {
              setRestoreInput(e.target.value);
              if (restoreError) setRestoreError(null);
            }}
            placeholder="e.g. 8f3a1c2d-..."
            className="min-h-[48px] flex-1 rounded-xl border border-[#E6E3DC] bg-white px-3 py-2 font-mono text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F6B4E] focus:outline-none focus:ring-4 focus:ring-emerald-600/10 transition"
          />
          <button
            type="button"
            data-testid="restore-shop-btn"
            onClick={handleRequestRestore}
            className="min-h-[48px] inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F6B4E] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#0A513B] active:scale-95 transition"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            Dukaan Load Karein
          </button>
        </div>

        {restoreError && (
          <div
            data-testid="restore-error-msg"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-[#DC2626]"
          >
            {restoreError}
          </div>
        )}
      </div>

      </div>
      )}

      {/* Restore Confirmation Dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[1px] p-3 sm:p-4"
          onClick={() => {
            if (!restoring) setConfirmOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            data-testid="restore-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
            className="khata-fade-up w-full max-w-md rounded-2xl border border-[#E6E3DC] bg-white p-5 shadow-2xl space-y-4 mb-2 sm:mb-0"
          >
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-[#1C1917]">
                Dukaan Load Karein?
              </h3>
              <p className="text-sm leading-relaxed text-[#44403C]">
                Ye dukaan load hogi: is browser mein ab ye dukaan dikhegi. Pehle apni current dukaan ka CSV backup le lein, phir aage barhein.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                ref={cancelRestoreRef}
                type="button"
                disabled={restoring}
                onClick={() => setConfirmOpen(false)}
                data-testid="restore-confirm-cancel"
                className="min-h-[48px] flex-1 rounded-xl border border-[#D8D4CB] bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1C1917] shadow-sm hover:bg-[#F7F7F5] active:scale-95 transition disabled:opacity-50"
              >
                Pehle Backup Lein / Cancel
              </button>
              <button
                type="button"
                disabled={restoring}
                onClick={handleConfirmRestore}
                data-testid="restore-confirm-submit"
                className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F6B4E] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#0A513B] active:scale-95 transition disabled:opacity-70"
              >
                {restoring ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Check ho raha hai…
                  </>
                ) : (
                  "Haan, Dukaan Load Karein"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
