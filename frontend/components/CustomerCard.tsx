"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { deleteCustomer, updateCustomer } from "@/lib/api";
import { maskPhone } from "@/lib/format";
import { useToast } from "@/components/Toasts";
import type { Customer } from "@/lib/types";

interface CustomerCardProps {
  customer: Customer;
  highlighted?: boolean;
  onAskBalance: (customer: Customer) => void;
  onSelectCustomer?: (customer: Customer) => void;
  onMutated?: (customerId?: string) => Promise<void> | void;
  onDeletedToast?: (message: string) => void;
}

export default function CustomerCard({
  customer,
  highlighted = false,
  onAskBalance,
  onSelectCustomer,
  onMutated,
  onDeletedToast,
}: CustomerCardProps) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState(customer.phone || "");
  const [limitInput, setLimitInput] = useState(String(customer.creditLimit || 5000));
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (highlighted && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [highlighted]);
  const ratio =
    customer.creditLimit > 0
      ? Math.min(100, Math.round((customer.currentBalance / customer.creditLimit) * 100))
      : 0;
  const overLimit = customer.currentBalance > customer.creditLimit;
  const nearLimit = !overLimit && ratio >= 80;
  const initials = customer.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div
      ref={cardRef}
      data-highlighted={highlighted ? "true" : undefined}
      role={onSelectCustomer ? "button" : undefined}
      tabIndex={onSelectCustomer ? 0 : undefined}
      onClick={() => {
        if (!editing && !confirmingDelete) onSelectCustomer?.(customer);
      }}
      onKeyDown={(e) => {
        if (!onSelectCustomer || editing || confirmingDelete) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectCustomer(customer);
        }
      }}
      className={`khata-card-shadow rounded-2xl border p-4 transition-all duration-500 ${
        highlighted
          ? "border-emerald-500 bg-emerald-50/80 ring-4 ring-emerald-500/15"
          : "khata-card-shadow-hover border-[#E6E3DC] bg-white hover:border-[#D8D4CB]"
      } ${onSelectCustomer && !editing && !confirmingDelete ? "cursor-pointer active:scale-[0.995]" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${
              customer.daysOverdue > 30 && customer.currentBalance > 0
                ? "bg-rose-100 text-rose-800"
                : customer.currentBalance > 0
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100"
                : "bg-[#F1EFE9] text-[#78716C]"
            }`}
          >
            {initials}
          </span>
          <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-bold tracking-tight text-[#1C1917] truncate">
              {customer.name}
            </h3>
            {customer.daysOverdue > 30 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 ring-1 ring-rose-200 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                <AlertTriangle className="h-3 w-3" />
                {customer.daysOverdue} din overdue
              </span>
            ) : customer.daysOverdue > 0 && customer.currentBalance > 0 ? (
              <span className="rounded-full bg-amber-50 ring-1 ring-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                {customer.daysOverdue} din overdue
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 ring-1 ring-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                Clear / Current
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#78716C]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#57534E]" />
              {customer.area}
            </span>
            {customer.phone && (
              <span className="inline-flex items-center gap-1 font-mono ltr-isolate">
                <Phone className="h-3 w-3 text-[#57534E]" />
                {maskPhone(customer.phone)}
              </span>
            )}
          </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div
            className={`text-xl font-extrabold tracking-tight tabular-nums leading-tight ${
              overLimit
                ? "text-[#DC2626]"
                : customer.currentBalance > 0
                ? "text-[#1C1917]"
                : "text-[#15803D]"
            }`}
          >
            Rs. {customer.currentBalance.toLocaleString("en-PK")}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#57534E] tabular-nums">
            Limit Rs. {customer.creditLimit.toLocaleString("en-PK")}
          </div>
        </div>
      </div>

      {/* Credit limit bar */}
      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1EFE9]">
          <div
            className={`h-full rounded-full transition-all ${
              overLimit
                ? "bg-rose-600"
                : nearLimit
                ? "bg-amber-500"
                : "bg-[#0F6B4E]"
            }`}
            style={{ width: `${ratio}%` }}
          />
        </div>
        {overLimit && (
          <p className="mt-1 text-[11px] font-medium text-rose-600 tabular-nums">
            Credit limit exceeded by Rs.{" "}
            {(customer.currentBalance - customer.creditLimit).toLocaleString("en-PK")}
          </p>
        )}
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 pt-3 border-t border-[#F1EFE9]">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78716C] truncate">
          <ShoppingBag className="h-3.5 w-3.5 text-[#57534E] shrink-0" />
          <span className="truncate">{customer.lastItems || "No recent items"}</span>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            title="Edit Limit / Phone"
            aria-label={`${customer.name} ki limit aur phone edit karein`}
            onClick={(e) => {
              e.stopPropagation();
              setPhoneInput(customer.phone || "");
              setLimitInput(String(customer.creditLimit || 5000));
              setErrMsg(null);
              setConfirmingDelete(false);
              setEditing((v) => !v);
            }}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#E6E3DC] bg-white p-1.5 text-[#57534E] transition hover:bg-[#F7F7F5] hover:text-[#1C1917]"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Delete Customer"
            aria-label={`${customer.name} ka khata delete karein`}
            onClick={(e) => {
              e.stopPropagation();
              setErrMsg(null);
              setEditing(false);
              setConfirmingDelete((v) => !v);
            }}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#E6E3DC] bg-white p-1.5 text-[#57534E] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAskBalance(customer);
            }}
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 active:scale-95"
          >
            Hisaab Poochein
          </button>
        </div>
      </div>

      {errMsg && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-800"
        >
          {errMsg}
        </div>
      )}

      {editing && (
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={async (e) => {
            e.preventDefault();
            const parsedLimit = Number(limitInput);
            if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
              setErrMsg("Credit limit 0 se zyada honi chahiye.");
              return;
            }
            setSaving(true);
            setErrMsg(null);
            try {
              await updateCustomer(customer.id, {
                phone: phoneInput.trim(),
                credit_limit: parsedLimit,
              });
              setEditing(false);
              await onMutated?.(customer.id);
              toast.success(`${customer.name} ki maloomat update ho gayi ✓ Limit Rs. ${parsedLimit.toLocaleString("en-PK")}`);
            } catch (err) {
              const msg = err instanceof Error ? err.message : "Update nahi ho saka";
              setErrMsg(msg);
              toast.error(`${customer.name} update nahi ho saka — ${msg}`);
            } finally {
              setSaving(false);
            }
          }}
          className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-2.5 space-y-2"
        >
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={`limit-${customer.id}`} className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                Credit Limit (Rs.)
              </label>
              <input
                id={`limit-${customer.id}`}
                type="number"
                min={1}
                step="any"
                value={limitInput}
                onChange={(e) => setLimitInput(e.target.value)}
                className="w-full rounded-lg border border-[#E6E3DC] bg-white px-2 py-1 text-xs text-slate-900 focus:border-[#0F6B4E] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor={`phone-${customer.id}`} className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                Phone
              </label>
              <input
                id={`phone-${customer.id}`}
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+923001234567"
                className="w-full rounded-lg border border-[#E6E3DC] bg-white px-2 py-1 text-xs text-slate-900 focus:border-[#0F6B4E] focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6E3DC] bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-[#F7F7F5]"
            >
              <X className="h-3 w-3" /> Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F6B4E] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0B553D] disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              Save
            </button>
          </div>
        </form>
      )}

      <DeleteConfirmDialog
        open={confirmingDelete}
        title="Delete karein?"
        entrySummary={`${customer.name}${customer.area ? ` (${customer.area})` : ""} — Rs. ${Number(customer.currentBalance || 0).toLocaleString("en-PK")} baqaya, ${new Date().toLocaleDateString("en-PK", { day: "numeric", month: "short", timeZone: "Asia/Karachi" })}`}
        deleting={saving}
        error={deleteErr}
        onCancel={() => {
          if (!saving) {
            setConfirmingDelete(false);
            setDeleteErr(null);
          }
        }}
        onConfirm={async () => {
          setSaving(true);
          setDeleteErr(null);
          try {
            await deleteCustomer(customer.id);
            setConfirmingDelete(false);
            await onMutated?.();
            onDeletedToast?.(
              `Delete ho gaya — ${customer.name}, Rs. ${Number(customer.currentBalance || 0).toLocaleString("en-PK")}`
            );
          } catch (err) {
            setDeleteErr(err instanceof Error ? err.message : "Delete failed");
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}
