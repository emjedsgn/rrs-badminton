"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

export function QrisView() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.location.hash === "#qris") sectionRef.current?.scrollIntoView();
  }, []);

  return (
    <section id="qris" ref={sectionRef} aria-labelledby="qris-title"
      className="mt-4 flex scroll-mt-20 flex-wrap items-start gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-8 sm:p-6">
      <div className="min-w-56 flex-1">
        <h2 id="qris-title" className="text-xl font-semibold tracking-tight">Pembayaran QRIS</h2>
        <p className="mt-1 text-sm text-slate-600">Pindai kode QRIS untuk membayar ke PB Rutinan Rabu.</p>
      </div>
      <Image src="/qris-pb-rutinan-rabu.png" alt="Kode QRIS PB Rutinan Rabu" width={1135} height={1600}
        sizes="(min-width: 360px) 288px, 90vw" className="h-auto w-full max-w-72 rounded-xl border border-slate-200" />
    </section>
  );
}
