"use client";

import type { ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export const adminInputClass = "min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

export function AdminFormDialog({
  open,
  title,
  submitLabel = "Simpan",
  error,
  onClose,
  onSave,
  children,
}: {
  open: boolean;
  title: string;
  submitLabel?: string;
  error: string;
  onClose: () => void;
  onSave: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[90] bg-slate-950/40" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[91] flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl sm:max-h-[calc(100dvh-3rem)]">
          <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#e4eefc] px-4 py-3 sm:px-6">
            <Dialog.Title className="text-lg font-semibold tracking-tight">{title}</Dialog.Title>
            <Dialog.Close render={<Button type="button" variant="ghost" size="icon-lg" className="size-11" aria-label="Tutup" />}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </header>
          <form className="flex min-h-0 flex-col" onSubmit={(event) => { event.preventDefault(); onSave(); }}>
            <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
              {children}
              {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            </div>
            <footer className="flex justify-end gap-2 border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
              <Dialog.Close render={<Button type="button" variant="outline" className="min-h-11 px-4" />}>Batal</Dialog.Close>
              <Button type="submit" className="min-h-11 px-5">{submitLabel}</Button>
            </footer>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
