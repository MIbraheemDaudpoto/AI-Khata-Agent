"use client";

/**
 * Madad (help) modal — Nielsen heuristics #6 (recognition rather than recall)
 * and #10 (help & documentation). Tapping an example fills the command
 * input; it never auto-sends, so the shopkeeper stays in control (#3).
 */

import React, { useEffect, useRef } from "react";
import { CircleHelp, Keyboard, Mic, X } from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  onPickExample: (command: string) => void;
}

const COMMAND_GROUPS: { title: string; examples: string[] }[] = [
  {
    title: "Balance poochna",
    examples: ["Bilal Latifabad ka balance batao", "Haji Akram ka hisaab batao"],
  },
  {
    title: "Udhaar likhna",
    examples: [
      "Bilal ko 1000 ka atta likh do",
      "Ayesha Bibi ko 500 ka doodh aur cheeni udhaar likh do",
    ],
  },
  {
    title: "Wasooli (payment)",
    examples: ["Bilal ne 2000 jama kar diye", "Sadia Khan se 950 wasooli likh do"],
  },
  {
    title: "Kharch (roznamcha)",
    examples: ["Aaj 500 petrol aur 300 bhara kharch likh do"],
  },
  {
    title: "Naya customer",
    examples: ["Naya customer Abid Hussain, Latifabad, limit 5000 add karo"],
  },
  {
    title: "Aaj ka hisaab aur overdue",
    examples: ["Aaj ka hisaab batao", "Haji Akram ka WhatsApp reminder likho"],
  },
];

export default function HelpModal({ open, onClose, onPickExample }: HelpModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => closeRef.current?.focus(), 10);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[1px] p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Madad — misali commands"
        data-testid="help-modal"
        onClick={(e) => e.stopPropagation()}
        className="khata-fade-up flex max-h-[88dvh] w-full max-w-lg flex-col rounded-2xl border border-[#E6E3DC] bg-white shadow-2xl mb-2 sm:mb-0"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#F1EFE9] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0A513B] ring-1 ring-emerald-100">
              <CircleHelp className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold tracking-tight text-[#1C1917]">
                Madad — aise bolein ya likhein
              </h3>
              <p className="text-xs font-medium text-[#57534E]">
                Kisi misal par tap karein, woh likhne wali jagah mein aa jayegi.
                Bhejna aapke haath mein hai.
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Madad band karein"
            data-testid="help-close-btn"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6E3DC] bg-white text-[#44403C] transition hover:bg-[#F7F7F5]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="khata-scroll overflow-y-auto px-5 py-4 space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-950">
            <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B4E]" aria-hidden />
            <span>
              Mic wala bara button dabaa kar bolein, ya neeche likh kar bhejein.
              Har entry pehle draft mein dikhegi — “Theek hai” dabane par hi save
              hogi.
            </span>
          </div>

          {COMMAND_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <h4 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#57534E]">
                {group.title}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {group.examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    data-testid="help-example"
                    onClick={() => onPickExample(example)}
                    className="min-h-[44px] rounded-full border border-[#E6E3DC] bg-[#F7F7F5] px-3.5 py-2 text-left text-[13px] font-semibold text-[#1C1917] transition hover:border-emerald-300 hover:bg-emerald-50 active:scale-[0.98]"
                  >
                    “{example}”
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="space-y-1.5 border-t border-[#F1EFE9] pt-3">
            <h4 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#57534E]">
              <Keyboard className="h-3.5 w-3.5" aria-hidden />
              Keyboard shortcuts
            </h4>
            <ul className="space-y-1 text-[13px] font-medium text-[#44403C]">
              <li>
                <kbd className="rounded-md border border-[#D8D4CB] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[11px] font-bold">/</kbd>{" "}
                — likhne wali jagah par jayein
              </li>
              <li>
                <kbd className="rounded-md border border-[#D8D4CB] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[11px] font-bold">M</kbd>{" "}
                — mic shuru / band karein
              </li>
              <li>
                <kbd className="rounded-md border border-[#D8D4CB] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[11px] font-bold">Enter</kbd>{" "}
                — command bhejein
              </li>
              <li>
                <kbd className="rounded-md border border-[#D8D4CB] bg-[#F7F7F5] px-1.5 py-0.5 font-mono text-[11px] font-bold">Esc</kbd>{" "}
                — ye madad / koi bhi window band karein
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
