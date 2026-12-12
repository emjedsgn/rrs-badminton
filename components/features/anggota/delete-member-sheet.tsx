"use client";

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

import { Trash2 } from "lucide-react";
import type { Member } from "@/lib/types";

export function DeleteMemberSheet({open,member,onClose,onDelete}:{open:boolean;member:Member;onClose:()=>void;onDelete:()=>void}) {if(!open)return null;return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4"><section className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white pt-[108px]"><Button type="button" variant="outline" size="icon-lg" onClick={onClose} aria-label="Tutup" className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white shadow"><X aria-hidden="true" /></Button><div className="absolute inset-x-0 top-0 h-[72px] bg-[#ffe8e6]"/><div className="absolute left-1/2 top-9 grid size-[79px] -translate-x-1/2 place-items-center rounded-full bg-[#ee2737] text-white"><Trash2 size={40}/></div><div className="mx-auto max-w-[320px] px-4 text-center"><h2 className="text-2xl font-bold">Hapus anggota?</h2><p className="mx-auto mt-2 max-w-[295px] text-sm font-semibold leading-6">{member.name} akan dihapus dari daftar aktif. Riwayat pembayaran tetap tersimpan.</p></div><footer className="mt-6 border-t border-[#e7e7e7] px-4 pb-8 pt-4"><div className="grid grid-cols-2 gap-2"><Button type="button" variant="outline" onClick={onClose} className="h-12">Batal</Button><Button type="button" variant="destructive" onClick={onDelete} className="h-12">Hapus</Button></div></footer></section></div>}
