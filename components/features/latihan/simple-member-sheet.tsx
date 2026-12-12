"use client";

import { Button } from "@/components/ui/button";

import Image from "next/image";

export function SimpleMemberSheet({
  name,
  setName,
  onClose,
  onSave,
}: {
  name: string;
  setName: (name: string) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4">
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white pt-[72px]">
        <Button type="button"
          onClick={onClose}
          variant="outline"
          aria-label="Tutup"
          className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white shadow"
        >
          ×
        </Button>
        <div className="relative mx-auto -mt-10 grid size-20 place-items-center rounded-full bg-[#5a5ed6]">
          <Image src="/user-round-plus.svg" alt="" width={40} height={40} />
        </div>
        <div className="px-4 pb-12 pt-8">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSave()}
            placeholder="Nama anggota"
            className="h-14 w-full rounded-2xl bg-[#f2f2f2] px-4 text-lg outline-none"
          />
        </div>
        <div className="border-t px-4 pb-8 pt-4">
          <Button type="button"
            disabled={!name.trim()}
            onClick={onSave}
            className="h-12 w-full"
          >
            Simpan
          </Button>
        </div>
      </div>
    </div>
  );
}
