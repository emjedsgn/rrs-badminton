"use client";

import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";

export function ExpenseShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-y-0 left-1/2 z-[90] flex w-full max-w-[393px] -translate-x-1/2 items-end bg-[rgba(28,29,29,0.5)]">
      <Button type="button" variant="outline" size="icon-lg"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute bottom-[593px] right-7 grid size-10 place-items-center rounded-full bg-white text-[#4c4c4c] shadow"
      >
        <X aria-hidden="true" />
      </Button>
      <section className="relative h-[579px] w-full overflow-hidden rounded-t-[24px] bg-white pt-[167px]">
        <div className="absolute inset-x-0 top-0 h-[72px] bg-[#fff2f0]" />
        <div className="absolute left-1/2 top-[27px] -translate-x-1/2 text-center">
          <div className="mx-auto grid size-[79px] place-items-center rounded-full bg-[#ffdedb] text-[#ee2737]">
            <Upload size={40} />
          </div>
          <h2 className="mt-2 whitespace-nowrap text-2xl font-bold">{title}</h2>
        </div>
        {children}
      </section>
    </div>
  );
}
