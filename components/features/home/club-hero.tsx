import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { ClubData } from "@/lib/types";
import { HeroFinances } from "./hero-finances";

export function ClubHero({ data, ready, onCreate }: {
  data: ClubData;
  ready: boolean;
  onCreate: () => void;
}) {
  return (
    <section className="home-frame grid items-center gap-6 pt-8 pb-8 sm:gap-8 sm:pt-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16 lg:pt-16 lg:pb-10">
      <div className="min-w-0">
        <Image src="/home-design/club-mark.svg" alt="" width={64} height={64} className="mb-4" />
        <h1 className="text-balance text-4xl leading-[1.08] font-bold tracking-tight text-primary sm:text-5xl">
          <span className="text-destructive">RRS</span> Badminton Club
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">Rutinan Rabu &amp; Sabtu</p>
        <Button type="button" onClick={onCreate} className="mt-5 h-11 rounded-full px-5">Buat Latihan</Button>
      </div>
      <HeroFinances data={data} ready={ready} />
    </section>
  );
}
