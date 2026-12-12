"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import type { Member, Session } from "@/lib/types";
import { Checkbox, Field } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { AdminFormDialog, adminInputClass } from "../admin-form-dialog";
import { Avatar } from "../avatar";
import { TypePills } from "../type-pills";

const venues = [
  ["Platinum Karya Timur", "GOR Platinum Karya Timur"],
  ["Four Sport Center", "Four Sport Center"],
] as const;

export function CreateSessionScreen({
  open,
  form,
  setForm,
  members,
  error,
  onClose,
  onSave,
  onAddMember,
}: {
  open: boolean;
  form: Session;
  setForm: (session: Session) => void;
  members: Member[];
  error: string;
  onClose: () => void;
  onSave: () => void;
  onAddMember: (name: string) => void;
}) {
  const [memberOpen, setMemberOpen] = useState(false);
  const [name, setName] = useState("");
  const custom = !venues.some(([, venue]) => venue === form.venue);
  const availableMembers = members.filter((member) => member.active || form.participantIds.includes(member.id));

  const closeMemberForm = () => {
    setName("");
    setMemberOpen(false);
  };
  const add = () => {
    if (!name.trim()) return;
    onAddMember(name.trim());
    closeMemberForm();
  };
  return (
    <AdminFormDialog open={open} title={form.id ? "Edit Jadwal Latihan" : "Tambah Latihan"}
      submitLabel={form.id ? "Simpan" : "Buat Latihan"} error={error} onClose={() => {
        closeMemberForm();
        onClose();
      }} onSave={onSave}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker label="Tanggal" value={form.date} onChange={(date) => setForm({ ...form, date })} />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Jenis latihan</legend>
          <TypePills value={form.type} onChange={(type) => setForm({ ...form, type })} />
        </fieldset>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">Lapangan</legend>
        <div className="flex flex-wrap gap-2">
          {venues.map(([label, value]) => (
            <Button key={value} type="button" variant="outline" aria-pressed={form.venue === value}
              className="min-h-11 rounded-full px-3 aria-pressed:border-primary aria-pressed:bg-blue-50 aria-pressed:text-primary"
              onClick={() => setForm({ ...form, venue: value })}>
              {label}
            </Button>
          ))}
          <Button type="button" variant="outline" aria-pressed={custom}
            className="min-h-11 rounded-full px-3 aria-pressed:border-primary aria-pressed:bg-blue-50 aria-pressed:text-primary"
            onClick={() => { if (!custom) setForm({ ...form, venue: "Lapangan lainnya" }); }}>
            Lainnya
          </Button>
        </div>
        {custom && <div className="mt-3">
          <Field label="Nama lapangan">
            <input required value={form.venue === "Lapangan lainnya" ? "" : form.venue}
              placeholder="Masukkan nama lapangan" className={adminInputClass}
              onChange={(event) => setForm({ ...form, venue: event.target.value })} />
          </Field>
        </div>}
      </fieldset>
      <section aria-label="Peserta" className="overflow-hidden rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2">
          <h3 className="font-semibold">Peserta</h3>
          <Button type="button" variant="outline" className="min-h-11"
            aria-expanded={memberOpen} onClick={() => {
              if (memberOpen) closeMemberForm();
              else setMemberOpen(true);
            }}>
            <Plus aria-hidden="true" /> Tambah anggota baru
          </Button>
        </div>
        {memberOpen && (
          <div className="flex flex-wrap items-end gap-2 border-b border-slate-200 p-4">
            <div className="min-w-36 flex-1">
              <Field label="Nama anggota">
                <input value={name} className={adminInputClass} onChange={(event) => setName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      add();
                    }
                  }} />
              </Field>
            </div>
            <Button type="button" className="min-h-11" disabled={!name.trim()} onClick={add}>Simpan anggota</Button>
          </div>
        )}
        {availableMembers.length ? (
          <ul className="divide-y divide-slate-200">
            {availableMembers.map((member) => {
              const checked = form.participantIds.includes(member.id);
              const toggle = (next: boolean) =>
                setForm({
                  ...form,
                  participantIds: next
                    ? [...new Set([...form.participantIds, member.id])]
                    : form.participantIds.filter((id) => id !== member.id),
                });
              return (
                <li key={member.id} className="flex items-center gap-3 px-4 even:bg-slate-50/70">
                  <Checkbox checked={checked} onCheckedChange={toggle} label={`Pilih ${member.name}`} />
                  <Button type="button" variant="ghost" onClick={() => toggle(!checked)}
                    className="flex min-h-14 min-w-0 flex-1 items-center justify-start gap-3 px-0 py-2 text-left text-sm font-medium whitespace-normal">
                    <Avatar name={member.name} />
                    <span className="min-w-0 wrap-anywhere">{member.name}</span>
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : <p className="p-4 text-sm text-slate-600">Belum ada anggota.</p>}
      </section>
    </AdminFormDialog>
  );
}
