"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Payment } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function PaymentOptions({
  form,
  setForm,
  error,
  onSave,
  onRemoveParticipant,
}: {
  form: Payment;
  setForm: (p: Payment) => void;
  error: string;
  onSave: (recordPayment: boolean) => void;
  onRemoveParticipant: () => void;
}) {
  type Choice = "0" | "20000" | "30000" | "40000" | "50000" | "other";
  const preset = form.id && form.amount === 0
    ? "other"
    : ([0, 20000, 30000, 40000, 50000] as const).includes(
          form.amount as 0 | 20000 | 30000 | 40000 | 50000,
        )
    ? (String(form.amount) as Choice)
    : "other";
  const [choice, setChoice] = useState<Choice>(preset);
  const [otherAmount, setOtherAmount] = useState(
    preset === "other" ? String(form.amount) : "0",
  );
  const options: { value: Choice; label: string; amount?: number }[] = [
    { value: "0", label: "Belum Bayar", amount: 0 },
    { value: "20000", label: "Rp20.000", amount: 20000 },
    { value: "30000", label: "Rp30.000", amount: 30000 },
    { value: "40000", label: "Rp40.000", amount: 40000 },
    { value: "50000", label: "Rp50.000", amount: 50000 },
    { value: "other", label: "Lainnya" },
  ];
  const choose = (option: (typeof options)[number]) => {
    setChoice(option.value);
    if (option.amount !== undefined) {
      setForm({ ...form, amount: option.amount });
      return;
    }
    setForm({ ...form, amount: otherAmount === "" ? NaN : Number(otherAmount) });
  };
  return (
    <div className="mt-4">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Nominal pembayaran</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {options.map((option) => (
            <label key={option.value} className="flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 px-2 text-sm font-medium has-checked:border-primary has-checked:bg-blue-50 has-checked:text-primary has-focus-visible:ring-2 has-focus-visible:ring-primary">
              <input type="radio" name="payment-amount" value={option.value} checked={choice === option.value}
                onChange={() => choose(option)} className="sr-only" />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
      {choice === "other" && (
        <label className="mt-3 block text-sm font-medium">
          Nominal lainnya (Rp)
          <input type="number" min="0" inputMode="numeric" placeholder="0" value={otherAmount}
            onChange={(event) => {
              const raw = event.target.value;
              setOtherAmount(raw);
              setForm({ ...form, amount: raw === "" ? NaN : Number(raw) });
            }}
            className="mt-1 block h-11 w-full rounded-lg border border-slate-300 px-3" />
        </label>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <footer className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4">
        <Button type="button" variant="destructive" onClick={onRemoveParticipant} className="h-11 px-3">
          <Trash2 /> Hapus peserta
        </Button>
        <Button type="button" onClick={() => onSave(choice !== "0")} className="h-11 px-4">Simpan</Button>
      </footer>
    </div>
  );
}
