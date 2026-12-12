"use client";

import { DatePicker } from "@/components/ui/date-picker";
import type { Expense } from "@/lib/types";
import { Field } from "@/components/ui-kit";
import { AdminFormDialog, adminInputClass } from "../admin-form-dialog";
import { TypePills } from "../type-pills";

export function ExpenseFormSheet({
  open,
  form,
  setForm,
  error,
  onClose,
  onSave,
}: {
  open: boolean;
  form: Expense;
  setForm: (expense: Expense) => void;
  error: string;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <AdminFormDialog open={open} title={form.id ? "Ubah Pengeluaran" : "Tambah Pengeluaran"}
      error={error} onClose={onClose} onSave={onSave}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker label="Tanggal" value={form.date} onChange={(date) => setForm({ ...form, date })} />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Jenis latihan</legend>
          <TypePills value={form.type}
            onChange={(type) => setForm({ ...form, type, sessionId: undefined })} />
        </fieldset>
        <Field label="Nominal (Rp)">
          <input type="number" min={1} step="any" inputMode="decimal" required value={form.amount || ""}
            placeholder="Masukkan nominal" className={adminInputClass}
            onChange={(event) => setForm({ ...form, amount: +event.target.value })} />
        </Field>
        <Field label="Keterangan">
          <input required value={form.title} placeholder="Masukkan keterangan" className={adminInputClass}
            onChange={(event) => setForm({ ...form, title: event.target.value })} />
        </Field>
      </div>
    </AdminFormDialog>
  );
}
