"use client";

import { Button } from "@/components/ui/button";

import { Trash2 } from "lucide-react";

export function DeleteSessionSheet({
  open,
  blocked,
  onClose,
  onDelete,
}: {
  open: boolean;
  blocked: boolean;
  onClose: () => void;
  onDelete: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4">
      <section className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white pt-[108px]">
        <div className="absolute inset-x-0 top-0 h-[72px] bg-[#ffe8e6]" />
        <div className="absolute left-1/2 top-9 grid size-[79px] -translate-x-1/2 place-items-center rounded-full bg-[#ee2737] text-white">
          <Trash2 size={40} />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold">Hapus data latihan?</h2>
          <p
            className={`mt-1 text-sm font-semibold ${blocked ? "text-red-600" : ""}`}
          >
            {blocked
              ? "Latihan dengan riwayat pembayaran tidak dapat dihapus"
              : "Data latihan ini akan dihapus secara permanen"}
          </p>
        </div>
        <footer className="mt-6 border-t px-4 pb-8 pt-4">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button"
              onClick={onClose}
              variant="outline"
              className="h-12"
            >
              Batal
            </Button>
            <Button type="button"
              disabled={blocked}
              variant="destructive"
              onClick={onDelete}
              className="h-12"
            >
              Hapus
            </Button>
          </div>
        </footer>
      </section>
    </div>
  );
}
