"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ClubData, Member } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/site/page-heading";
import { Avatar } from "../avatar";

export function AnggotaView({ data, canEdit, onAdd, onEdit, onDelete }: {
  data: ClubData;
  canEdit: boolean;
  onAdd: () => void;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}) {
  const members = data.members.filter((member) => member.active);
  return (
    <>
      <PageHeading title="Anggota" description="Daftar anggota aktif PB Rutinan Rabu." action={
        canEdit && <Button onClick={onAdd}><Plus /> Tambah anggota</Button>
      } />
      {members.length ? (
        <ul className="mt-6 overflow-hidden divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm [&>li:nth-child(even)]:bg-slate-50/70">
          {members.map((member) => (
            <li key={member.id} className="flex min-w-0 items-center gap-3 min-h-[72px] px-4 py-3 sm:px-6">
              <Avatar name={member.name} small />
              <span className="min-w-0 flex-1 break-words font-medium text-slate-900">{member.name}</span>
              {canEdit && (
                <>
                  <Button variant="ghost" size="icon" onClick={() => onEdit(member)} aria-label={`Edit ${member.name}`} className="hover:bg-slate-100 hover:text-slate-900"><Pencil /></Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(member.id)} aria-label={`Hapus ${member.name}`} className="text-red-700 hover:bg-red-400/10 hover:text-red-800"><Trash2 /></Button>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : <p className="py-8 text-sm text-slate-600">Belum ada anggota aktif.</p>}
    </>
  );
}
