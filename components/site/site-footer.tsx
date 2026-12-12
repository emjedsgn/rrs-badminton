import Link from "next/link";
import { clubName, clubPages } from "./navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 text-sm text-slate-600">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-7 sm:px-8">
        <Link href="/" className="font-medium text-slate-900 hover:text-primary">{clubName}</Link>
        <div className="flex gap-5">
          <Link href={clubPages.Jadwal} className="hover:text-slate-900">Latihan</Link>
          <Link href={clubPages.QRIS} className="hover:text-slate-900">QRIS</Link>
          <Link href={clubPages["About Cup"]} className="hover:text-slate-900">Fun Match</Link>
        </div>
      </div>
    </footer>
  );
}
