"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Plus, QrCode } from "lucide-react";
import type { ClubData } from "@/lib/types";
import { formatDate, sessionIncome, shortRupiah, totals } from "@/lib/calculations";
import { Button, buttonVariants } from "@/components/ui/button";
import { clubPages } from "@/components/site/navigation";
import { QrisView } from "../qris/qris-view";
import { PageHeading } from "@/components/site/page-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrainingFilter, type TrainingFilterValue } from "../latihan/training-filter";
import { BalanceCard } from "./balance-card";

export function PengeluaranView({
  data,
  canEdit,
  filter,
  setFilter,
  onExpense,
  onAdd,
}: {
  data: ClubData;
  canEdit: boolean;
  filter: TrainingFilterValue;
  setFilter: (type: TrainingFilterValue) => void;
  onExpense: (id: string) => void;
  onAdd: () => void;
}) {
  const [kind, setKind] = useState<"all" | "in" | "out">("all");
  const rabuanBalance = totals(data, "Rabuan").balance;
  const sabtuanBalance = totals(data, "Sabtuan").balance;
  const income = data.sessions
    .filter((session) => filter === "Semua" || session.type === filter)
    .map((session) => ({ ...session, amount: sessionIncome(data, session.id) }))
    .filter((session) => session.amount > 0)
    .sort((a, b) => b.date.localeCompare(a.date));
  const expenses = data.expenses
    .filter((expense) => filter === "Semua" || expense.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date));
  const transactions = [
    ...income.map((session) => ({
      id: session.id,
      kind: "in" as const,
      date: session.date,
      title: formatDate(session.date),
      subtitle: session.venue,
      amount: session.amount,
    })),
    ...expenses.map((expense) => ({
      id: expense.id,
      kind: "out" as const,
      date: expense.date,
      title: expense.title,
      subtitle: formatDate(expense.date),
      amount: expense.amount,
    })),
  ]
    .filter((transaction) => kind === "all" || transaction.kind === kind)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || a.kind.localeCompare(b.kind),
    );
  const categories = [
    { label: "Semua transaksi", value: "all" },
    { label: "Pemasukan", value: "in" },
    { label: "Pengeluaran", value: "out" },
  ] as const;

  return (
    <>
      <PageHeading title="Keuangan" description="Saldo klub serta riwayat pemasukan dan pengeluaran latihan." action={
        <div className="flex flex-wrap gap-2">
          <Link href={clubPages.QRIS} className={buttonVariants({ variant: "outline", className: "min-h-11 px-4" })}>
            <QrCode aria-hidden="true" /> QRIS
          </Link>
          {canEdit && kind !== "in" && (
            <Button type="button" onClick={onAdd} className="min-h-11 px-4"><Plus /> Tambah pengeluaran</Button>
          )}
        </div>
      } />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5">
        <BalanceCard label="Saldo Rabuan" value={rabuanBalance} />
        <BalanceCard label="Saldo Sabtuan" value={sabtuanBalance} />
      </div>
      <div className="py-5">
        <TrainingFilter value={filter} onChange={setFilter}>
          <Tabs value={kind} onValueChange={(next) => {
            if (next === "all" || next === "in" || next === "out") setKind(next);
          }} className="gap-4">
            <TabsList aria-label="Kategori transaksi" className="min-h-11 max-w-full">
              {categories.map(({ label, value }) => (
                <TabsTrigger key={value} value={value} className="min-h-9 px-2 sm:px-3">{label}</TabsTrigger>
              ))}
            </TabsList>
            {categories.map(({ value }) => (
              <TabsContent key={value} value={value}>
                {kind === value && (
                  <ul className="overflow-hidden divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm [&>li:nth-child(even)]:bg-slate-50/70">
                    {transactions.length ? transactions.map((transaction) => {
                      const isIncome = transaction.kind === "in";
                      const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;
                      const row = (
                        <>
                          <Icon size={17} className={isIncome ? "text-primary" : "text-red-700"} />
                          <span className="min-w-0 grow">
                            <span className="block font-semibold text-slate-900">{transaction.title}</span>
                            <span className="mt-1 block text-xs text-slate-600">{transaction.subtitle}</span>
                          </span>
                          <span className={`shrink-0 text-sm tabular-nums ${isIncome ? "text-primary" : "text-red-700"}`}>
                            {isIncome ? "+" : "−"}{shortRupiah(transaction.amount)}
                          </span>
                        </>
                      );
                      const rowClass = "flex h-auto w-full items-center gap-3 whitespace-normal min-h-[72px] px-4 py-3 text-left sm:px-6";
                      return (
                        <li key={`${transaction.kind}-${transaction.id}`}>
                          {isIncome ? <div className={rowClass}>{row}</div> : (
                            <Button variant="ghost" onClick={() => onExpense(transaction.id)} className={`${rowClass} justify-start rounded-none hover:bg-slate-50 hover:text-slate-900`}>
                              {row}
                            </Button>
                          )}
                        </li>
                      );
                    }) : <li className="py-6 text-sm text-slate-600">Belum ada transaksi pada filter ini.</li>}
                  </ul>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </TrainingFilter>
      </div>
      <QrisView />
    </>
  );
}
