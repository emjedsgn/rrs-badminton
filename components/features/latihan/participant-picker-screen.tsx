"use client";

import { Button } from "@/components/ui/button";

import { useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import type { ClubData, Session } from "@/lib/types";
import { Checkbox } from "@/components/ui-kit";
import { Avatar } from "@/components/features/shared";
import { SimpleMemberSheet } from "./simple-member-sheet";

export function ParticipantPickerScreen({
  open,
  data,
  session,
  error,
  onClose,
  onSave,
  onAddMember,
}: {
  open: boolean;
  data: ClubData;
  session: Session;
  error: string;
  onClose: () => void;
  onSave: (ids: string[]) => void;
  onAddMember: (name: string) => string;
}) {
  const [selected, setSelected] = useState(session.participantIds),
    [memberOpen, setMemberOpen] = useState(false),
    [name, setName] = useState("");
  if (!open) return null;
  const members = data.members.filter(
    (m) => m.active || selected.includes(m.id),
  );
  const toggle = (id: string, next: boolean) =>
    setSelected((ids) =>
      next ? [...new Set([...ids, id])] : ids.filter((x) => x !== id),
    );
  const add = () => {
    if (!name.trim()) return;
    const id = onAddMember(name.trim());
    setSelected((ids) => [...new Set([...ids, id])]);
    setName("");
    setMemberOpen(false);
  };
  return (
    <div className="fixed inset-y-0 left-1/2 z-[60] w-full max-w-[393px] -translate-x-1/2 bg-white">
      <header className="flex h-[89px] items-end gap-4 border-b px-4 pb-4">
        <Button type="button"
          onClick={onClose}
          variant="outline"
          aria-label="Kembali"
          className="grid size-10 place-items-center rounded-full border"
        >
          <ArrowLeft />
        </Button>
        <h1 className="min-w-0 flex-1 pb-2 text-xl font-bold">Pilih peserta</h1>
        <Button type="button"
          variant="outline"
          onClick={() => setMemberOpen(true)}
          className="flex h-10 items-center gap-1 rounded-full border px-3 text-sm"
        >
          <Plus size={16} /> Tambah anggota
        </Button>
      </header>
      <div className="h-[calc(100dvh-185px)] overflow-y-auto">
        {members.map((member, index) => {
          const checked = selected.includes(member.id);
          return (
            <div
              key={member.id}
              className={`flex h-[68px] items-center gap-2 px-4 ${index % 2 ? "bg-[#f9f9f9]" : ""}`}
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(next) => toggle(member.id, next)}
                label={`Pilih ${member.name}`}
              />
              <Button type="button"
                variant="ghost"
                onClick={() => toggle(member.id, !checked)}
                className="flex min-w-0 flex-1 items-center justify-start gap-2 text-left"
              >
                <Avatar name={member.name} />
                <b>{member.name}</b>
              </Button>
            </div>
          );
        })}
        {error && <p className="px-4 text-sm text-red-600">{error}</p>}
      </div>
      <footer className="absolute inset-x-0 bottom-0 border-t px-4 pb-8 pt-4">
        <Button type="button"
          onClick={() => onSave(selected)}
          className="h-12 w-full"
        >
          Simpan
        </Button>
      </footer>
      {memberOpen && (
        <SimpleMemberSheet
          name={name}
          setName={setName}
          onClose={() => setMemberOpen(false)}
          onSave={add}
        />
      )}
    </div>
  );
}
