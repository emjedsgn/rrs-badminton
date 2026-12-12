"use client";

import { Pencil, Trash2, X } from "lucide-react";
import type { Expense } from "@/lib/types";
import { formatDate, shortRupiah } from "@/lib/calculations";
import { Button } from "@/components/ui/button";

export function ExpenseDetailSheet({
  open,
  expense,
  canEdit,
  onClose,
  onEdit,
  onDelete,
}: {
  open: boolean;
  expense: Expense;
  canEdit: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/40 p-4 sm:p-6">
      <section role="dialog" aria-labelledby="expense-detail-title"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl bg-white text-slate-900 shadow-xl">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-6">
          <h2 id="expense-detail-title" className="text-lg font-semibold tracking-tight">Detail Pengeluaran</h2>
          <Button type="button" variant="ghost" size="icon-lg" onClick={onClose} aria-label="Tutup detail pengeluaran">
            <X />
          </Button>
        </div>
        <div className="p-4 sm:p-6">
          <h3 className="wrap-anywhere text-2xl leading-tight font-semibold tracking-tight">{expense.title}</h3>
          <dl className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
            <div className="col-span-2">
              <dt className="text-sm text-slate-600">Jumlah</dt>
              <dd className="mt-1 wrap-anywhere text-xl font-semibold tabular-nums">{shortRupiah(expense.amount)}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-600">Tanggal</dt>
              <dd className="mt-1 text-sm font-medium">
                {formatDate(expense.date, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate-600">Jenis latihan</dt>
              <dd className="mt-1 text-sm font-medium">{expense.type}</dd>
            </div>
            {expense.category && (
              <div className="col-span-2">
                <dt className="text-sm text-slate-600">Kategori</dt>
                <dd className="mt-1 wrap-anywhere text-sm font-medium">{expense.category}</dd>
              </div>
            )}
          </dl>
        </div>
        {canEdit && (
          <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-4 py-3 sm:px-6">
            <Button type="button" variant="destructive" onClick={onDelete} className="h-11 px-4"><Trash2 /> Hapus</Button>
            <Button type="button" onClick={onEdit} className="h-11 px-4"><Pencil /> Ubah</Button>
          </footer>
        )}
      </section>
    </div>
  );
}
