"use client";

import { useRef, useState, type ComponentProps } from "react";
import { Dialog } from "@base-ui/react/dialog";
import Image from "next/image";
import { Camera, ChevronRight, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import type { ClubData, Session } from "@/lib/types";
import { formatDate, paidFor, sessionIncome, shortRupiah } from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { PaymentOptions } from "./payment-sheet";
import { Avatar, PaymentStatus } from "@/components/features/shared";

export function DetailSessionScreen({
  data,
  session,
  canEdit,
  onEdit,
  onDelete,
  onPayment,
  onPaymentClose,
  paymentOptions,
  onParticipants,
}: {
  data: ClubData;
  session: Session;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onPayment: (memberId: string) => void;
  onPaymentClose: () => void;
  paymentOptions: ComponentProps<typeof PaymentOptions> | null;
  onParticipants: () => void;
}) {
  const screenshotRef = useRef<HTMLDivElement>(null);
  const [capturing, setCapturing] = useState(false);
  const [captureMessage, setCaptureMessage] = useState("");
  const isPlatinum = session.venue === "GOR Platinum Karya Timur";
  const isFourSport = session.venue === "Four Sport Center";
  const venue = isPlatinum ? "Platinum Karya Timur" : session.venue;
  const courtImage = isPlatinum
    ? "/court-platinum-karya-timur.png"
    : isFourSport
      ? "/court-four-sport-center.png"
      : "/sut.png";
  const captureFullDetail = async () => {
    const element = screenshotRef.current;
    if (!element || capturing) return;
    setCapturing(true);
    try {
      const { toPng } = await import("html-to-image");
      const width = element.offsetWidth;
      const height = element.scrollHeight;
      const dataUrl = await toPng(element, {
        backgroundColor: "#ffffff",
        cacheBust: true,
        pixelRatio: 2,
        width,
        height,
        style: {
          height: `${height}px`,
          maxHeight: "none",
          maxWidth: "none",
          overflow: "visible",
          width: `${width}px`,
        },
      });
      const link = document.createElement("a");
      const safeVenue = venue.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      link.download = `latihan-${session.date}-${safeVenue}.png`;
      link.href = dataUrl;
      link.click();
      setCaptureMessage("Screenshot berhasil diunduh");
    } catch {
      setCaptureMessage("Screenshot gagal dibuat");
    } finally {
      setCapturing(false);
      window.setTimeout(() => setCaptureMessage(""), 2400);
    }
  };
  return (
    <>
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-6">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Detail Latihan</h1>
          <div className="flex items-center gap-1">
            {canEdit && (
              <Button type="button" variant="outline" onClick={onEdit} aria-label="Ubah latihan">
                <Pencil /> <span className="hidden sm:inline">Ubah</span>
              </Button>
            )}
            <Button type="button" variant="ghost" size="icon-lg" onClick={captureFullDetail}
              disabled={capturing} aria-label="Unduh screenshot detail latihan" title="Unduh screenshot">
              {capturing ? <LoaderCircle className="animate-spin" /> : <Camera />}
            </Button>
            {canEdit && (
              <Button type="button" variant="ghost" size="icon-lg" onClick={onDelete} aria-label="Hapus latihan" className="text-red-700">
                <Trash2 />
              </Button>
            )}
          </div>
        </div>
        <div ref={screenshotRef} className="grid gap-5 bg-white p-4 sm:gap-6 sm:p-6">
          <div className="relative aspect-[3/1] overflow-hidden rounded-xl bg-slate-100">
            <Image src={courtImage} alt={`Lapangan badminton ${venue}`} fill priority
              sizes="(min-width: 768px) 720px, calc(100vw - 32px)" className="object-cover" />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl leading-tight font-semibold tracking-tight">{session.venue}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {formatDate(session.date, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })} · {session.time} WIB
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${session.type === "Rabuan" ? "bg-blue-100 text-blue-950" : "bg-rose-100 text-rose-900"}`}>
              {session.type}
            </span>
          </div>
          <section aria-labelledby="training-participants-title" className="overflow-hidden rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <h2 id="training-participants-title" className="font-semibold">Peserta <span className="ml-1 text-sm font-normal text-slate-600">({session.participantIds.length})</span></h2>
              {canEdit && (
                <Button type="button" variant="outline" onClick={onParticipants}>
                  <Plus /> Tambah Peserta
                </Button>
              )}
            </div>
            {session.participantIds.length === 0 && <p className="px-4 py-4 text-sm text-slate-600">Belum ada peserta.</p>}
            <ul className="divide-y divide-slate-200">
              {session.participantIds.map((id) => {
                const member = data.members.find((item) => item.id === id);
                if (!member) return null;
                const paid = paidFor(data, session.id, id);
                const recorded = data.payments.some((payment) => payment.sessionId === session.id && payment.memberId === id);
                const options = paymentOptions?.form.memberId === id ? paymentOptions : null;
                return (
                  <li key={id}>
                    <Dialog.Root open={canEdit ? Boolean(options) : undefined}
                      onOpenChange={canEdit ? (open) => open ? onPayment(id) : onPaymentClose() : undefined}>
                      <Dialog.Trigger className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-blue-50 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary">
                        <Avatar name={member.name} />
                        <span className="min-w-0 flex-1 wrap-anywhere text-sm font-semibold">{member.name}</span>
                        <PaymentStatus paid={paid} fee={session.fee} recorded={recorded} />
                        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
                      </Dialog.Trigger>
                      <Dialog.Portal>
                        <Dialog.Backdrop className="fixed inset-0 z-[80] bg-slate-950/40" />
                        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[81] max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-md -translate-1/2 overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-xl">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Dialog.Title className="wrap-anywhere text-xl font-semibold tracking-tight">{member.name}</Dialog.Title>
                              <Dialog.Description className="mt-1 text-sm text-slate-600">Pembayaran latihan</Dialog.Description>
                            </div>
                            <Dialog.Close render={<Button type="button" variant="ghost" size="icon-lg" aria-label="Tutup detail pembayaran" />}>
                              <X />
                            </Dialog.Close>
                          </div>
                          <dl className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <dt>Status</dt>
                              <dd><PaymentStatus paid={paid} fee={session.fee} recorded={recorded} /></dd>
                            </div>
                            {recorded && (
                              <div className="flex items-center justify-between gap-2">
                                <dt>Nominal dibayar</dt>
                                <dd className="font-semibold tabular-nums">{shortRupiah(paid)}</dd>
                              </div>
                            )}
                          </dl>
                          {options && <PaymentOptions {...options} />}
                        </Dialog.Popup>
                      </Dialog.Portal>
                    </Dialog.Root>
                  </li>
                );
              })}
            </ul>
          </section>
          <dl className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3">
            <dt className="text-sm font-medium text-slate-700">Total pembayaran</dt>
            <dd className="text-lg font-semibold text-green-700 tabular-nums">{shortRupiah(sessionIncome(data, session.id))}</dd>
          </dl>
        </div>
      </article>
      {captureMessage && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {captureMessage}
        </div>
      )}
    </>
  );
}
