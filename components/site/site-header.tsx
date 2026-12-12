"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Download, LockKeyhole, Menu, Plus, UserRoundCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clubName, clubPages } from "./navigation";

const links = [
  { label: "Home", href: clubPages.Beranda },
  { label: "Keuangan", href: clubPages.Keuangan },
  { label: "Latihan", href: clubPages.Jadwal },
  { label: "Fun Match", href: clubPages["About Cup"] },
  { label: "Member", href: clubPages.Anggota },
];

export function SiteHeader({
  pathname, isAdmin, onAdmin, onInstall, onCreate,
}: {
  pathname: string;
  isAdmin: boolean;
  onAdmin: () => void;
  onInstall: () => void;
  onCreate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const adminLabel = isAdmin ? "Keluar dari mode admin" : "Login admin";
  const AdminIcon = isAdmin ? UserRoundCheck : LockKeyhole;

  const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  return (
    <>
        <header className="relative z-40 hidden justify-center pt-5 lg:flex">
          <nav aria-label="Menu utama" className="flex min-h-14 items-center gap-1 rounded-full border border-slate-200 bg-white p-1.5 text-sm shadow-sm">
            {links.map(({ label, href }) => (
              <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full px-4 hover:bg-slate-100 aria-[current=page]:bg-blue-50 aria-[current=page]:font-semibold aria-[current=page]:text-primary">
                {label}
              </Link>
            ))}
            <Button type="button" variant="secondary" onClick={onAdmin} className="h-11 rounded-full bg-slate-100 px-4">
              {isAdmin ? "Keluar" : "Login"}
            </Button>
            <Button type="button" size="icon-lg" onClick={onInstall} aria-label="Pasang aplikasi"
              className="size-11 rounded-full bg-[#c92346] hover:bg-[#a91e3b]">
              <Image src="/home-design/download.svg" alt="" width={16} height={16} />
            </Button>
          </nav>
        </header>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur-xl lg:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) setOpen(false);
        }}
      >
        <div className="mx-auto flex min-h-16 max-w-[1280px] items-center gap-2 px-4 sm:gap-4 sm:px-8">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={() => setOpen(false)} className="mr-auto inline-flex min-w-0 items-center gap-2.5 font-semibold tracking-tight">
            <Image src="/rrs-logo.png" alt="" width={36} height={36} className="shrink-0" />
            <span className="text-sm sm:text-base">{clubName}</span>
          </Link>
          <nav
            id="club-navigation"
            aria-label="Menu utama"
            className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1.5 border-b border-slate-200 bg-white p-4 shadow-sm lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          >
            {links.map(({ label, href }) => {
              return (
                <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isCurrent(href) ? "page" : undefined}
                  className="rounded-md px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-400 aria-[current=page]:bg-slate-100 aria-[current=page]:text-slate-900">
                  {label}
                </Link>
              );
            })}
            <Button type="button" variant="ghost" onClick={() => { setOpen(false); onInstall(); }} className="justify-start px-3 text-slate-700 hover:bg-slate-100 hover:text-slate-900 sm:hidden">
              <Download /> Pasang aplikasi
            </Button>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5">
            {isAdmin && pathname === "/" && (
              <Button type="button" variant="ghost" size="icon" aria-label="Tambah latihan" title="Tambah latihan" onClick={onCreate} className="hover:bg-slate-100 hover:text-slate-900">
                <Plus />
              </Button>
            )}
            <Button type="button" variant="ghost" size="icon" aria-label="Pasang aplikasi" title="Pasang aplikasi" onClick={onInstall} className="hidden hover:bg-slate-100 hover:text-slate-900 sm:inline-flex">
              <Download />
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label={adminLabel} title={adminLabel} onClick={onAdmin} className="hover:bg-slate-100 hover:text-slate-900">
              <AdminIcon />
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="club-navigation" onClick={() => setOpen(!open)} className="hover:bg-slate-100 hover:text-slate-900 lg:hidden">
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}
