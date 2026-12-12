"use client";

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

import Image from "next/image";
import type { Member } from "@/lib/types";

export function MemberFormSheet({open,form,setForm,error,onClose,onSave}:{open:boolean;form:Member;setForm:(member:Member)=>void;error:string;onClose:()=>void;onSave:()=>void}) {if(!open)return null;return <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4"><section className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white pt-[143px]"><Button type="button" variant="outline" size="icon-lg" onClick={onClose} aria-label="Tutup" className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white shadow"><X aria-hidden="true" /></Button><div className="absolute inset-x-0 top-0 h-[72px] bg-[#f2f4ff]"/><div className="absolute left-1/2 top-8 -translate-x-1/2"><div className="grid size-[79px] place-items-center rounded-full bg-[#5a5ed6]"><Image src="/user-round-plus.svg" alt="" width={40} height={40}/></div></div><div className="px-4"><div className="relative"><Image src="/user.svg" alt="" width={24} height={24} className="absolute left-4 top-1/2 -translate-y-1/2"/><input autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Nama anggota" className="h-14 w-full rounded-2xl bg-[#f2f2f2] pl-12 pr-4 text-lg outline-none focus:ring-2 focus:ring-[#dbeafe]"/></div>{error&&<p className="text-sm text-red-600">{error}</p>}</div><footer className="mt-6 border-t border-[#e7e7e7] bg-white/90 px-4 pb-8 pt-4"><Button type="button" onClick={onSave} className="h-12 w-full">Simpan</Button></footer></section></div>}
